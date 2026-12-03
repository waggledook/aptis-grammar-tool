export function matchTranscriptRecordings(transcripts, recordings) {
  return transcripts.map((transcript, index) => {
    const match = recordings.find((recording) => recording &&
      [recording.id, recording.questionId, recording.taskId, recording.stepId]
        .some((id) => id && id === transcript.questionId));
    if (match) return match;
    // Aptis practice recordings use their position instead of question IDs.
    const positional = recordings.every((recording) => recording &&
      !recording.id && !recording.questionId && !recording.taskId && !recording.stepId);
    if ((positional && recordings.length === transcripts.length) ||
        (recordings.length === 1 && transcripts.length === 1)) return recordings[index];
    return null;
  });
}
