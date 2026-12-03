import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  CheckCircle2,
  Download,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Timer,
  Volume2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Seo from "../../components/common/Seo.jsx";
import SpeakingFeedbackPanel from "../../components/speaking/SpeakingFeedbackPanel.jsx";
import {
  logOteTrainingCompleted,
  requestOteSpeakingFeedback,
  saveSpeakingAiFeedback,
} from "../../firebase.js";
import { getSitePath } from "../../siteConfig.js";
import { recordingsToFeedbackAudio } from "./utils/speakingFeedback.js";
import "./styles/ote.css";

const MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
];

function getSupportedMimeType() {
  if (typeof MediaRecorder === "undefined") return "";
  return MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type)) || "";
}

const followUpQuestions = [
  {
    id: "q1",
    label: "Question 1",
    type: "Opinion + qualification",
    prompt: "Your debate was about attendance at lectures. Do you think students learn better when they have more freedom?",
    audioSrc: "/audio/ote/speaking/advanced/guided-followups/lecture-attendance-q1.mp3",
    skill: "Give a clear view, but avoid being too absolute.",
  },
  {
    id: "q2",
    label: "Question 2",
    type: "Evaluation",
    prompt: "Some people say online lectures make university more accessible. What do you think?",
    audioSrc: "/audio/ote/speaking/advanced/guided-followups/lecture-attendance-q2.mp3",
    skill: "Discuss benefits and possible limits.",
  },
  {
    id: "q3",
    label: "Question 3",
    type: "Abstract explanation",
    prompt: "In what ways can universities help students become more independent?",
    audioSrc: "/audio/ote/speaking/advanced/guided-followups/lecture-attendance-q3.mp3",
    skill: "Give two general ideas with examples.",
  },
  {
    id: "q4",
    label: "Question 4",
    type: "Hypothetical",
    prompt: "Imagine you were responsible for improving student motivation at a university. What changes would you make?",
    audioSrc: "/audio/ote/speaking/advanced/guided-followups/lecture-attendance-q4.mp3",
    skill: "Use conditional language and propose actions.",
  },
];

const answerShape = [
  {
    title: "1. Direct answer",
    body: "Answer the question immediately.",
    phrases: ["Yes, to some extent.", "I think it depends on the student.", "If I were responsible for this, I would..."],
  },
  {
    title: "2. Reason",
    body: "Explain why.",
    phrases: ["The main reason is that...", "This matters because...", "One problem is that..."],
  },
  {
    title: "3. Development",
    body: "Add one extra layer.",
    phrases: ["For example...", "On the other hand...", "The risk is that..."],
  },
];

const weakAnswers = [
  {
    id: "too-short",
    label: "Weak answer 1",
    title: "Too short",
    question: "Do you think students learn better when they have more freedom?",
    answer: "Yes, I think so. Freedom is important because students are adults. So yes, they learn better.",
    problem: "It answers the question, but it stops after one simple reason.",
    better:
      "Yes, to some extent, because university students need to become responsible for their own learning. If they are given some freedom, they can decide which lectures are essential and which materials they can study independently. However, too much freedom can be risky for students who lack discipline, so I think freedom works best when there is still some structure.",
  },
  {
    id: "repeats-debate",
    label: "Weak answer 2",
    title: "Repeats Part 4",
    question: "Some people say online lectures make university more accessible. What do you think?",
    answer: "As I said in my debate, attendance should not be optional because students may miss important explanations and get worse results.",
    problem: "This goes back to the debate instead of answering the new question.",
    better:
      "I agree that online lectures can make university more accessible, especially for students who live far away, have health problems or need to work part-time. They can follow the course without always being physically present. However, accessibility is not just about uploading videos. Universities also need to make sure students can ask questions and feel connected to the course.",
  },
  {
    id: "vague",
    label: "Weak answer 3",
    title: "Vague and repetitive",
    question: "In what ways can universities help students become more independent?",
    answer: "Universities can help students be independent by teaching independence. They should give them independence because independence is important for university students.",
    problem: "The answer repeats the key word but does not explain anything specific.",
    better:
      "Universities can help by gradually giving students more responsibility. For example, instead of telling them exactly what to read for every class, tutors could ask them to choose sources and justify their choices. Another useful approach would be to teach study skills explicitly, such as planning research, managing deadlines and evaluating information critically.",
  },
  {
    id: "not-hypothetical",
    label: "Weak answer 4",
    title: "No hypothetical language",
    question: "Imagine you were responsible for improving student motivation at a university. What changes would you make?",
    answer: "I improve classes and students are more motivated. Also teachers explain better and students go to lectures.",
    problem: "The answer has ideas, but the language does not match the hypothetical situation.",
    better:
      "If I were responsible for improving motivation, I would make courses feel more connected to students' future goals. For instance, I would include more practical projects, guest speakers and real-world case studies. I would also give students more regular feedback, because motivation often drops when people do not know whether they are making progress.",
  },
];

