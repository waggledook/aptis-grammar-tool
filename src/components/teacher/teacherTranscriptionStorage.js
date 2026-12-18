export function createTranscriptionSession() {
  return { id: crypto.randomUUID(), createdAt: new Date().toISOString() };
}

export function buildTeacherTranscriptionSnapshot({ recordings, app, taskType, taskId, taskPrompt, taskTitle, feedback, feedbackResult }) {
  return {
    app, taskType, taskId, taskPrompt, taskTitle, feedback, feedbackResult,
    audioStored: false,
    recordings: recordings.filter((recording) => recording.transcribed).map((recording) => ({
      id: recording.id,
      name: recording.file.name,
      size: recording.file.size,
      questionIndex: recording.questionIndex,
      transcript: recording.transcript,
      edited: Boolean(recording.edited),
    })),
  };
}

export function restoreTeacherTranscriptionRecordings(recordings) {
  return recordings.map(({ name, size, ...recording }) => ({
    ...recording,
    file: { name, size },
    url: "",
    transcribed: true,
    error: "",
  }));
}

// Serialize writes so a slow earlier save cannot overwrite a newer report.
// Keep the latest snapshot available for retry without generating AI output again.
export function createTeacherTranscriptionAutosaver({ save, onStatus, onSaved, delay = 500 }) {
  let timer;
  let pending;
  let latest;
  let revision = 0;
  let queue = Promise.resolve();

  function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (!pending) return queue;
    const request = pending;
    pending = undefined;
    queue = queue.then(async () => {
      try {
        await save(request.entry);
        onSaved(request.entry);
        if (request.revision === revision) onStatus("saved", null, request.entry);
      } catch (error) {
        if (request.revision === revision) onStatus("error", error, request.entry);
      }
    });
    return queue;
  }

  function schedule(entry) {
    latest = entry;
    pending = { entry, revision: ++revision };
    onStatus("saving", null, entry);
    clearTimeout(timer);
    timer = setTimeout(flush, delay);
  }

  return {
    schedule,
    flush,
    retry() {
      if (latest) schedule(latest);
      return flush();
    },
  };
}
