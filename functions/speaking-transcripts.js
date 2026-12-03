/* global require, module */
const {https} = require("firebase-functions");

const TRANSCRIPTION_MODEL = "gpt-transcribe";

function buildSpeakingTranscriptionForm(audioItem, buffer, index) {
  const form = new FormData();
  form.append("file", new Blob([buffer], {type: audioItem.mime || "audio/webm"}),
    audioItem.name || `speaking-q${index + 1}.webm`);
  form.append("model", TRANSCRIPTION_MODEL);
  form.append("languages[]", "en");
  form.append("response_format", "json");
  form.append("prompt", [
    "Transcribe the speaker as literally as possible for English speaking exam feedback.",
    "Keep grammar mistakes, word choice mistakes, repetitions, false starts, fillers such as um, er, like, you know, and unfinished phrases.",
    "Do not rewrite, polish, or correct the speaker's English.",
    "Use normal punctuation only where it helps readability.",
    "Umm, er, like, you know, I mean, sort of, kind of.",
  ].join(" "));
  return form;
}

// Match by question ID rather than trusting the order supplied by the client.
function getReviewedSpeakingTranscripts(edits, questionIds, maxCharacters) {
  if (edits == null) return null;
  const invalid = (message) => {
    throw new https.HttpsError("invalid-argument", message);
  };
  if (!Array.isArray(edits) || edits.length !== questionIds.length ||
      new Set(questionIds).size !== questionIds.length) {
    invalid("Include one reviewed transcript for each recording.");
  }
  const byId = new Map();
  for (const edit of edits) {
    if (!edit || typeof edit.questionId !== "string" ||
        !questionIds.includes(edit.questionId) || byId.has(edit.questionId) ||
        typeof edit.transcript !== "string") {
      invalid("Match each reviewed transcript to a different recording.");
    }
    if (edit.transcript.length > maxCharacters) {
      invalid(`Each reviewed transcript must be ${maxCharacters} characters or fewer.`);
    }
    byId.set(edit.questionId, edit.transcript.trim());
  }
  return questionIds.map((id) => byId.get(id));
}

module.exports = {
  TRANSCRIPTION_MODEL,
  buildSpeakingTranscriptionForm,
  getReviewedSpeakingTranscripts,
};
