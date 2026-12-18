import assert from "node:assert/strict";
import test from "node:test";
import {
  buildTeacherTranscriptionSnapshot,
  createTeacherTranscriptionAutosaver,
  restoreTeacherTranscriptionRecordings,
} from "../src/components/teacher/teacherTranscriptionStorage.js";

const recording = {
  id: "recording-1", file: { name: "answer-q2.mp3", size: 1024, audioData: "must not be saved" },
  url: "blob:temporary-audio", questionIndex: 1, transcript: "We was going to the cinema.", transcribed: true,
};
const context = {
  app: "aptis", taskType: "aptis_part2", taskId: "cinema", taskTitle: "At the cinema",
  taskPrompt: "", feedback: "", feedbackResult: null,
};

test("partial batches save successful transcripts and question assignments without audio or failed rows", () => {
  const saved = buildTeacherTranscriptionSnapshot({
    ...context,
    recordings: [recording, { ...recording, id: "failed", transcribed: false, error: "Try again" }],
  });
  assert.equal(saved.recordings.length, 1);
  assert.equal(saved.recordings[0].transcript, recording.transcript);
  assert.equal(saved.recordings[0].questionIndex, 1);
  assert.equal(saved.audioStored, false);
  assert.equal(JSON.stringify(saved).includes("blob:"), false);
  assert.equal(JSON.stringify(saved).includes("must not be saved"), false);
  assert.equal(JSON.stringify(saved).includes("Try again"), false);
});

test("reopened sets preserve editable transcripts, task context, and both feedback formats", () => {
  for (const result of [
    { feedback: "Two priorities to improve", meta: { generatedAt: "2026-12-10T09:00:00Z" } },
    { feedback: { overall: { level: "B1" }, answers: [{ questionId: "q2", feedback: "Use were" }] }, transcripts: [{ questionId: "q2", transcript: recording.transcript }] },
  ]) {
    const saved = JSON.parse(JSON.stringify(buildTeacherTranscriptionSnapshot({
      ...context,
      recordings: [{ ...recording, edited: true }],
      feedback: typeof result.feedback === "string" ? result.feedback : "",
      feedbackResult: result,
    })));
    const restored = restoreTeacherTranscriptionRecordings(saved.recordings);
    assert.equal(restored[0].transcribed, true);
    assert.equal(restored[0].edited, true);
    assert.equal(restored[0].file.name, recording.file.name);
    assert.equal(restored[0].url, "");
    assert.deepEqual(buildTeacherTranscriptionSnapshot({ ...saved, recordings: restored }), saved);
    assert.deepEqual(saved.feedbackResult, result);
  }
});

function makeAutosaver(save, delay) {
  const statuses = [];
  const saved = [];
  const autosaver = createTeacherTranscriptionAutosaver({
    save, delay,
    onStatus: (status, error, entry) => statuses.push({ status, error, id: entry.id }),
    onSaved: (entry) => saved.push(entry),
  });
  return { autosaver, statuses, saved };
}

test("automatic saving debounces edits and writes the latest snapshot without a save button", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const writes = [];
  const { autosaver, statuses } = makeAutosaver(async (entry) => writes.push(entry), 500);
  autosaver.schedule({ id: "set-1", transcript: "We was" });
  t.mock.timers.tick(400);
  autosaver.schedule({ id: "set-1", transcript: "We were" });
  t.mock.timers.tick(499);
  await Promise.resolve();
  assert.equal(writes.length, 0);
  t.mock.timers.tick(1);
  await autosaver.flush();
  assert.deepEqual(writes, [{ id: "set-1", transcript: "We were" }]);
  assert.equal(statuses.at(-1).status, "saved");
});

test("slow partial saves cannot overwrite a newer completed batch and feedback report", async () => {
  let releaseFirst;
  const firstWrite = new Promise((resolve) => { releaseFirst = resolve; });
  const writes = [];
  const { autosaver, statuses } = makeAutosaver(async (entry) => {
    writes.push(entry);
    if (writes.length === 1) await firstWrite;
  });
  autosaver.schedule({ id: "set-1", data: "first transcript" });
  const first = autosaver.flush();
  await Promise.resolve();
  autosaver.schedule({ id: "set-1", data: "all transcripts and feedback" });
  const second = autosaver.flush();
  assert.equal(writes.length, 1);
  releaseFirst();
  await Promise.all([first, second]);
  assert.deepEqual(writes.map((entry) => entry.data), ["first transcript", "all transcripts and feedback"]);
  assert.deepEqual(statuses.map((entry) => entry.status), ["saving", "saving", "saved"]);
});

test("retrying a failed save reuses the result and ID without another generation request", async () => {
  const writes = [];
  const { autosaver, statuses, saved } = makeAutosaver(async (entry) => {
    writes.push(entry);
    if (writes.length === 1) throw new Error("Temporarily offline");
  });
  const entry = { id: "set-1", data: { feedback: "Already generated", createdAt: "original-time" } };
  autosaver.schedule(entry);
  await autosaver.flush();
  assert.equal(saved.length, 0);
  assert.equal(statuses.at(-1).status, "error");
  assert.equal(statuses.at(-1).error.message, "Temporarily offline");
  await autosaver.retry();
  assert.deepEqual(writes, [entry, entry]);
  assert.deepEqual(saved, [entry]);
  assert.equal(statuses.at(-1).status, "saved");
});

test("a failed earlier save does not prevent a newer result from being saved", async () => {
  let failFirst;
  const firstWrite = new Promise((_resolve, reject) => { failFirst = reject; });
  let calls = 0;
  const { autosaver, statuses, saved } = makeAutosaver(async () => {
    if (++calls === 1) await firstWrite;
  });
  autosaver.schedule({ id: "set-1", data: "partial" });
  const first = autosaver.flush();
  await Promise.resolve();
  autosaver.schedule({ id: "set-1", data: "complete" });
  const second = autosaver.flush();
  failFirst(new Error("Earlier write failed"));
  await Promise.all([first, second]);
  assert.deepEqual(saved, [{ id: "set-1", data: "complete" }]);
  assert.equal(statuses.at(-1).status, "saved");
  assert.equal(statuses.some((entry) => entry.status === "error"), false);
});

test("leaving the page flushes pending edits and new sets keep separate IDs", async () => {
  const writes = [];
  const { autosaver } = makeAutosaver(async (entry) => writes.push(entry));
  autosaver.schedule({ id: "old-set", transcript: "Final edit" });
  await autosaver.flush();
  autosaver.schedule({ id: "new-set", transcript: "New recording" });
  await autosaver.flush();
  assert.deepEqual(writes.map((entry) => entry.id), ["old-set", "new-set"]);
});
