/* global require, process, Buffer, global */
const test = require("node:test");
const assert = require("node:assert/strict");
const admin = require("firebase-admin");
const {
  TRANSCRIPTION_MODEL,
  buildSpeakingTranscriptionForm,
  getReviewedSpeakingTranscripts,
} = require("../speaking-transcripts");

const originalKey = process.env.OPENAI_API_KEY;
process.env.OPENAI_API_KEY = "local-test-placeholder";
const endpoints = require("../index");
if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
else process.env.OPENAI_API_KEY = originalKey;
test.after(async () => { await admin.app().delete(); });

test("the transcription request uses gpt-transcribe and its plural language hint", () => {
  const form = buildSpeakingTranscriptionForm({name: "answer.m4a", mime: "audio/mp4"}, Buffer.from("audio"), 0);
  assert.equal(TRANSCRIPTION_MODEL, "gpt-transcribe");
  assert.equal(form.get("model"), "gpt-transcribe");
  assert.equal(form.get("languages[]"), "en");
  assert.equal(form.has("language"), false);
  assert.equal(form.get("file").name, "answer.m4a");
  assert.match(form.get("prompt"), /Keep grammar mistakes/);
});

test("reviewed transcripts retain learner mistakes and map by question ID", () => {
  assert.deepEqual(getReviewedSpeakingTranscripts([
    {questionId: "q2", transcript: "  because the weather  "},
    {questionId: "q1", transcript: "we are focusing more in being healthy"},
  ], ["q1", "q2"], 2000), [
    "we are focusing more in being healthy", "because the weather",
  ]);
  assert.equal(getReviewedSpeakingTranscripts(null, ["q1"], 2000), null);
  assert.deepEqual(getReviewedSpeakingTranscripts([{questionId: "q1", transcript: ""}], ["q1"], 2000), [""]);
});

test("incomplete, duplicate, foreign and overlong reviewed transcripts are rejected", () => {
  for (const edits of [
    [],
    [{questionId: "q1", transcript: "text"}],
    [{questionId: "q1", transcript: "text"}, {questionId: "q1", transcript: "text"}],
    [{questionId: "q1", transcript: "text"}, {questionId: "other", transcript: "text"}],
    [{questionId: "q1", transcript: 42}, {questionId: "q2", transcript: "text"}],
    [{questionId: "q1", transcript: "x".repeat(2001)}, {questionId: "q2", transcript: "text"}],
  ]) {
    assert.throws(() => getReviewedSpeakingTranscripts(edits, ["q1", "q2"], 2000), {code: "invalid-argument"});
  }
});

function mockServices(t, role = "teacher", automaticTranscript = null) {
  const db = admin.firestore();
  const requests = [];
  const charges = [];
  t.mock.method(db, "doc", (path) => ({path, get: async () => ({data: () => ({role: "teacher"})})}));
  t.mock.method(db, "runTransaction", async (callback) => callback({
    get: async (ref) => ({data: () => ref.path === "users/reviewer" ? {role, writingFeedbackWeeklyCredits: 100, siteAccess: {aptisTrainer: true}} : {creditsUsed: 0}}),
    set: (_ref, value) => charges.push(value),
  }));
  t.mock.method(global, "fetch", async (url, options) => {
    if (url === "https://api.openai.com/v1/audio/transcriptions" && automaticTranscript !== null) {
      requests.push({url, form: options.body});
      return {ok: true, json: async () => ({text: automaticTranscript})};
    }
    requests.push({url, body: JSON.parse(options.body)});
    assert.equal(url, "https://api.openai.com/v1/responses", "Reviewed text must not call the audio transcription API");
    return {ok: true, json: async () => ({id: "reviewed-feedback", output_text: JSON.stringify({overall: {}, answers: []})})};
  });
  return {requests, charges};
}

const questions = [1, 2, 3].map((number) => ({id: `q${number}`, question: `Question ${number}?`}));
const audio = {name: "response.m4a", mime: "audio/mp4", base64: Buffer.from("test-audio").toString("base64")};
const context = {auth: {uid: "reviewer"}};

test("automatic Part 4 feedback uses the new model without truncating a long turn at 2000 characters", async (t) => {
  const transcript = "Long spoken answer with learner mistakes. ".repeat(75).trim();
  const {requests} = mockServices(t, "student", transcript);
  const result = await endpoints.generateAptisSpeakingPart4Feedback.run({questions, recordings: [audio]}, context);
  assert.equal(requests.length, 2);
  assert.equal(requests[0].form.get("model"), "gpt-transcribe");
  assert.equal(requests[0].form.get("languages[]"), "en");
  assert.equal(result.transcripts[0].transcript, transcript);
  assert.equal(result.meta.transcriptionModel, "gpt-transcribe");
  assert.equal(result.meta.transcriptSource, "automatic");
});

test("the teacher transcription tool returns the full editable transcript up to its stated limit", async (t) => {
  const transcript = "The complete teacher recording transcript. ".repeat(120).trim();
  const {requests, charges} = mockServices(t, "teacher", transcript);
  const result = await endpoints.transcribeStaffAudio.run({audio}, context);
  assert.equal(result.transcript, transcript);
  assert.equal(result.model, "gpt-transcribe");
  assert.equal(requests.length, 1);
  assert.equal(charges.length, 0);
});

