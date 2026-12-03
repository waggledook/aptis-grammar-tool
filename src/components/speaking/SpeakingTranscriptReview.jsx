import { useId, useState } from "react";
import { matchTranscriptRecordings } from "../../utils/speakingTranscriptReview.js";
import "./SpeakingTranscriptReview.css";

export default function SpeakingTranscriptReview(props) {
  const transcripts = props.feedbackResult?.transcripts || [];
  const recordings = matchTranscriptRecordings(transcripts, props.recordings || []);
  const canReview = typeof props.onRegenerate === "function" && transcripts.length > 0 &&
    recordings.every((recording) => recording?.url && recording?.blob);
  if (!canReview) return props.children;
  const revision = props.feedbackResult?.meta?.responseId ||
    JSON.stringify(transcripts.map((item) => [item.questionId, item.transcript]));
  return <TranscriptReview key={revision} {...props} transcripts={transcripts} recordings={recordings} />;
}

function TranscriptReview({ feedbackResult, transcripts, recordings, onRegenerate, busy = false, appearance, children }) {
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState(() => transcripts.map((item) => item.transcript || ""));
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState("");
  const disabled = busy || regenerating;
  const changed = drafts.some((draft, index) => draft.trim() !== (transcripts[index].transcript || "").trim());
  const maxCharacters = feedbackResult.meta?.transcriptMaxCharacters || 2000;
  const valid = drafts.some((draft) => draft.trim()) && drafts.every((draft) => draft.length <= maxCharacters);

  function discard() {
    setDrafts(transcripts.map((item) => item.transcript || ""));
    setError("");
    setEditing(false);
  }

  async function regenerate() {
    if (disabled || !changed || !valid) return;
    setRegenerating(true);
    setError("");
    try {
      await onRegenerate(transcripts.map((item, index) => ({
        questionId: item.questionId,
        transcript: drafts[index].trim(),
      })));
    } catch (caught) {
      setError(caught?.message || "Could not regenerate feedback. Your edits are still here.");
    } finally {
      setRegenerating(false);
    }
  }

  return <>
    <section className={`speaking-transcript-review ${appearance === "light" ? "is-light" : ""}`} aria-label="Review transcripts">
      {!editing ? <>
        <p>Listen to your recordings and correct any transcription mistakes before requesting revised feedback.</p>
        <button type="button" disabled={disabled} onClick={() => setEditing(true)}>Edit transcripts</button>
        {feedbackResult.meta?.transcriptSource === "reviewed" && <p className="speaking-review-note">This feedback uses your reviewed transcripts.</p>}
      </> : <>
        <h4>Review transcripts</h4>
        <p>Correct transcription mistakes only. Keep the words you actually said, including grammar mistakes, repetitions and unfinished phrases.</p>
        {transcripts.map((item, index) => <div className="speaking-review-recording" key={item.questionId}>
          <label htmlFor={`${id}-${index}`}>{item.label || `Response ${item.questionNumber || index + 1}`}{item.question ? `: ${item.question}` : ""}</label>
          <audio controls playsInline preload="metadata" src={recordings[index].url} aria-label={`Recording ${index + 1}`} />
          <textarea id={`${id}-${index}`} value={drafts[index]} maxLength={maxCharacters} rows={5} disabled={disabled} onChange={(event) => {
            setDrafts((current) => current.map((draft, row) => row === index ? event.target.value : draft));
          }} />
        </div>)}
        {changed && <p className="speaking-review-note" role="status">The previous feedback is hidden until you regenerate it or discard your edits.</p>}
        <p className="speaking-review-note">Regenerating uses the usual AI feedback credits. Your reviewed text is used without transcribing the audio again.</p>
        <div className="speaking-review-actions">
          <button type="button" disabled={disabled || !changed || !valid} onClick={regenerate}>{disabled ? "Regenerating feedback…" : "Regenerate feedback from edited transcripts"}</button>
          <button type="button" disabled={disabled} onClick={discard}>Discard edits</button>
        </div>
        {error && <p role="alert">{error}</p>}
      </>}
    </section>
    {!changed && children}
  </>;
}
