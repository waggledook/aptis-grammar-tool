import { useEffect, useRef, useState } from "react";
import { fetchTeacherTranscriptions, saveTeacherTranscription } from "../../firebase.js";
import { createTeacherTranscriptionAutosaver } from "./teacherTranscriptionStorage.js";

export default function useTeacherTranscriptionHistory(userId, session, snapshotJson) {
  const mounted = useRef(false);
  const lastSnapshot = useRef(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [saveState, setSaveState] = useState({});
  const [autosaver] = useState(() => createTeacherTranscriptionAutosaver({
    save: ({ userId, id, data }) => saveTeacherTranscription(userId, id, data),
    onStatus: (status, error, entry) => {
      if (mounted.current) setSaveState({ id: entry.id, status, error });
    },
    onSaved: ({ id, data }) => {
      if (!mounted.current) return;
      const saved = { ...data, id, updatedAt: new Date().toISOString() };
      setHistory((current) => [saved, ...current.filter((item) => item.id !== id)]);
    },
  }));

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // Flush a pending edit when leaving the tool instead of losing the debounce.
      void autosaver.flush();
    };
  }, [autosaver]);

  useEffect(() => {
    let active = true;
    fetchTeacherTranscriptions(userId).then((saved) => {
      if (!active) return;
      setHistory((current) => [
        ...current,
        ...saved.filter((item) => !current.some((existing) => existing.id === item.id)),
      ]);
    }).catch((error) => {
      if (active) setHistoryError(error.message || "Could not load saved results.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    if (lastSnapshot.current?.id !== session.id) {
      lastSnapshot.current = { id: session.id, json: session.savedSnapshot || "" };
    }
    if (lastSnapshot.current.json === snapshotJson) return;
    lastSnapshot.current.json = snapshotJson;
    const data = JSON.parse(snapshotJson);
    if (!data.recordings.length) return;
    autosaver.schedule({ userId, id: session.id, data: { ...data, createdAt: session.createdAt } });
  }, [userId, session.id, session.createdAt, session.savedSnapshot, snapshotJson, autosaver]);

  return {
    history, loading, historyError,
    saveStatus: saveState.id === session.id ? saveState.status : "",
    saveError: saveState.id === session.id ? saveState.error : null,
    retrySave: autosaver.retry,
  };
}