const languageGroups = [
  {
    title: "Balanced Opinion",
    phrases: ["I agree up to a point.", "It depends on the student.", "I can see both sides, but...", "In general, I would say that..."],
  },
  {
    title: "Evaluation",
    phrases: ["One clear advantage is...", "The main drawback is...", "This can be useful in cases where...", "The problem is that this may not work for everyone."],
  },
  {
    title: "Speculation",
    phrases: ["This could lead to...", "It might encourage students to...", "There is a risk that...", "In the long term, this may..."],
  },
  {
    title: "Hypotheticals",
    phrases: ["If I were responsible for this, I would...", "I would probably start by...", "One change I would make is...", "The first thing I would do is..."],
  },
];

const modelAnswers = [
  {
    label: "Question 1",
    answer:
      "I think students often learn better when they have some freedom, because they become more responsible for their own progress. For example, they can decide which lectures are essential and which topics they can review independently. However, freedom only works if students understand the consequences of their choices. If there is no structure at all, some students may fall behind quite quickly.",
  },
  {
    label: "Question 2",
    answer:
      "I agree, especially for students who cannot always attend in person because of work, illness or distance. Online lectures can make it easier for them to continue studying without missing important content. Having said that, accessibility is not only about recording lectures. Students also need opportunities to ask questions, interact with classmates and receive support from tutors.",
  },
  {
    label: "Question 3",
    answer:
      "Universities can help by giving students more responsibility gradually. For example, tutors could ask students to choose some of their own reading or design small research projects. At the same time, students need guidance on how to manage that freedom. Teaching practical study skills, such as planning, note-taking and evaluating sources, would make independence much more realistic.",
  },
  {
    label: "Question 4",
    answer:
      "If I were responsible for this, I would try to make courses feel more connected to students' real goals. I would include more practical projects, case studies and links to future careers. I would also improve feedback, because students often lose motivation when they do not know how they are doing. Regular, specific feedback could help them feel that their effort is leading somewhere.",
  },
];