for (const part of [1, 2, 3, 4]) {
  test(`Aptis Part ${part} regenerates from reviewed text with the existing credit charge`, async (t) => {
    const {requests, charges} = mockServices(t, part === 1 ? "student" : "teacher");
    const ids = part === 4 ? ["part4-talk"] : questions.map((question) => question.id);
    const edits = ids.map((id) => ({questionId: id, transcript: `because the weather ${id}`})).reverse();
    const result = await endpoints[`generateAptisSpeakingPart${part}Feedback`].run({
      questions, task: {id: "fitness-gym", title: "At the gym"},
      recordings: ids.map(() => audio), editedTranscripts: edits,
    }, context);
    assert.deepEqual(result.transcripts.map((item) => item.transcript), ids.map((id) => `because the weather ${id}`));
    assert.match(requests[0].body.input, /because the weather/);
    assert.equal(requests.length, 1);
    assert.equal(charges.length, 1);
    assert.ok(result.meta.quota.creditCost > 0);
    assert.equal(result.meta.transcriptSource, "reviewed");
    assert.equal(result.meta.transcriptionModel, null);
  });
}

test("OTE regeneration matches reordered edits to recordings and preserves the existing charge", async (t) => {
  const {requests, charges} = mockServices(t);
  const result = await endpoints.generateOteSpeakingFeedback.run({
    partId: "part-4", task: {id: "follow-ups", title: "Follow-up questions"},
    recordings: ["follow-up-1", "follow-up-2"].map((id) => ({...audio, id, prompt: `Prompt ${id}`})),
    editedTranscripts: [
      {questionId: "follow-up-2", transcript: "because the weather"},
      {questionId: "follow-up-1", transcript: "more in being healthy"},
    ],
  }, context);
  assert.deepEqual(result.transcripts.map((item) => item.transcript), ["more in being healthy", "because the weather"]);
  assert.match(requests[0].body.input, /more in being healthy/);
  assert.equal(requests.length, 1);
  assert.equal(charges.length, 1);
  assert.equal(result.meta.transcriptSource, "reviewed");
});

const mockReview = {
  partId: "mock", mockId: "mock-1", attemptId: "attempt-1",
  task: {id: "mock-1", title: "Speaking mock"},
  recordings: [{...audio, id: "answer-1", prompt: "Question?"}],
  editedTranscripts: [{questionId: "answer-1", transcript: "because the weather"}],
};

test("OTE mock regeneration atomically updates the existing personal and teacher-visible reports", async (t) => {
  mockServices(t, "student");
  const db = admin.firestore();
  const updates = [];
  let committed = false;
  t.mock.method(db, "doc", (path) => ({path, get: async () => ({
    exists: true,
    data: () => ({studentUid: "reviewer", module: "speaking", mockId: "mock-1"}),
  })}));
  t.mock.method(db, "batch", () => ({
    update: (ref, value) => updates.push({path: ref.path, value}),
    commit: async () => { committed = true; },
  }));
  const result = await endpoints.generateOteSpeakingFeedback.run(mockReview, context);
  assert.equal(committed, true);
  assert.deepEqual(updates.map((update) => update.path), [
    "users/reviewer/oteMockAttempts/attempt-1", "oteMockAttempts/attempt-1",
  ]);
  for (const update of updates) {
    assert.equal(update.value.aiFeedbackTranscripts[0].transcript, "because the weather");
    assert.equal(update.value.aiFeedbackMeta.transcriptSource, "reviewed");
    assert.equal(Object.hasOwn(update.value, "createdAt"), false);
  }
  assert.equal(result.meta.saveError, undefined);
});

test("a private copy of another student's mock ID cannot overwrite their teacher-visible report", async (t) => {
  const {requests, charges} = mockServices(t, "student");
  const db = admin.firestore();
  t.mock.method(db, "doc", (path) => ({path, get: async () => ({
    exists: true,
    data: () => ({studentUid: path.startsWith("users/") ? "reviewer" : "another-student", module: "speaking", mockId: "mock-1"}),
  })}));
  await assert.rejects(endpoints.generateOteSpeakingFeedback.run(mockReview, context), {code: "permission-denied"});
  assert.equal(charges.length, 0);
  assert.equal(requests.length, 0);
});

test("review still requires authentication and recordings, and invalid edits do not spend credits", async (t) => {
  const {requests, charges} = mockServices(t);
  const data = {questions, recordings: [audio, audio, audio], editedTranscripts: []};
  await assert.rejects(endpoints.generateAptisSpeakingPart2Feedback.run(data, {}), {code: "unauthenticated"});
  await assert.rejects(endpoints.generateAptisSpeakingPart2Feedback.run({...data, recordings: []}, context), {code: "invalid-argument"});
  await assert.rejects(endpoints.generateAptisSpeakingPart2Feedback.run(data, context), {code: "invalid-argument"});
  assert.equal(charges.length, 0);
  assert.equal(requests.length, 0);
});
