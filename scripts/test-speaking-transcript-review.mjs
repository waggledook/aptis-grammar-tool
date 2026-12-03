import assert from "node:assert/strict";
import test from "node:test";
import { matchTranscriptRecordings } from "../src/utils/speakingTranscriptReview.js";

test("OTE transcript review matches recordings by ID even with practice answers and a different order", () => {
  const practice = { questionId: "practice" };
  const first = { questionId: "q1" };
  const second = { stepId: "q2" };
  assert.deepEqual(matchTranscriptRecordings([{ questionId: "q1" }, { questionId: "q2" }], [practice, second, first]), [first, second]);
});

test("Aptis practice uses ordered recordings and Part 4 supports a single talk", () => {
  const first = { url: "blob:first" };
  const second = { url: "blob:second" };
  assert.deepEqual(matchTranscriptRecordings([{ questionId: "q1" }, { questionId: "q2" }], [first, second]), [first, second]);
  assert.deepEqual(matchTranscriptRecordings([{ questionId: "part4-talk" }], [{ id: "long-turn", ...first }]), [{ id: "long-turn", ...first }]);
});

test("missing recordings and mismatched question IDs cannot use a different recording", () => {
  assert.deepEqual(matchTranscriptRecordings([{ questionId: "q1" }], []), [null]);
  assert.deepEqual(matchTranscriptRecordings([{ questionId: "q1" }, { questionId: "q2" }], [{ id: "q3" }, { id: "q4" }]), [null, null]);
  assert.deepEqual(matchTranscriptRecordings([{ questionId: "q1" }, { questionId: "q2" }], [{ url: "blob:first" }]), [null, null]);
});