export default function OteSpeakingPart45FollowUpGuidedTask({ nativeRoutes = false, user = null, onRequireSignIn }) {
  const navigate = useNavigate();
  const [expandedAnswer, setExpandedAnswer] = useState("");
  const [showModel, setShowModel] = useState(false);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practicePhase, setPracticePhase] = useState("ready");
  const [secondsLeft, setSecondsLeft] = useState(40);
  const [recordings, setRecordings] = useState([]);
  const [micError, setMicError] = useState("");
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackResult, setFeedbackResult] = useState(null);
  const completedLoggedRef = useRef(false);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const objectUrlsRef = useRef([]);
  const audioRef = useRef(null);
  const menuPath = getSitePath(nativeRoutes ? "/speaking/parts-4-5-debate" : "/ote/speaking/parts-4-5-debate");
  const activeQuestion = followUpQuestions[practiceIndex] || followUpQuestions[0];
  const activeRecording = recordings.find((recording) => recording.questionId === activeQuestion.id);
  const practiceComplete = practicePhase === "complete";

  function toggleAnswer(answerId) {
    setExpandedAnswer((current) => (current === answerId ? "" : answerId));
  }

  function clearTimer() {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  }

  function startCountdown(durationSeconds, onComplete) {
    clearTimer();
    setSecondsLeft(durationSeconds);
    let remaining = durationSeconds;
    timerRef.current = window.setInterval(() => {
      remaining -= 1;
      setSecondsLeft(Math.max(remaining, 0));
      if (remaining <= 0) {
        clearTimer();
        onComplete?.();
      }
    }, 1000);
  }

  async function ensureStream() {
    if (streamRef.current) return streamRef.current;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMicError("Recording is not available in this browser.");
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setMicError("");
      return stream;
    } catch (error) {
      console.error(error);
      setMicError("Microphone permission is needed to record your answer.");
      return null;
    }
  }

  function playBeep() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const audioContext = new AudioContextClass();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.28, now + 0.03);
    gain.gain.setValueAtTime(0.28, now + 0.36);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(now + 0.54);
  }

  function speakPrompt(prompt) {
    return new Promise((resolve) => {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
        resolve(false);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(prompt);
      utterance.lang = "en-GB";
      utterance.rate = 0.94;
      utterance.onend = () => resolve(true);
      utterance.onerror = () => resolve(false);
      window.speechSynthesis.speak(utterance);
    });
  }

  function playAudioFile(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve(false);
        return;
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      const audio = new Audio(src);
      audioRef.current = audio;
      audio.onended = () => resolve(true);
      audio.onerror = () => resolve(false);
      audio.play().catch(() => resolve(false));
    });
  }

  async function playQuestion(question) {
    const playedAudio = await playAudioFile(question.audioSrc);
    if (!playedAudio) await speakPrompt(question.prompt);
  }

  async function startQuestion(index = practiceIndex) {
    if (["listening", "recording"].includes(practicePhase)) return;
    const question = followUpQuestions[index];
    const stream = await ensureStream();
    if (!question || !stream) return;
    setPracticeIndex(index);
    setPracticePhase("listening");
    setSecondsLeft(0);
    await playQuestion(question);
    startRecording(stream, question);
  }

  function startRecording(stream, question) {
    playBeep();
    chunksRef.current = [];
    const mimeType = getSupportedMimeType();
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    recorderRef.current = recorder;
    recorder.ondataavailable = (event) => {
      if (event.data?.size) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType || "audio/webm" });
      const url = URL.createObjectURL(blob);
      objectUrlsRef.current.push(url);
      setRecordings((current) => [
        ...current.filter((recording) => recording.questionId !== question.id),
        {
          id: question.id,
          questionId: question.id,
          label: question.label,
          blob,
          url,
          name: `ote-advanced-followup-guided-${question.id}.webm`,
          partId: "part-5",
          prompt: question.prompt,
          durationSeconds: 40,
        },
      ]);
      setPracticePhase("review");
      setSecondsLeft(0);
    };
    setPracticePhase("recording");
    recorder.start();
    startCountdown(40, () => {
      if (recorder.state === "recording") recorder.stop();
    });
  }

  function stopRecordingNow() {
    clearTimer();
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }

  function repeatQuestion() {
    clearTimer();
    const recording = recordings.find((item) => item.questionId === activeQuestion.id);
    if (recording?.url) URL.revokeObjectURL(recording.url);
    objectUrlsRef.current = objectUrlsRef.current.filter((url) => url !== recording?.url);
    setRecordings((current) => current.filter((item) => item.questionId !== activeQuestion.id));
    setPracticePhase("ready");
    setSecondsLeft(40);
  }

  function goNextQuestion() {
    if (practiceIndex >= followUpQuestions.length - 1) {
      setPracticePhase("complete");
      setSecondsLeft(0);
      return;
    }
    const nextIndex = practiceIndex + 1;
    setPracticeIndex(nextIndex);
    setPracticePhase("ready");
    setSecondsLeft(40);
    window.setTimeout(() => startQuestion(nextIndex), 0);
  }

  function resetSprint() {
    clearTimer();
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];
    setRecordings([]);
    setPracticeIndex(0);
    setPracticePhase("ready");
    setSecondsLeft(40);
    setMicError("");
    setFeedbackError("");
    setFeedbackResult(null);
  }

  function restartSprint() {
    resetSprint();
    window.setTimeout(() => startQuestion(0), 0);
  }

  async function handleGenerateFeedback(editedTranscripts = null) {
    if (!user) {
      onRequireSignIn?.();
      setFeedbackError("Sign in to generate OTE speaking feedback.");
      return;
    }
    const orderedRecordings = followUpQuestions
      .map((question) => recordings.find((recording) => recording.questionId === question.id))
      .filter(Boolean);
    if (orderedRecordings.length < followUpQuestions.length) {
      setFeedbackError("Record all four follow-up answers before generating feedback.");
      return;
    }
    setFeedbackLoading(true);
    setFeedbackError("");
    try {
      const feedbackAudio = await recordingsToFeedbackAudio(orderedRecordings, "ote-guided-followup-lecture-attendance");
      const task = {
        id: "guided-followup-lecture-attendance",
        title: "Guided follow-up sprint: lecture attendance",
        instructions: [
          "You are going to answer four questions on the topic of your debate.",
          "You have 40 seconds to answer each question.",
          "Start speaking when you hear the tone.",
        ],
        topic: "Universities should make attendance at lectures optional.",
      };
      const result = await requestOteSpeakingFeedback({
        editedTranscripts: Array.isArray(editedTranscripts) ? editedTranscripts : null,
        partId: "part-5",
        task,
        recordings: feedbackAudio,
      });
      setFeedbackResult(result);
      await saveSpeakingAiFeedback({
        product: "ote",
        part: "part-5",
        taskId: task.id,
        taskTitle: task.title,
        questions: followUpQuestions.map((question) => question.prompt),
        transcripts: result?.transcripts || [],
        feedback: result?.feedback,
        meta: result?.meta || null,
      });
    } catch (error) {
      console.error("[OTE guided follow-up feedback] failed", error);
      setFeedbackError(error?.message || "Could not generate feedback right now.");
    } finally {
      setFeedbackLoading(false);
    }
  }

  useEffect(() => {
    if (completedLoggedRef.current || !showModel) return;
    completedLoggedRef.current = true;
    logOteTrainingCompleted({
      progressId: "speaking.parts45.advanced-followup-guided-task",
      section: "speaking",
      part: "part-5",
      mode: "advanced_followup_guided_task",
      taskTitle: "Guided Task: Follow-up Question Sprint",
      completed: true,
    });
  }, [showModel]);

  useEffect(() => {
    return () => {
      clearTimer();
      if (audioRef.current) audioRef.current.pause();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  return (
    <main className="ote-training-page">
      <Seo
        title="OTE Advanced Speaking Part 5 Guided Follow-up Task | Seif English"
        description="Train OTE Advanced Part 5 follow-up answers by classifying question types, improving weak responses, and comparing with model answers."
      />

      <button className="ote-training-back" type="button" onClick={() => navigate(menuPath)}>
        <ArrowLeft size={18} aria-hidden="true" />
        Back to debate training
      </button>

      <header className="ote-training-hero">
        <p className="ote-kicker">Activity 3</p>
        <h1>Guided Task: Follow-up Question Sprint</h1>
        <p>
          You have already given your debate answer. Now train the four audio-only follow-up
          questions: identify the question type, answer directly, and develop one clear idea.
        </p>
      </header>

      <section className="ote-guided-task-card">
        <div className="ote-guided-task-heading">
          <div>
            <p className="ote-kicker">Topic link</p>
            <h2>Universities should make attendance at lectures optional.</h2>
          </div>
          <div className="ote-guided-timing-note" aria-label="Task timing">
            <span>4 follow-up questions</span>
            <span>40 seconds each</span>
          </div>
        </div>
        <p>
          In the real test, you only hear each question. You do not see the full question on screen.
          The first question stays close to your debate, then the later questions move outwards.
        </p>
      </section>

      <section className="ote-training-section">
        <h2>Classify the Questions</h2>
        <p className="ote-section-lead">
          Part 5 is not just opinion practice. The question type tells you what kind of language to show.
        </p>
        <div className="ote-followup-type-grid" aria-label="Follow-up question types">
          {followUpQuestions.map((question, index) => (
            <article className="ote-followup-type-card" key={question.id}>
              <div className="ote-followup-type-top">
                <span>Q{index + 1}</span>
                <strong>{question.type}</strong>
              </div>
              <p>{question.prompt}</p>
              <div className="ote-followup-type-aim">
                <span>Aim</span>
                <p>{question.skill}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="ote-training-section">
        <h2>The 40-Second Shape</h2>
        <p className="ote-section-lead">
          A strong answer does not need an introduction or conclusion. It needs to answer, explain, and develop.
        </p>
        <div className="ote-training-rule-grid">
          {answerShape.map((step) => (
            <article key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              <ul className="ote-practice-bullets">
                {step.phrases.map((phrase) => <li key={phrase}>{phrase}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="ote-training-section">
        <h2>Analyze Weak Answers</h2>
        <p className="ote-section-lead">
          These better versions are teaching fixes. Record your own full sprint before opening the complete model answers.
        </p>
        <div className="ote-student-answer-list">
          {weakAnswers.map((item) => (
            <article key={item.id} className={`ote-student-answer-card ${expandedAnswer === item.id ? "is-open" : ""}`}>
              <button
                className="ote-student-answer-toggle"
                type="button"
                onClick={() => toggleAnswer(item.id)}
                aria-expanded={expandedAnswer === item.id}
              >
                <span>{item.label}</span>
                <strong>Student answer</strong>
                <ChevronDown size={20} aria-hidden="true" />
              </button>
              <p><strong>Question:</strong> {item.question}</p>
              <blockquote>"{item.answer}"</blockquote>
              {expandedAnswer === item.id ? (
                <div className="ote-student-answer-detail">
                  <h3>The problem: {item.title}</h3>
                  <p>{item.problem}</p>
                  <div className="ote-mini-challenge">
                    <strong>
                      <Lightbulb size={16} aria-hidden="true" />
                      Better version
                    </strong>
                    <p>{item.better}</p>
                  </div>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section className="ote-training-section">
        <h2>Useful Follow-up Language</h2>
        <div className="ote-training-rule-grid">
          {languageGroups.map((group) => (
            <article key={group.title}>
              <h3>{group.title}</h3>
              <ul className="ote-practice-bullets">
                {group.phrases.map((phrase) => <li key={phrase}>{phrase}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="ote-training-section">
        <div className="ote-recorder-card">
          <div className="ote-recorder-top">
            <div>
              <p className="ote-kicker">Your turn</p>
              <h2>Record a Follow-up Sprint</h2>
              <p>
                In timed practice, each question plays immediately and the recorder starts after the tone.
                Listen, answer, review, then move to the next question.
              </p>
            </div>
            <div className={`ote-recorder-timer ${practicePhase === "recording" ? "is-recording" : "is-ready"}`} aria-label="Answer timing">
              {practicePhase === "listening" ? <Volume2 size={22} aria-hidden="true" /> : <Timer size={22} aria-hidden="true" />}
              <strong>{practicePhase === "recording" ? `0:${String(secondsLeft).padStart(2, "0")}` : "0:40"}</strong>
              <span>{practicePhase === "listening" ? "Listening" : practicePhase === "review" ? "Review" : "Each answer"}</span>
            </div>
          </div>

          <div className="ote-guided-sprint-panel" aria-live="polite">
            <div>
              <p className="ote-kicker">{practiceComplete ? "Sprint complete" : activeQuestion.label}</p>
              <h3>
                {practiceComplete
                  ? "All four answers recorded"
                  : practicePhase === "listening"
                    ? "Listen to the question"
                    : practicePhase === "recording"
                      ? "Speak now"
                      : practicePhase === "review"
                        ? "Review your answer"
                        : "Ready to start"}
              </h3>
              <p>
                {practiceComplete
                  ? "Listen back to your recordings, then reveal the model answers below."
                  : practicePhase === "review"
                    ? "Listen back before moving on. The next question will play immediately when you continue."
                    : practicePhase === "recording"
                      ? "Answer directly, give a reason, then develop one idea."
                      : "You will hear the question, then the tone will start your 40-second answer."}
              </p>
            </div>

            {micError ? <p className="ote-practice-error">{micError}</p> : null}

            {practicePhase === "ready" ? (
              <button className="ote-training-primary-link" type="button" onClick={() => startQuestion(practiceIndex)}>
                <Play size={17} aria-hidden="true" />
                {recordings.length ? `Start ${activeQuestion.label}` : "Start follow-up sprint"}
              </button>
            ) : null}

            {practicePhase === "listening" ? (
              <button className="ote-training-primary-link" type="button" disabled>
                <Volume2 size={17} aria-hidden="true" />
                Playing question
              </button>
            ) : null}

            {practicePhase === "recording" ? (
              <button className="ote-training-primary-link" type="button" onClick={stopRecordingNow}>
                <Square size={17} aria-hidden="true" />
                Stop recording
              </button>
            ) : null}

            {practicePhase === "review" && activeRecording ? (
              <div className="ote-guided-sprint-review">
                <div className="ote-training-review-playback">
                  <div>
                    <strong>{activeRecording.label} recording</strong>
                    <span>Listen back before moving on.</span>
                  </div>
                  <audio controls src={activeRecording.url} />
                </div>
                <div className="ote-training-review-actions">
                  <button className="ote-review-primary-action" type="button" onClick={goNextQuestion}>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    {practiceIndex >= followUpQuestions.length - 1 ? "Finish sprint" : "Next question"}
                  </button>
                  <div className="ote-training-review-secondary-actions">
                    <button className="ote-review-secondary-action" type="button" onClick={repeatQuestion}>
                      <RotateCcw size={18} aria-hidden="true" />
                      Record again
                    </button>
                    <a className="ote-review-utility-action" href={activeRecording.url} download={activeRecording.name}>
                      <Download size={18} aria-hidden="true" />
                      Download
                    </a>
                  </div>
                </div>
              </div>
            ) : null}

            {practiceComplete ? (
              <>
                <div className="ote-complete-action-panel">
                  <button
                    className="ote-complete-primary-action"
                    type="button"
                    onClick={handleGenerateFeedback}
                    disabled={feedbackLoading || Boolean(feedbackResult?.feedback) || recordings.length < followUpQuestions.length}
                  >
                    <Sparkles size={18} aria-hidden="true" />
                    {feedbackLoading ? "Generating feedback..." : "Get AI feedback"}
                  </button>
                </div>
                {feedbackError ? <p className="ote-mic-error">{feedbackError}</p> : null}
                <SpeakingFeedbackPanel
                  feedbackResult={feedbackResult}
                  recordings={recordings}
                  onRegenerate={handleGenerateFeedback}
                  busy={Boolean(feedbackLoading)}
                  questions={followUpQuestions.map((question) => question.prompt)}
                  title="OTE Part 5 guided follow-up feedback"
                />
                <div className="ote-recording-list">
                  {recordings.map((recording) => (
                    <article className="ote-recording-card" key={recording.questionId}>
                      <div>
                        <span>{recording.label}</span>
                        <strong>Guided follow-up answer</strong>
                      </div>
                      <audio controls src={recording.url} />
                      <a href={recording.url} download={recording.name}>
                        <Download size={18} aria-hidden="true" />
                        Download
                      </a>
                    </article>
                  ))}
                </div>
              </>
            ) : null}

            <div className="ote-training-rule-grid">
              <article>
                <h3>Before recording</h3>
                <ul className="ote-practice-bullets">
                  <li>Listen for the question type.</li>
                  <li>Answer the exact question first.</li>
                  <li>Choose one idea you can develop.</li>
                </ul>
              </article>
              <article>
                <h3>After each answer</h3>
                <ul className="ote-practice-bullets">
                  <li>Did you answer directly?</li>
                  <li>Did you give a reason?</li>
                  <li>Did you develop the idea?</li>
                </ul>
              </article>
            </div>

            {recordings.length ? (
              <button className="ote-complete-utility-action" type="button" onClick={resetSprint}>
                <RotateCcw size={17} aria-hidden="true" />
                Reset sprint
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <section className="ote-training-section">
        <div className="ote-model-card">
          <div>
            <p className="ote-kicker">Model answers</p>
            <h2>Compare After Recording</h2>
            <p>
              Try the sprint first, then reveal the models. Notice how each answer uses the same
              simple shape but changes language for the question type.
            </p>
          </div>
          <button type="button" onClick={() => setShowModel(true)} disabled={showModel}>
            <Play size={18} aria-hidden="true" />
            Show models
          </button>
        </div>

        {showModel ? (
          <div className="ote-model-answer">
            {modelAnswers.map((model) => (
              <article key={model.label} className="ote-model-why">
                <p><strong>{model.label}</strong></p>
                <p>{model.answer}</p>
              </article>
            ))}
          </div>
        ) : null}
      </section>

      <section className="ote-training-section">
        <h2>Final Reflection</h2>
        <p className="ote-section-lead">
          Which answer was hardest: opinion, evaluation, abstract explanation, or hypothetical?
        </p>
        <ul className="ote-practice-bullets">
          <li>Can I avoid repeating my Part 4 debate?</li>
          <li>Can I answer an abstract question with specific ideas?</li>
          <li>Can I use conditional language for hypothetical questions?</li>
          <li>Can I develop one point instead of rushing through several undeveloped ideas?</li>
        </ul>
        <button className="ote-training-primary-link" type="button" onClick={restartSprint}>
          <Sparkles size={17} aria-hidden="true" />
          Practise this sprint again
        </button>
      </section>
    </main>
  );
}
