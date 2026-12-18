// src/App.jsx
import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Routes, Route, useNavigate, useLocation, useParams, Navigate } from "react-router-dom";
import {
  auth,
  doSignOut,
  fetchSeenGrammarItemIds,
  db,
  ensureUserProfile,
  fetchHubGrammarSubmissions,
  fetchHubDictationSessions,
  fetchHubTranslationSessions,
  fetchWritingP1Sessions,
  fetchWritingP2Submissions,
  fetchWritingP3Submissions,
  fetchWritingP4Submissions,
  fetchVocabProgressMap,
  fetchHubVocabProgress,
  fetchSpeakingProgressMap,
  fetchReadingProgressMap,
  fetchOteTrainingProgressMap,
  fetchRecentOteTrainingProgress,
  logOteTrainingStarted,
  fetchRecentVocabProgress,
  listAssignedActivitiesForStudent,
  listGrammarSetAttemptsForStudent,
  startGrammarLearningSession,
  completeGrammarLearningSession,
} from "./firebase";
import { onAuthStateChanged }      from 'firebase/auth'
import AuthForm                    from './components/AuthForm'
import FilterPanel                 from './components/FilterPanel'
import GapFillList                 from './components/GapFillList'
import useTags                     from './hooks/useTags'
import { fetchItems }              from './api/grammar'
import ReviewMistakes   from './components/ReviewMistakes'
import ReviewFavourites from './components/ReviewFavourites'
import ReadingGuide from './reading/ReadingGuide';
import ReadingPart3StrategyTrainer from './reading/ReadingPart3StrategyTrainer.jsx';
import MainMenu from './components/MainMenu';
import GrammarVocabularyMenu from './components/GrammarVocabularyMenu.jsx';
import AptisGrammarMenu from './components/grammar/AptisGrammarMenu.jsx';
import AptisGrammarStrategyGuide from './components/grammar/AptisGrammarStrategyGuide.jsx';
import Profile from "./components/profile/Profile";
import WritingMenu from './components/writing/WritingMenu';
import WritingPartMenu from './components/writing/WritingPartMenu.jsx';
import AptisWritingStrategyGuide from './components/writing/AptisWritingStrategyGuide.jsx';
import WritingPart1 from './components/writing/WritingPart1';
import WritingPart1Guide from "./components/writing/WritingPart1Guide.jsx";
import WritingPart2 from "./components/writing/WritingPart2.jsx";
import WritingPart3 from "./components/writing/WritingPart3.jsx";
import WritingPart4Guide from "./components/writing/WritingPart4Guide";
import WritingPart4Emails from "./components/writing/WritingPart4Emails";
import WritingPart4RegisterGuide from "./components/writing/WritingPart4RegisterGuide";
import WritingPart4RegisterSurgery from "./components/writing/WritingPart4RegisterSurgery.jsx";
import WritingPart4LanguageModels from "./components/writing/WritingPart4LanguageModels.jsx";
import AptisWritingLiveHost from "./components/writing/AptisWritingLiveHost.jsx";
import AptisWritingLivePlayer from "./components/writing/AptisWritingLivePlayer.jsx";
import AptisRegisterSurgeryLiveHost from "./components/writing/AptisRegisterSurgeryLiveHost.jsx";
import AptisRegisterSurgeryLivePlayer from "./components/writing/AptisRegisterSurgeryLivePlayer.jsx";
import Part4ErrorDetective from "./components/writing/Part4ErrorDetective.jsx";
import AptisPart4ErrorDetectiveLiveHost from "./components/writing/AptisPart4ErrorDetectiveLiveHost.jsx";
import AptisPart4ErrorDetectiveLivePlayer from "./components/writing/AptisPart4ErrorDetectiveLivePlayer.jsx";
import {
  APTIS_WRITING_TEACHER_PART2_TASKS,
  APTIS_WRITING_TEACHER_PART3_TASKS,
  APTIS_WRITING_TEACHER_PART4_TASKS,
} from "./components/writing/data/aptisWritingTeacherTasks.js";
import AptisWritingMockRoutes from "./components/writing/mockTests/AptisWritingMockRoutes.jsx";
import ReadingMenu from './components/ReadingMenu';
import ReadingPartMenu from './reading/ReadingPartMenu.jsx';
import AptisReadingStrategyGuide from './reading/AptisReadingStrategyGuide.jsx';
import SpeakingMenu from './components/speaking/SpeakingMenu';
import SpeakingPartMenu from './components/speaking/SpeakingPartMenu.jsx';
import AptisSpeakingStrategyGuide from './components/speaking/AptisSpeakingStrategyGuide.jsx';
import SpeakingPart1 from "./components/speaking/SpeakingPart1";
import SpeakingPart2 from './components/speaking/SpeakingPart2';
import SpeakingPart2Secret from './components/speaking/SpeakingPart2Secret';
import SpeakingPart3 from './components/speaking/SpeakingPart3';
import SpeakingPart3Custom from './components/speaking/SpeakingPart3Custom';
import SpeakingPart4 from "./components/speaking/SpeakingPart4";
import SpeakingPart4Extra from "./components/speaking/SpeakingPart4Extra";
import AptisSpeakingMock from "./components/speaking/mockTests/AptisSpeakingMock.jsx";
import AptisSpeakingMockMenu from "./components/speaking/mockTests/AptisSpeakingMockMenu.jsx";
import { getAptisSpeakingMock } from "./components/speaking/mockTests/aptisSpeakingMockData.js";
import SpeakingWorkshops from "./components/speaking/workshops/SpeakingWorkshops.jsx";
import SpeakingPart2and3_PhotoGuide from "./components/speaking/SpeakingPart2and3_PhotoGuide.jsx";
import AptisPart1 from "./reading/AptisPart1";
import ReadingPart1Teacher from "./reading/ReadingPart1Teacher.jsx";
import ReadingPart1LiveHost from "./reading/ReadingPart1LiveHost.jsx";
import ReadingPart1LivePlayer from "./reading/ReadingPart1LivePlayer.jsx";
import AptisPart2Reorder from './reading/AptisPart2Reorder';
import ReadingPart2Teacher from "./reading/ReadingPart2Teacher.jsx";
import ReadingPart2LiveHost from "./reading/ReadingPart2LiveHost.jsx";
import ReadingPart2LivePlayer from "./reading/ReadingPart2LivePlayer.jsx";
import AptisPart3Matching from './reading/AptisPart3Matching';
import ReadingPart3Teacher from "./reading/ReadingPart3Teacher.jsx";
import ReadingPart3LiveHost from "./reading/ReadingPart3LiveHost.jsx";
import ReadingPart3LivePlayer from "./reading/ReadingPart3LivePlayer.jsx";
import AptisPart4 from "./reading/AptisPart4";
import ReadingPart4Teacher from "./reading/ReadingPart4Teacher.jsx";
import ReadingPart4FirstPassLesson from "./reading/ReadingPart4FirstPassLesson.jsx";
import ReadingPart4LiveHost from "./reading/ReadingPart4LiveHost.jsx";
import ReadingPart4LivePlayer from "./reading/ReadingPart4LivePlayer.jsx";
import AptisReadingMockRunner from "./reading/mockTests/AptisReadingMockRunner.jsx";
import VocabularyMenu from "./components/vocabulary/VocabularyMenu";
import ToastHost from './components/ToastHost';
import Footer from "./components/common/Footer";
import VocabularyTopics from "./components/vocabulary/VocabularyTopics";
import { getTopicSetIds } from "./components/vocabulary/data/vocabTopics";
import { resolveTextbookVocabAssignmentCompletion } from "./utils/textbookVocabAssignments.js";
import CollocationDash from "./components/vocabulary/collocations/CollocationDash";
import CollocationPrecisionTrainer from "./components/vocabulary/collocations/CollocationPrecisionTrainer";
import CollocationTeamLiveHost from "./components/vocabulary/collocations/CollocationTeamLiveHost.jsx";
import CollocationTeamLivePlayer from "./components/vocabulary/collocations/CollocationTeamLivePlayer.jsx";
import CollocationTeamLiveSetup from "./components/vocabulary/collocations/CollocationTeamLiveSetup.jsx";
import AptisVocabularyStrategyGuide from "./components/vocabulary/AptisVocabularyStrategyGuide.jsx";
import VocabLab from "./components/vocabulary/VocabLab";
import SynonymTrainer from "./components/vocabulary/SynonymTrainer";
import VocabExerciseTrainer from "./components/vocabulary/VocabExerciseTrainer.jsx";
import TopicTrainer from "./components/vocabulary/TopicTrainer";
import Seo from "./components/common/Seo.jsx";
import './App.css'
import { collection, doc, getDoc, getDocs, onSnapshot, query, setDoc, where } from "firebase/firestore";
import GrammarSetRunner from "./components/grammar/GrammarSetRunner";
import TeacherAptisGrammarLiveBuilder from "./components/teacher/TeacherAptisGrammarLiveBuilder.jsx";
import UseOfEnglishCustomQuizRunner from "./components/grammar/UseOfEnglishCustomQuizRunner.jsx";
import GrammarReviewBeta from "./components/grammar/GrammarReviewBeta.jsx";
import GerundInfinitiveActivity from "./components/grammar/GerundInfinitiveActivity.jsx";
import { GERUND_INFINITIVE_PATH } from "./utils/gerundInfinitiveActivity.js";
import GrammarReviewNudge from "./components/grammar/GrammarReviewNudge.jsx";
import AdminDashboard from "./components/admin/AdminDashboard.jsx";
import AdminActivityLog from "./components/admin/AdminActivityLog.jsx";
import AdminActivityCharts from "./components/admin/AdminActivityCharts";
import AdminActivityInsights from "./components/admin/AdminActivityInsights.jsx";
import AdminAiModelLab from "./components/admin/AdminAiModelLab.jsx";
import TeacherTools from "./components/teacher/TeacherTools"; // ← Add this
import TeacherResources from "./components/teacher/TeacherResources.jsx";
import TeacherAptisGrammarVocabularyReview from "./components/teacher/TeacherAptisGrammarVocabularyReview.jsx";
import TeacherTranscription from "./components/teacher/TeacherTranscription.jsx";
import TeacherWritingResources from "./components/teacher/TeacherWritingResources.jsx";
import MyStudents from "./components/teacher/MyStudents";
import TeacherCourseTestPrintableReport from "./components/teacher/TeacherCourseTestPrintableReport.jsx";
import TeacherStudentProfile from "./components/TeacherStudentProfile";
import CookieBanner from "./components/CookieBanner.jsx";
import PrivacyPolicy from "./components/legal/PrivacyPolicy.jsx";
import TeacherExtrasButton from "./components/common/TeacherExtrasButton.jsx";
import ProductSwitcher from "./components/common/ProductSwitcher.jsx";
import AptisDemoBadge from "./components/access/AptisDemoBadge.jsx";
import AptisAccessPage from "./components/access/AptisAccessPage.jsx";
import SupportMessageWidget from "./components/support/SupportMessageWidget.jsx";
import LiveGameJoin from "./components/live/LiveGameJoin";
import LiveGameHost from "./components/live/LiveGameHost";
import LiveGamePlayer from "./components/live/LiveGamePlayer";
import SpeakingPart3ComparingMenu from "./components/speaking/SpeakingPart3ComparingMenu.jsx";
import SpeakingPart3ComparingLanguage from "./components/speaking/SpeakingPart3ComparingLanguage.jsx";
import SpeakingPart3Similarities from "./components/speaking/SpeakingPart3Similarities.jsx";
import SpeakingPart3Comparatives from "./components/speaking/SpeakingPart3Comparatives.jsx";
import VocabMistakeReview from "./components/vocabulary/VocabMistakeReview";
import RequireTeacher from "./components/common/RequireTeacher.jsx";
import SpeakingPart3SimilaritiesExtras from "./components/teacher/SpeakingPart3SimilaritiesExtras.jsx";
import CoursePackViewer from "./components/coursepack/CoursePackViewer";
import PackKeyLanding from "./components/coursepack/PackKeyLanding";
import CoreGrammarKey from "./components/coursepack/CoreGrammarKey";
import { APTIS_DEMO_ACCESS, APTIS_DEMO_GRAMMAR_QUESTION_LIMIT } from "./demo/aptisDemoAccess.js";
import { getAptisRouteSeo } from "./seo/aptisRouteSeo.js";

const TEACHER_NOTIFICATION_LIMIT = 100;
const TEACHER_BADGE_REFRESH_MS = 10 * 60 * 1000;
const THEME_STORAGE_KEY = "aptis-theme";

function createGrammarSessionId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `grammar-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function AptisRouteSeoSync({ enabled }) {
  const location = useLocation();

  useLayoutEffect(() => {
    if (!enabled) return;
    const { title, description } = getAptisRouteSeo(location.pathname);
    const url = `${window.location.origin}${location.pathname}`;
    document.title = title;

    let descriptionMeta = document.querySelector('meta[name="description"]');
    if (!descriptionMeta) {
      descriptionMeta = document.createElement("meta");
      descriptionMeta.setAttribute("name", "description");
      document.head.appendChild(descriptionMeta);
    }
    descriptionMeta.setAttribute("content", description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", url);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute("content", url);
  }, [enabled, location.pathname]);

  return null;
}

import CoreVocabularyKey from "./components/coursepack/CoreVocabularyKey";
import ReadingPart1Key from "./components/coursepack/ReadingPart1Key";
import ReadingPart2Key from "./components/coursepack/ReadingPart2Key";
import ReadingPart3Key from "./components/coursepack/ReadingPart3Key";
import ReadingPart4Key from "./components/coursepack/ReadingPart4Key";
import SpeakingPart1Key from "./components/coursepack/SpeakingPart1Key";
import SpeakingPart2Key from "./components/coursepack/SpeakingPart2Key";
import SpeakingPart3Key from "./components/coursepack/SpeakingPart3Key";
import ListeningMenu from "./components/listening/ListeningMenu.jsx";
import ListeningPartMenu from "./components/listening/ListeningPartMenu.jsx";
import AptisListeningStrategyGuide from "./components/listening/AptisListeningStrategyGuide.jsx";
import ListeningPart1 from "./components/listening/ListeningPart1.jsx";
import ListeningPart2 from "./components/listening/ListeningPart2.jsx";
import AptisListeningPart2LiveHost from "./components/listening/AptisListeningPart2LiveHost.jsx";
import AptisListeningPart2LivePlayer from "./components/listening/AptisListeningPart2LivePlayer.jsx";
import ListeningPart3 from "./components/listening/ListeningPart3.jsx";
import AptisListeningPart3LiveHost from "./components/listening/AptisListeningPart3LiveHost.jsx";
import AptisListeningPart3LivePlayer from "./components/listening/AptisListeningPart3LivePlayer.jsx";
import AptisListeningPart3StrategyLesson from "./components/listening/AptisListeningPart3StrategyLesson.jsx";
import { AptisListeningPart3StrategyLiveHost, AptisListeningPart3StrategyLivePlayer } from "./components/listening/AptisListeningPart3StrategyLive.jsx";
import AptisListeningPart4LiveHost from "./components/listening/AptisListeningPart4LiveHost.jsx";
import AptisListeningPart4LivePlayer from "./components/listening/AptisListeningPart4LivePlayer.jsx";
import ListeningPart4 from "./components/listening/ListeningPart4.jsx";
import AptisListeningMock from "./components/listening/mockTests/AptisListeningMock.jsx";
import HubLanding from "./components/hub/HubLanding.jsx";
import HubGrammarMenu from "./components/hub/HubGrammarMenu.jsx";
import HubGrammarFlashcardsMenu from "./components/hub/HubGrammarFlashcardsMenu.jsx";
import HubFlashcardsDeckPlayer from "./components/hub/HubFlashcardsDeckPlayer.jsx";
import HubMiniGrammarTests from "./components/hub/HubMiniGrammarTests.jsx";
import HubMiniGrammarReview from "./components/hub/HubMiniGrammarReview.jsx";
import HubGrammarActivityRunner from "./components/hub/HubGrammarActivityRunner.jsx";
import HubListeningMenu from "./components/hub/HubListeningMenu.jsx";
import HubDictationTrainer from "./components/hub/HubDictationTrainer.jsx";
import HubTranslationTrainer from "./components/hub/HubTranslationTrainer.jsx";
import HubUseOfEnglishMenu from "./components/hub/HubUseOfEnglishMenu.jsx";
import HubKeywordTrainer from "./components/hub/HubKeywordTrainer.jsx";
import HubOpenClozeTrainer from "./components/hub/HubOpenClozeTrainer.jsx";
import HubWordFormationTrainer from "./components/hub/HubWordFormationTrainer.jsx";
import HubMeaningfulPrefixesLesson from "./components/hub/HubMeaningfulPrefixesLesson.jsx";
import HubVocabularyMenu from "./components/hub/HubVocabularyMenu.jsx";
import HubVocabularyA1Menu from "./components/hub/HubVocabularyA1Menu.jsx";
import HubVocabularyActivityRunner from "./components/hub/HubVocabularyActivityRunner.jsx";
import TextbookVocabLiveBuilder from "./components/hub/TextbookVocabLiveBuilder.jsx";
import TextbookVocabLiveHost from "./components/hub/TextbookVocabLiveHost.jsx";
import TextbookVocabLivePlayer from "./components/hub/TextbookVocabLivePlayer.jsx";
import HubGamesMenu from "./components/hub/HubGamesMenu.jsx";
import HubGameLeaderboards from "./components/hub/HubGameLeaderboards.jsx";
import HubDependentPrepositionGame from "./components/hub/HubDependentPrepositionGame.jsx";
import HubSpanglishFixIt from "./components/hub/HubSpanglishFixIt.jsx";
import HubSpanglishLiveHost from "./components/hub/HubSpanglishLiveHost.jsx";
import HubSpanglishLiveJoin from "./components/hub/HubSpanglishLiveJoin.jsx";
import HubSpanglishLivePlayer from "./components/hub/HubSpanglishLivePlayer.jsx";
import HubNegatrisGame from "./components/hub/HubNegatrisGame.jsx";
import HubSyntaxSentinelGame from "./components/hub/HubSyntaxSentinelGame.jsx";
import HubYourClass from "./components/hub/HubYourClass.jsx";
import HubCourseTestRunner from "./components/hub/HubCourseTestRunner.jsx";
import HubAptisGrammarVocabularyMock from "./components/hub/HubAptisGrammarVocabularyMock.jsx";
import OteDashboard from "./products/ote/OteDashboard.jsx";
import OteSkillMenu from "./products/ote/OteSkillMenu.jsx";
import OteListeningMenu, { OteListeningPartShell } from "./products/ote/OteListeningMenu.jsx";
import OteAdvancedListeningPart1Guide from "./products/ote/OteAdvancedListeningPart1Guide.jsx";
import OteAdvancedListeningPart1Practice from "./products/ote/OteAdvancedListeningPart1Practice.jsx";
import OteAdvancedListeningPart2Guide from "./products/ote/OteAdvancedListeningPart2Guide.jsx";
import OteAdvancedListeningPart2Practice from "./products/ote/OteAdvancedListeningPart2Practice.jsx";
import OteListeningPart2StrategyLesson from "./products/ote/OteListeningPart2StrategyLesson.jsx";
import { OteListeningPart2StrategyLiveHost, OteListeningPart2StrategyLivePlayer } from "./products/ote/OteListeningPart2StrategyLive.jsx";
import OteAdvancedListeningPart3Guide from "./products/ote/OteAdvancedListeningPart3Guide.jsx";
import OteAdvancedListeningPart3Practice from "./products/ote/OteAdvancedListeningPart3Practice.jsx";
import OteGeneralListeningPart1Guide from "./products/ote/OteGeneralListeningPart1Guide.jsx";
import OteGeneralListeningPart1Practice from "./products/ote/OteGeneralListeningPart1Practice.jsx";
import OteGeneralListeningPart2Guide from "./products/ote/OteGeneralListeningPart2Guide.jsx";
import OteGeneralListeningPart2Practice from "./products/ote/OteGeneralListeningPart2Practice.jsx";
import OteGeneralListeningPart3Guide from "./products/ote/OteGeneralListeningPart3Guide.jsx";
import OteGeneralListeningPart3Practice from "./products/ote/OteGeneralListeningPart3Practice.jsx";
import OteGeneralListeningPart4Guide from "./products/ote/OteGeneralListeningPart4Guide.jsx";
import OteGeneralListeningPart4Practice from "./products/ote/OteGeneralListeningPart4Practice.jsx";
import OteSpeakingPart1Guide from "./products/ote/OteSpeakingPart1Guide.jsx";
import OteSpeakingPart1AdvancedGuide from "./products/ote/OteSpeakingPart1AdvancedGuide.jsx";
import OteSpeakingPart1Menu from "./products/ote/OteSpeakingPart1Menu.jsx";
import OteSpeakingPart1Practice from "./products/ote/OteSpeakingPart1Practice.jsx";
import OteSpeakingPart2Menu from "./products/ote/OteSpeakingPart2Menu.jsx";
import OteSpeakingPart2AdvancedGuide from "./products/ote/OteSpeakingPart2AdvancedGuide.jsx";
import OteSpeakingPart2Voicemails from "./products/ote/OteSpeakingPart2Voicemails.jsx";
import OteSpeakingPart2GuidedMessage1 from "./products/ote/OteSpeakingPart2GuidedMessage1.jsx";
import OteSpeakingPart2GuidedMessage2 from "./products/ote/OteSpeakingPart2GuidedMessage2.jsx";
import OteSpeakingPart2AdvancedGuidedTask from "./products/ote/OteSpeakingPart2AdvancedGuidedTask.jsx";
import OteSpeakingPart2CheatSheet from "./products/ote/OteSpeakingPart2CheatSheet.jsx";
import OteSpeakingPart2Practice from "./products/ote/OteSpeakingPart2Practice.jsx";
import OteSpeakingPart34Menu from "./products/ote/OteSpeakingPart34Menu.jsx";
import OteSpeakingPart34Guide from "./products/ote/OteSpeakingPart34Guide.jsx";
import OteSpeakingPart3GuidedTask from "./products/ote/OteSpeakingPart3GuidedTask.jsx";
import OteSpeakingPart34FollowUpGuidedTask from "./products/ote/OteSpeakingPart34FollowUpGuidedTask.jsx";
import OteSpeakingPart3AdvancedGuide from "./products/ote/OteSpeakingPart3AdvancedGuide.jsx";
import OteSpeakingPart3LanguageReference from "./products/ote/OteSpeakingPart3LanguageReference.jsx";
import OteSpeakingPart3SummaryPractice from "./products/ote/OteSpeakingPart3SummaryPractice.jsx";
import OteSpeakingPart45DebateMenu from "./products/ote/OteSpeakingPart45DebateMenu.jsx";
import OteSpeakingPart45DebateGuide from "./products/ote/OteSpeakingPart45DebateGuide.jsx";
import OteSpeakingPart45DebateGuidedTask from "./products/ote/OteSpeakingPart45DebateGuidedTask.jsx";
import OteSpeakingPart45FollowUpGuidedTask from "./products/ote/OteSpeakingPart45FollowUpGuidedTask.jsx";
import OteSpeakingPart45DebatePractice from "./products/ote/OteSpeakingPart45DebatePractice.jsx";
import OteSpeakingPart34Practice from "./products/ote/OteSpeakingPart34Practice.jsx";
import OteSpeakingMockRunner from "./products/ote/OteSpeakingMockRunner.jsx";
import OteSpeakingResults from "./products/ote/OteSpeakingResults.jsx";
import OteWritingMockMenu from "./products/ote/OteWritingMockMenu.jsx";
import OteWritingMockRunner from "./products/ote/OteWritingMockRunner.jsx";
import OteWritingTrainingMenu from "./products/ote/OteWritingTrainingMenu.jsx";
import OteWritingPracticeMenu from "./products/ote/OteWritingPracticeMenu.jsx";
import OteWritingPracticeRunner from "./products/ote/OteWritingPracticeRunner.jsx";
import OteWritingAdvancedSummaryTeacherBank from "./products/ote/OteWritingAdvancedSummaryTeacherBank.jsx";
import OteWritingAdvancedEssayTeacherBank from "./products/ote/OteWritingAdvancedEssayTeacherBank.jsx";
import OteAdvancedReadingPart1Practice from "./products/ote/OteAdvancedReadingPart1Practice.jsx";
import OteAdvancedReadingPart2Practice from "./products/ote/OteAdvancedReadingPart2Practice.jsx";
import OteAdvancedReadingPart2TeacherBank from "./products/ote/OteAdvancedReadingPart2TeacherBank.jsx";
import OteAdvancedReadingPart2LiveHost from "./products/ote/OteAdvancedReadingPart2LiveHost.jsx";
import OteAdvancedReadingPart2LivePlayer from "./products/ote/OteAdvancedReadingPart2LivePlayer.jsx";
import OteAdvancedReadingPart2ParagraphLiveHost from "./products/ote/OteAdvancedReadingPart2ParagraphLiveHost.jsx";
import OteAdvancedReadingPart2ParagraphLivePlayer from "./products/ote/OteAdvancedReadingPart2ParagraphLivePlayer.jsx";
import OteAdvancedReadingCompareCandidates from "./products/ote/OteAdvancedReadingCompareCandidates.jsx";
import OteAdvancedReadingPart3Practice from "./products/ote/OteAdvancedReadingPart3Practice.jsx";
import OteAdvancedReadingPart1Guide from "./products/ote/OteAdvancedReadingPart1Guide.jsx";
import OteAdvancedReadingPart1TargetTrainer from "./products/ote/OteAdvancedReadingPart1TargetTrainer.jsx";
import OteGeneralReadingPart1TargetTrainer from "./products/ote/OteGeneralReadingPart1TargetTrainer.jsx";
import OteAdvancedReadingDistractorForensics from "./products/ote/OteAdvancedReadingDistractorForensics.jsx";
import OteGeneralReadingDistractorDetective from "./products/ote/OteGeneralReadingDistractorDetective.jsx";
import OteGeneralReadingComparePeople from "./products/ote/OteGeneralReadingComparePeople.jsx";
import OteAdvancedReadingPart2Guide from "./products/ote/OteAdvancedReadingPart2Guide.jsx";
import OteAdvancedReadingDecodeBeforeSearch from "./products/ote/OteAdvancedReadingDecodeBeforeSearch.jsx";
import OteAdvancedReadingPart3Guide from "./products/ote/OteAdvancedReadingPart3Guide.jsx";
import OteAdvancedReadingPart4Guide from "./products/ote/OteAdvancedReadingPart4Guide.jsx";
import OteAdvancedReadingInsideParagraph from "./products/ote/OteAdvancedReadingInsideParagraph.jsx";
import OteAdvancedReadingOptionJuryLaunch from "./products/ote/OteAdvancedReadingOptionJuryLaunch.jsx";
import OteOptionJuryHost from "./products/ote/OteOptionJuryHost.jsx";
import OteOptionJuryPlayer from "./products/ote/OteOptionJuryPlayer.jsx";
import OteReadingPart4EvidenceLiveHost from "./products/ote/OteReadingPart4EvidenceLiveHost.jsx";
import OteReadingPart4EvidenceLivePlayer from "./products/ote/OteReadingPart4EvidenceLivePlayer.jsx";
import OteListeningLiveHost from "./products/ote/OteListeningLiveHost.jsx";
import OteListeningLivePlayer from "./products/ote/OteListeningLivePlayer.jsx";
import OteAdvancedReadingCohesionChallenge from "./products/ote/OteAdvancedReadingCohesionChallenge.jsx";
import OteCohesionChallengeLiveHost from "./products/ote/OteCohesionChallengeLiveHost.jsx";
import OteCohesionChallengeLivePlayer from "./products/ote/OteCohesionChallengeLivePlayer.jsx";
import OteAdvancedReadingFreeThingsLessonLaunch from "./products/ote/OteAdvancedReadingFreeThingsLessonLaunch.jsx";
import OteFreeThingsLessonLiveHost from "./products/ote/OteFreeThingsLessonLiveHost.jsx";
import OteFreeThingsLessonLivePlayer from "./products/ote/OteFreeThingsLessonLivePlayer.jsx";
import OteAdvancedReadingCohesionDetective from "./products/ote/OteAdvancedReadingCohesionDetective.jsx";
import OteAdvancedReadingDistractorLaboratory from "./products/ote/OteAdvancedReadingDistractorLaboratory.jsx";
import OteGeneralReadingCohesionDetective from "./products/ote/OteGeneralReadingCohesionDetective.jsx";
import OteGeneralReadingDistractorLaboratory from "./products/ote/OteGeneralReadingDistractorLaboratory.jsx";
import OteReadingPart1Guide from "./products/ote/OteReadingPart1Guide.jsx";
import OteReadingPart2PeopleAndChoicesGuide from "./products/ote/OteReadingPart2PeopleAndChoicesGuide.jsx";
import OteReadingPart2ThreeProfilesGuide from "./products/ote/OteReadingPart2ThreeProfilesGuide.jsx";
import OteReadingPart3Guide from "./products/ote/OteReadingPart3Guide.jsx";
import OteReadingPart4Guide from "./products/ote/OteReadingPart4Guide.jsx";
import OteGeneralReadingPart3Practice from "./products/ote/OteGeneralReadingPart3Practice.jsx";
import OteAdvancedReadingPart4Practice from "./products/ote/OteAdvancedReadingPart4Practice.jsx";
import OteGeneralReadingPart4Practice from "./products/ote/OteGeneralReadingPart4Practice.jsx";
import OteAdvancedReadingMockRunner from "./products/ote/OteAdvancedReadingMockRunner.jsx";
import OteGeneralReadingPart1Practice from "./products/ote/OteGeneralReadingPart1Practice.jsx";
import OteGeneralReadingPart2Practice from "./products/ote/OteGeneralReadingPart2Practice.jsx";
import OteWritingEmailGuide from "./products/ote/OteWritingEmailGuide.jsx";
import OteWritingEssayGuide from "./products/ote/OteWritingEssayGuide.jsx";
import OteWritingAdvancedEssayGuide from "./products/ote/OteWritingAdvancedEssayGuide.jsx";
import OteWritingAdvancedEssayIntroConclusion from "./products/ote/OteWritingAdvancedEssayIntroConclusion.jsx";
import OteWritingAdvancedEssayAcademicStyle from "./products/ote/OteWritingAdvancedEssayAcademicStyle.jsx";
import OteWritingAdvancedEssayPlanning from "./products/ote/OteWritingAdvancedEssayPlanning.jsx";
import OteWritingAdvancedEssayLanguageToolkit from "./products/ote/OteWritingAdvancedEssayLanguageToolkit.jsx";
import OteWritingAdvancedSummaryGuide from "./products/ote/OteWritingAdvancedSummaryGuide.jsx";
import OteWritingAdvancedSummaryMainIdeas from "./products/ote/OteWritingAdvancedSummaryMainIdeas.jsx";
import OteWritingAdvancedSummaryParaphrasing from "./products/ote/OteWritingAdvancedSummaryParaphrasing.jsx";
import OteWritingEssayIntroConclusion from "./products/ote/OteWritingEssayIntroConclusion.jsx";
import OteWritingEssayPlanning from "./products/ote/OteWritingEssayPlanning.jsx";
import OteWritingEssayBodyParagraphs from "./products/ote/OteWritingEssayBodyParagraphs.jsx";
import OteWritingArticleReviewGuide from "./products/ote/OteWritingArticleReviewGuide.jsx";
import OteWritingArticleStructure from "./products/ote/OteWritingArticleStructure.jsx";
import OteWritingReviewStructure from "./products/ote/OteWritingReviewStructure.jsx";
import OteWritingReviewVocabulary from "./products/ote/OteWritingReviewVocabulary.jsx";
import OteWritingRegisterBasics from "./products/ote/OteWritingRegisterBasics.jsx";
import OteWritingRegisterGapTrainer from "./products/ote/OteWritingRegisterGapTrainer.jsx";
import OteLevelTestChooser from "./products/ote/OteLevelTestChooser.jsx";
import OteLevelTest from "./products/ote/OteLevelTest.jsx";
import OteLevelTestV2 from "./products/ote/OteLevelTestV2.jsx";
import OteAdvancedLevelTest from "./products/ote/OteAdvancedLevelTest.jsx";
import OteCourseLanding from "./products/ote/OteCourseLanding.jsx";
import OteReadingMenu, { getOteReadingLessonActivity, OteReadingPartShell } from "./products/ote/OteReadingMenu.jsx";
import { APTIS_SITE_ID, canAccessAptisTrainer, canAccessOte, canAccessSeifHub, getSiteHomePath, getSitePath, getSiteVariant } from "./siteConfig.js";

function BellIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 18H5.8c-.9 0-1.3-1.1-.6-1.7l.8-.7c.7-.6 1.1-1.5 1.1-2.4v-2.1a4.9 4.9 0 1 1 9.8 0v2.1c0 .9.4 1.8 1.1 2.4l.8.7c.7.6.3 1.7-.6 1.7H15" />
      <path d="M10 20a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}

function RequireSignedIn({ user, onSignIn, children }) {
  if (user) return <>{children}</>;

  return (
    <div className="game-wrapper">
      <div className="panel" style={{ marginTop: "1rem" }}>
        <h2 className="title">Registered users only</h2>
        <p className="intro">
          Please sign in or create an account to use this extra classroom resource.
        </p>
        <button className="topbar-btn" type="button" onClick={onSignIn}>
          Sign in / Sign up
        </button>
      </div>
    </div>
  );
}

function AptisFullAccessOnly({
  user,
  aptisAccess,
  onSignIn,
  onRequestAccess,
  title = "Full access required",
  description = "This activity is included with full Aptis Trainer access. Demo access stays open for the selected sample activities.",
  children,
}) {
  if (!aptisAccess?.isDemoMode) return <>{children}</>;

  return (
    <div className="game-wrapper">
      <div className="panel" style={{ marginTop: "1rem" }}>
        <h2 className="title">{title}</h2>
        <p className="intro">{description}</p>
        {!user && onSignIn ? (
          <button className="topbar-btn" type="button" onClick={onSignIn}>
            Sign in / Sign up
          </button>
        ) : user && onRequestAccess ? (
          <button className="topbar-btn" type="button" onClick={onRequestAccess}>
            View access options
          </button>
        ) : null}
      </div>
    </div>
  );
}

function AptisSpeakingMockWithAccess({ user, aptisAccess, onSignIn, onRequestAccess }) {
  const { mockId } = useParams();
  const mock = getAptisSpeakingMock(mockId);
  const test = <AptisSpeakingMock user={user} onRequireSignIn={onSignIn} />;

  if (!mock || mock.number === 1) return test;

  return (
    <AptisFullAccessOnly
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={onSignIn}
      onRequestAccess={onRequestAccess}
      title="Aptis speaking mock access required"
      description="Mock 1 is open to everyone. Active Aptis Trainer access is required for Mocks 2 and 3."
    >
      {test}
    </AptisFullAccessOnly>
  );
}

function timestampToMs(value) {
  if (!value) return 0;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (value.seconds) return value.seconds * 1000;
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

function isPageVisible() {
  return typeof document === "undefined" || document.visibilityState === "visible";
}

function buildLatestMap(items, keyName) {
  return (items || []).reduce((acc, item) => {
    const key = item?.[keyName];
    if (!key) return acc;
    const nextTime = timestampToMs(item.createdAt || item.updatedAt || item.submittedAt || item.startedAt);
    if (!acc[key] || nextTime > acc[key]) acc[key] = nextTime;
    return acc;
  }, {});
}

function buildLatestWritingTaskMap(items = []) {
  return (items || []).reduce((acc, item) => {
    const key = item?.taskId;
    if (!key) return acc;
    const nextTime = timestampToMs(item.createdAt || item.updatedAt || item.submittedAt || item.startedAt);
    if (!acc[key] || nextTime > acc[key]) acc[key] = nextTime;
    return acc;
  }, {});
}

function getSpeakingPartKey(type) {
  if (type === "speaking-part-2") return "part2";
  if (type === "speaking-part-3") return "part3";
  if (type === "speaking-part-4") return "part4";
  return "";
}

function getWritingBucket(type) {
  if (type === "writing-part-1") return "p1";
  if (type === "writing-part-2") return "p2";
  if (type === "writing-part-3") return "p3";
  if (type === "writing-part-4") return "p4";
  return "";
}

function getReadingPartKey(type) {
  if (type === "reading-part-2") return "part2";
  if (type === "reading-part-3") return "part3";
  if (type === "reading-part-4") return "part4";
  return "";
}

function HubTranslationRoute({ user, hasAccess, onSignIn }) {
  if (!hasAccess) {
    return <HubLanding user={user} hasAccess={hasAccess} onSignIn={onSignIn} />;
  }

  return <HubTranslationTrainer />;
}








export default function App() {
  // — AUTH STATE —
const [user,     setUser]     = useState(null)
const readingLessonLoggedKeyRef = useRef("");
const [showAuth, setShowAuth] = useState(false)
const [theme, setTheme] = useState(() => {
  if (typeof window === "undefined") return "dark";
  return window.localStorage.getItem(THEME_STORAGE_KEY) === "light" ? "light" : "dark";
});
const [view, setView] = useState('menu'); // 'menu' | 'grammar' | 'readingMenu' | 'reading' | 'readingGuide' | 'mistakes' | 'favourites' | 'speakingMenu' | 'speakingPart2' |
const navigate = useNavigate();  // 👈 add this
const location = useLocation();
const isCoursePack = location.pathname.startsWith("/course-pack");
const isAdminRoute = location.pathname.startsWith("/admin");
const isFlashcardsPlayerRoute = /^\/grammar\/flashcards\/[^/]+$/.test(location.pathname);
const isAptisGrammarVocabularyMockRoute = location.pathname === "/grammar/aptis-mock";
const isAptisReadingMockRoute = location.pathname === "/reading/mock-tests";
const isHubCourseTestRunnerRoute = /^\/your-class\/tests\/[^/]+$/.test(location.pathname);
const currentSite = getSiteVariant();
const isSeifHubSite = currentSite.id === "seifhub";
const isOteSite = currentSite.id === "ote";
const isAptisListeningMockRoute = !isOteSite && !isSeifHubSite && location.pathname === "/listening/mock-tests";
const isAptisWritingMockRoute = !isOteSite && location.pathname.startsWith("/writing/mock-tests/");
const isAptisSpeakingMockRoute = !isOteSite && location.pathname.startsWith("/speaking/mock-tests");
const isSpeakingWorkshopRoute = location.pathname.startsWith("/speaking-workshops");
const requiresMemberAccess = !!currentSite.requiresMemberAccess;
const isOteExamRoute =
  /^\/ote\/mock-tests\/[^/]+/.test(location.pathname) ||
  /^\/ote\/reading\/mock-tests\/[^/]+/.test(location.pathname) ||
  /^\/ote\/writing\/mock-tests(?:\/[^/]+)?$/.test(location.pathname) ||
  (isOteSite && /^\/mock-tests\/[^/]+/.test(location.pathname)) ||
  (isOteSite && /^\/reading\/mock-tests\/[^/]+/.test(location.pathname)) ||
  (isOteSite && /^\/writing\/mock-tests(?:\/[^/]+)?$/.test(location.pathname));
const isOteWritingPracticeTaskRoute =
  /^\/ote\/writing\/training\/[^/]+\/practice\/[^/]+$/.test(location.pathname) ||
  (isOteSite && /^\/writing\/training\/[^/]+\/practice\/[^/]+$/.test(location.pathname));
const isOteReadingPracticeTaskRoute =
  /^\/ote\/reading\/advanced\/part-1-short-texts\/practice\/[^/]+$/.test(location.pathname) ||
  /^\/ote\/reading\/advanced\/part-2-matching\/practice\/[^/]+$/.test(location.pathname) ||
  /^\/ote\/reading\/advanced\/part-3-gapped-text\/practice\/[^/]+$/.test(location.pathname) ||
  /^\/ote\/reading\/general\/part-3-gapped-text\/practice\/[^/]+$/.test(location.pathname) ||
  /^\/ote\/reading\/advanced\/part-4-long-text\/practice\/[^/]+$/.test(location.pathname) ||
  /^\/ote\/reading\/general\/part-4-long-text\/practice\/[^/]+$/.test(location.pathname) ||
  /^\/ote\/reading\/general\/part-1-short-texts\/practice\/[^/]+$/.test(location.pathname) ||
  /^\/ote\/reading\/general\/part-2-matching\/practice\/[^/]+$/.test(location.pathname) ||
  (isOteSite && (
    /^\/reading\/(advanced|general)\/part-1-short-texts\/practice\/[^/]+$/.test(location.pathname) ||
    /^\/reading\/(advanced|general)\/part-2-matching\/practice\/[^/]+$/.test(location.pathname)
    || /^\/reading\/(advanced|general)\/part-3-gapped-text\/practice\/[^/]+$/.test(location.pathname)
    || /^\/reading\/(advanced|general)\/part-4-long-text\/practice\/[^/]+$/.test(location.pathname)
  ));
const isOteRoute =
  location.pathname.startsWith("/ote") ||
  (isOteSite &&
    (location.pathname === "/" ||
      location.pathname.startsWith("/level-test") ||
      location.pathname.startsWith("/advanced-level-test") ||
      location.pathname.startsWith("/courses") ||
      location.pathname.startsWith("/speaking") ||
      location.pathname.startsWith("/reading") ||
      location.pathname.startsWith("/listening") ||
      location.pathname.startsWith("/writing") ||
      location.pathname.startsWith("/mock-tests") ||
      location.pathname.startsWith("/results")));
const siteHomePath = getSiteHomePath();
const siteProfilePath = getSitePath("/profile");
const isExamRoute = isOteExamRoute || isAptisGrammarVocabularyMockRoute || isAptisReadingMockRoute || isAptisListeningMockRoute || isAptisWritingMockRoute || isAptisSpeakingMockRoute;
const isAptisGrammarLiveRoute = location.pathname === "/teacher-resources/aptis-grammar" || location.pathname.startsWith("/live/aptis-grammar/");
const isReadingPart4ClassroomRoute = location.pathname === "/teacher-resources/reading-part4-saving-smells";
const isWideLayout = isCoursePack || isAdminRoute || isFlashcardsPlayerRoute || isOteExamRoute || isOteWritingPracticeTaskRoute || isOteReadingPracticeTaskRoute || isAptisGrammarVocabularyMockRoute || isAptisReadingMockRoute || isAptisListeningMockRoute || isAptisWritingMockRoute || isAptisSpeakingMockRoute || isSpeakingWorkshopRoute || isAptisGrammarLiveRoute || isReadingPart4ClassroomRoute;
const [teacherUnreadCount, setTeacherUnreadCount] = useState(0);
const [teacherReadSubmissionKeys, setTeacherReadSubmissionKeys] = useState({});
const [studentAssignmentCount, setStudentAssignmentCount] = useState(0);
const [savingOteVersion, setSavingOteVersion] = useState(false);

useEffect(() => {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}, [theme]);

useEffect(() => {
  if (!isOteRoute) return;

  window.requestAnimationFrame(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  });
}, [isOteRoute, location.pathname, location.search]);

useEffect(() => {
  const params = new URLSearchParams(location.search);
  const open = params.get("open");
  const openRoutes = {
    "reading-part-2-teacher": "/reading/part2-teacher",
    "speaking-part-2-secret": "/speaking/part2-secret",
    "speaking-part-3-custom": "/speaking/part3-custom",
    "speaking-part-4-extra": "/speaking/part4-extra",
  };
  const targetPath = openRoutes[open] ? getSitePath(openRoutes[open]) : "";
  if (!targetPath) return;
  if (location.pathname === openRoutes[open]) return;

  navigate(targetPath, { replace: true });
}, [location.pathname, location.search, navigate]);

useEffect(() => {
  const hash = window.location.hash || "";
  const hashRoutes = {
    "#/reading/part2-teacher": "/reading/part2-teacher",
    "#/speaking/part2-secret": "/speaking/part2-secret",
    "#/speaking/part3-custom": "/speaking/part3-custom",
    "#/speaking/part4-extra": "/speaking/part4-extra",
  };
  const targetPath = hashRoutes[hash];
  if (!targetPath) return;
  if (location.pathname === targetPath) return;

  navigate(targetPath, { replace: true });
}, [location.pathname, navigate]);

function updateTeacherReadSubmissionKeys(nextReadMap) {
  setTeacherReadSubmissionKeys(nextReadMap || {});
}

function adjustTeacherUnreadCount(delta) {
  setTeacherUnreadCount((prev) => Math.max(0, prev + delta));
}

function syncTeacherUnreadCount(nextCount) {
  setTeacherUnreadCount(Math.max(0, Number(nextCount || 0)));
}

function syncProfilePhoto(url) {
  setUser((prev) => (prev ? { ...prev, photoURL: url || "" } : prev));
}

useEffect(() => {
  const unsub = onAuthStateChanged(auth, async (u) => {
    if (!u) {
      setUser(null);
      setShowAuth(false);
      setView("menu");
      return;
    }

    // ✅ make sure /users/{uid} exists and has email/role
    await ensureUserProfile(u);

    try {
      const snap = await getDoc(doc(db, "users", u.uid));
      const data = snap.exists() ? snap.data() : {};
      setUser({
        ...u,
        role: data.role || "student",
        name: data.name || u.displayName || "",
        displayName: data.displayName || data.name || u.displayName || "",
        username: data.username || "",
        teacherId: data.teacherId || null,
        courseAccess: data.courseAccess || {},
        siteAccess: data.siteAccess || {},
        oteVersion: data.oteVersion || "general",
        photoURL: data.photoURL || u.photoURL || "",
      });
    } catch (err) {
      console.error("Failed to read user role:", err);
      setUser({
        ...u,
        role: "student",
        name: u.displayName || "",
        username: "",
        teacherId: null,
        courseAccess: {},
        siteAccess: {},
        oteVersion: "general",
        photoURL: u.photoURL || "",
      });
    }
  });

  return unsub;
}, []);

useEffect(() => {
  if (!user || (user.role !== "teacher" && user.role !== "admin")) {
    setTeacherReadSubmissionKeys({});
    return undefined;
  }

  return onSnapshot(
    doc(db, "users", user.uid, "teacherDashboards", "myStudents"),
    (snap) => {
      setTeacherReadSubmissionKeys(snap.exists() ? snap.data()?.readSubmissionKeys || {} : {});
    },
    (error) => {
      console.error("[App] Could not watch teacher dashboard", error);
    }
  );
}, [user]);

useEffect(() => {
  let alive = true;
  let loading = false;

  async function loadTeacherUnreadCount() {
    if (!user || (user.role !== "teacher" && user.role !== "admin")) {
      if (alive) setTeacherUnreadCount(0);
      return;
    }

    if (loading) return;
    loading = true;

    try {
      const studentSnap = await getDocs(query(collection(db, "users"), where("teacherId", "==", user.uid)));

      if (!alive) return;

      const readSubmissionKeys = teacherReadSubmissionKeys || {};
      const studentIds = studentSnap.docs.map((entry) => entry.id);

      const [grammarSnap, courseAttemptSnap] = await Promise.all([
        getDocs(query(collection(db, "grammarSetAttempts"), where("ownerUid", "==", user.uid))),
        getDocs(query(collection(db, "courseTestAttempts"), where("teacherUid", "==", user.uid))),
      ]);

      const notificationIds = (
        await Promise.all(
          studentIds.map(async (studentId) => {
            const [part1, part2, part3, part4, miniTests, dictationSessions, vocabSets, readingProgress, oteTrainingProgress] =
              await Promise.all([
                fetchWritingP1Sessions(3, studentId),
                fetchWritingP2Submissions(3, studentId),
                fetchWritingP3Submissions(3, studentId),
                fetchWritingP4Submissions(3, studentId),
                fetchHubGrammarSubmissions(3, studentId),
                fetchHubDictationSessions(3, studentId),
                fetchRecentVocabProgress(3, studentId),
                fetchReadingProgressMap(studentId),
                fetchRecentOteTrainingProgress(5, studentId),
              ]);

            return [
              ...part1.map((entry) => ({ id: `${studentId}:P1:${entry.id}`, createdAt: entry.createdAt })),
              ...part2.map((entry) => ({ id: `${studentId}:P2:${entry.id}`, createdAt: entry.createdAt })),
              ...part3.map((entry) => ({ id: `${studentId}:P3:${entry.id}`, createdAt: entry.createdAt })),
              ...part4.map((entry) => ({ id: `${studentId}:P4:${entry.id}`, createdAt: entry.createdAt })),
              ...miniTests.map((entry) => ({ id: `mini-test:${studentId}:${entry.id}`, createdAt: entry.createdAt })),
              ...dictationSessions.map((entry) => ({ id: `dictation:${studentId}:${entry.id}`, createdAt: entry.createdAt })),
              ...vocabSets.map((entry) => ({ id: `vocab-topic:${studentId}:${entry.id}`, createdAt: entry.updatedAt })),
              ...Object.values(readingProgress || {})
                .sort((a, b) => timestampToMs(b.updatedAt) - timestampToMs(a.updatedAt))
                .slice(0, 5)
                .map((entry) => ({
                  id: `reading:${studentId}:${entry.part}:${entry.taskId}`,
                  createdAt: entry.updatedAt,
                })),
              ...(oteTrainingProgress || []).map((entry) => ({
                id: `ote-training:${studentId}:${entry.progressId}:${timestampToMs(entry.updatedAt)}`,
                createdAt: entry.updatedAt,
              })),
            ];
          })
        )
      ).flat();

      const grammarNotifications = grammarSnap.docs
        .map((entry) => {
          const data = entry.data() || {};
          if (!data.studentUid) return null;
          return {
            id: `grammar-set:${entry.id}`,
            createdAt: data.updatedAt || data.submittedAt || null,
          };
        })
        .filter(Boolean);

      const courseTestNotifications = courseAttemptSnap.docs
        .map((entry) => {
          const data = entry.data() || {};
          if (!data.studentUid) return null;
          if (!data.completed && !data.submittedAt) return null;
          return {
            id: `course-test:${entry.id}`,
            createdAt: data.submittedAt || data.updatedAt || data.startedAt || null,
          };
        })
        .filter(Boolean);

      const latestNotifications = [...notificationIds, ...grammarNotifications, ...courseTestNotifications]
        .sort((a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt))
        .slice(0, TEACHER_NOTIFICATION_LIMIT);

      if (alive) {
        setTeacherUnreadCount(latestNotifications.filter((entry) => !readSubmissionKeys[entry.id]).length);
      }
    } catch (error) {
      console.error("[App] Could not refresh teacher unread count", error);
      if (alive) setTeacherUnreadCount(0);
    } finally {
      loading = false;
    }
  }

  loadTeacherUnreadCount();

  const handleFocus = () => {
    loadTeacherUnreadCount();
  };

  window.addEventListener("focus", handleFocus);
  const intervalId = window.setInterval(() => {
    if (!isPageVisible()) return;
    loadTeacherUnreadCount();
  }, TEACHER_BADGE_REFRESH_MS);

  return () => {
    alive = false;
    window.removeEventListener("focus", handleFocus);
    window.clearInterval(intervalId);
  };
}, [teacherReadSubmissionKeys, user]);

useEffect(() => {
  let alive = true;

  async function loadStudentAssignmentCount() {
    if (!user || user.role === "teacher" || user.role === "admin") {
      if (alive) setStudentAssignmentCount(0);
      return;
    }

    try {
      const [assignments, vocabProgress, textbookVocabProgress, speakingProgress, readingProgress, oteTrainingProgress, dictationSessions, translationSessions, miniTests, grammarAttempts, p1, p2, p3, p4] = await Promise.all([
        listAssignedActivitiesForStudent(user.uid),
        fetchVocabProgressMap(user.uid),
        fetchHubVocabProgress(user.uid),
        fetchSpeakingProgressMap(user.uid),
        fetchReadingProgressMap(user.uid),
        fetchOteTrainingProgressMap(user.uid),
        fetchHubDictationSessions(200, user.uid),
        fetchHubTranslationSessions(200, user.uid),
        fetchHubGrammarSubmissions(200, user.uid),
        listGrammarSetAttemptsForStudent(user.uid),
        fetchWritingP1Sessions(100, user.uid),
        fetchWritingP2Submissions(100, user.uid),
        fetchWritingP3Submissions(100, user.uid),
        fetchWritingP4Submissions(100, user.uid),
      ]);

      if (!alive) return;

      const completionSources = {
        vocabulary: vocabProgress || {},
        textbookVocabulary: textbookVocabProgress || {},
        speaking: speakingProgress || {},
        reading: readingProgress || {},
        oteTraining: oteTrainingProgress || {},
        dictation: buildLatestMap(dictationSessions || [], "assignmentId"),
        translation: buildLatestMap(translationSessions || [], "assignmentId"),
        miniTests: buildLatestMap(miniTests || [], "activityId"),
        grammarSets: (grammarAttempts || []).reduce((acc, attempt) => {
          if (!attempt?.setId) return acc;
          if (!attempt.completed && !attempt.submittedAt) return acc;
          const nextTime = timestampToMs(attempt.submittedAt || attempt.updatedAt || attempt.startedAt);
          if (!acc[attempt.setId] || nextTime > acc[attempt.setId]) acc[attempt.setId] = nextTime;
          return acc;
        }, {}),
        writing: {
          p1: Math.max(0, ...(p1 || []).map((entry) => timestampToMs(entry.createdAt))),
          p2: Math.max(0, ...(p2 || []).map((entry) => timestampToMs(entry.createdAt))),
          p3: Math.max(0, ...(p3 || []).map((entry) => timestampToMs(entry.createdAt))),
          p4: Math.max(0, ...(p4 || []).map((entry) => timestampToMs(entry.createdAt))),
          p2ByTask: buildLatestWritingTaskMap(p2 || []),
          p3ByTask: buildLatestWritingTaskMap(p3 || []),
          p4ByTask: buildLatestWritingTaskMap(p4 || []),
        },
      };

      const pendingCount = (assignments || []).filter((assignment) => {
        const assignedAt = timestampToMs(assignment.createdAt);
        if (assignment.activityType === "mini-test") {
          return (completionSources.miniTests?.[assignment.activityId] || 0) < assignedAt;
        }
        if (assignment.activityType === "grammar-set" || assignment.activityType === "use-of-english") {
          return (completionSources.grammarSets?.[assignment.activityId] || 0) < assignedAt;
        }
        if (assignment.activityType === "writing") {
          const bucket = getWritingBucket(assignment.activityId);
          const taskMap = completionSources.writing?.[`${bucket}ByTask`] || {};
          const completedAt = assignment?.taskId
            ? taskMap?.[assignment.taskId] || 0
            : completionSources.writing?.[bucket] || 0;
          return completedAt < assignedAt;
        }
        if (assignment.activityType === "speaking") {
          const partKey = getSpeakingPartKey(assignment.activityId);
          if (!partKey) return true;

          if (assignment?.taskId) {
            return timestampToMs(completionSources.speaking?.[`${partKey}:${assignment.taskId}`]) < assignedAt;
          }

          const completionTimes = Object.entries(completionSources.speaking || {})
            .filter(([key]) => key.startsWith(`${partKey}:`))
            .map(([, value]) => timestampToMs(value));
          const completedAt = completionTimes.length ? Math.max(...completionTimes) : 0;
          return completedAt < assignedAt;
        }
        if (assignment.activityType === "reading") {
          const partKey = getReadingPartKey(assignment.activityId);
          if (!partKey) return true;

          if (assignment?.taskId) {
            return timestampToMs(completionSources.reading?.[`${partKey}:${assignment.taskId}`]?.updatedAt) < assignedAt;
          }

          const completionTimes = Object.entries(completionSources.reading || {})
            .filter(([key]) => key.startsWith(`${partKey}:`))
            .map(([, value]) => timestampToMs(value?.updatedAt));
          const completedAt = completionTimes.length ? Math.max(...completionTimes) : 0;
          return completedAt < assignedAt;
        }
        if (assignment.activityType === "vocabulary-topic") {
          const topicId = assignment?.topicId || assignment.activityId;

          if (assignment?.setId) {
            return timestampToMs(completionSources.vocabulary?.[`${topicId}:${assignment.setId}`]) < assignedAt;
          }

          const setIds = getTopicSetIds(topicId);
          if (!setIds.length) return true;

          return setIds.some(
            (setId) => timestampToMs(completionSources.vocabulary?.[`${topicId}:${setId}`]) < assignedAt
          );
        }
        if (assignment.activityType === "textbook-vocabulary") {
          return !resolveTextbookVocabAssignmentCompletion(
            assignment,
            completionSources.textbookVocabulary
          ).completed;
        }
        if (assignment.activityType === "dictation") {
          return (completionSources.dictation?.[assignment.id] || 0) < assignedAt;
        }
        if (assignment.activityType === "translation") {
          return (completionSources.translation?.[assignment.id] || 0) < assignedAt;
        }
        if (assignment.activityType === "ote-training") {
          const progressId = assignment.progressId || assignment.taskId || assignment.activityId;
          return timestampToMs(completionSources.oteTraining?.[progressId]) < assignedAt;
        }
        return true;
      }).length;

      if (!alive) return;
      setStudentAssignmentCount(pendingCount);
    } catch (error) {
      console.error("[App] Could not load student assignment count", error);
      if (alive) setStudentAssignmentCount(0);
    }
  }

  loadStudentAssignmentCount();

  const handleFocus = () => {
    loadStudentAssignmentCount();
  };

  window.addEventListener("focus", handleFocus);
  const intervalId = window.setInterval(() => {
    if (!isPageVisible()) return;
    loadStudentAssignmentCount();
  }, 5 * 60 * 1000);

  return () => {
    alive = false;
    window.removeEventListener("focus", handleFocus);
    window.clearInterval(intervalId);
  };
}, [location.pathname, user]);

const hasSeifHubAccess = canAccessSeifHub(user);
const hasAptisTrainerAccess = canAccessAptisTrainer(user);
const hasOteAccess = canAccessOte(user);
const isAptisDemoMode = !hasAptisTrainerAccess;
const aptisAccess = {
  hasFullAccess: hasAptisTrainerAccess,
  isDemoMode: isAptisDemoMode,
};
const hasLinkedAptisAccess = hasAptisTrainerAccess || hasSeifHubAccess;
const isLinkedAptisDemoMode = !hasLinkedAptisAccess;
const linkedAptisAccess = {
  hasFullAccess: hasLinkedAptisAccess,
  isDemoMode: isLinkedAptisDemoMode,
};
const hasMemberSiteAccess = !requiresMemberAccess || (isOteSite ? hasOteAccess : hasSeifHubAccess);
const isTeacherToolsRoute = ["/teacher-tools", "/teacher/transcription", "/live/collocations/setup", "/vocabulary/textbook/live"].includes(location.pathname)
  || location.pathname === "/teacher-resources/aptis-grammar"
  || location.pathname === "/teacher-resources/grammar-vocabulary-mistakes"
  || location.pathname === "/teacher-resources/reading-part4-saving-smells"
  || location.pathname === "/teacher-resources/listening-part3-opinion-training"
  || location.pathname.startsWith("/live/aptis-listening-strategy/host/")
  || location.pathname.startsWith("/live/aptis-reading-part4/host/")
  || location.pathname.startsWith("/live/aptis-grammar/host/")
  || location.pathname.startsWith("/live/collocations/host/")
  || location.pathname.startsWith("/live/textbook-vocabulary/host/");
const isPublicSpanglishJoinRoute = location.pathname === "/games/spanglish-fix-it/join";
const isPublicSpanglishPlayRoute = /^\/games\/spanglish-fix-it\/play\/[^/]+$/.test(location.pathname);
const isPublicOteLevelTestRoute =
  location.pathname.startsWith("/ote/level-test") ||
  location.pathname.startsWith("/ote/level-test-v2") ||
  location.pathname === "/ote/advanced-level-test" ||
  location.pathname.startsWith("/ote/courses/") ||
  (isOteSite && (
    location.pathname.startsWith("/level-test") ||
    location.pathname.startsWith("/level-test-v2") ||
    location.pathname === "/advanced-level-test" ||
    location.pathname.startsWith("/courses/")
  ));
const showMemberAccessGate =
  requiresMemberAccess &&
  !hasMemberSiteAccess &&
  !(isTeacherToolsRoute && (user?.role === "teacher" || user?.role === "admin")) &&
  !isPublicSpanglishJoinRoute &&
  !isPublicSpanglishPlayRoute &&
  !isPublicOteLevelTestRoute &&
  location.pathname !== "/privacy" &&
  !location.pathname.startsWith("/admin");

useEffect(() => {
  const activity = !showMemberAccessGate && user?.uid
    ? getOteReadingLessonActivity(location.pathname)
    : null;
  const key = activity ? `${user.uid}:${location.pathname}` : "";
  if (!key) {
    readingLessonLoggedKeyRef.current = "";
    return;
  }
  if (readingLessonLoggedKeyRef.current === key) return;
  readingLessonLoggedKeyRef.current = key;
  void logOteTrainingStarted(activity);
}, [location.pathname, showMemberAccessGate, user?.uid]);

const toggleTheme = () => {
  setTheme((current) => (current === "light" ? "dark" : "light"));
};

const setOteVersionPreference = async (version) => {
  const normalizedVersion = version === "advanced" ? "advanced" : "general";
  setUser((prev) => (prev ? { ...prev, oteVersion: normalizedVersion } : prev));
  const oteHomePath = location.pathname.startsWith("/ote") ? getSitePath("/ote") : getSitePath("/");
  navigate(oteHomePath);

  if (!user?.uid) return;

  setSavingOteVersion(true);
  try {
    await setDoc(doc(db, "users", user.uid), { oteVersion: normalizedVersion }, { merge: true });
  } catch (error) {
    console.error("[OTE] Failed to save version preference", error);
  } finally {
    setSavingOteVersion(false);
  }
};


  // — EXERCISE STATE — 
  // **Moved above any return** so hooks are always called
  const [levels,  setLevels]  = useState([])
const [tag,     setTag]     = useState('')
const [items,   setItems]   = useState([])
const [loading, setLoading] = useState(false)
const [error,   setError]   = useState(null)
const [count,   setCount]   = useState(10); // how many questions to generate
const [runKey,  setRunKey]  = useState(0);
const [grammarTrackingContext, setGrammarTrackingContext] = useState(null);

  const [readingMode, setReadingMode] = useState('menu'); // 'menu' | 'guide' | 'practice'

  const {
    tags: allTags,
    loading: tagsLoading,
    error: tagsError
  } = useTags()

  const generate = async () => {
    setLoading(true);
    setError(null);
  
    try {
      let seenIds = [];
  
      // Only try to prefer "new" questions if signed in
      if (user) {
        try {
          seenIds = await fetchSeenGrammarItemIds();
        } catch (err) {
          console.error("fetchSeenGrammarItemIds failed; falling back to random", err);
          seenIds = [];
        }
      }
  
      const batch = await fetchItems({
        levels,
        tags: !isLinkedAptisDemoMode && tag ? [tag] : [],
        count: isLinkedAptisDemoMode ? Math.min(count, APTIS_DEMO_GRAMMAR_QUESTION_LIMIT) : count,
        allowedIds: isLinkedAptisDemoMode ? APTIS_DEMO_ACCESS.grammar.itemIds : [],
        // Prefer new items for signed-in users
        preferNew: !!user && !isLinkedAptisDemoMode,
        seenIds,
      });

      const trackingContext = batch.length
        ? {
            sessionId: createGrammarSessionId(),
            mode: "practice",
            levels: [...levels],
            tags: !isLinkedAptisDemoMode && tag ? [tag] : [],
            itemIds: batch.map((item) => item.id),
            totalItems: batch.length,
          }
        : null;

      setGrammarTrackingContext(trackingContext);
      setItems(batch);
      setRunKey(k => k + 1); // force fresh run for child components

      if (trackingContext) {
        startGrammarLearningSession(trackingContext).catch((sessionError) =>
          console.error("startGrammarLearningSession failed:", sessionError)
        );
      }
    } catch (err) {
      console.error("generate() failed", err);
      setError('Failed to load items.');
    } finally {
      setLoading(false);
    }
  };  
  

  const newSetSameSettings = () => {
    if (loading || tagsLoading) return;
    generate();                              // re-runs with current levels/tag/count
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const clearExercises = () => {
    setItems([]);
    setGrammarTrackingContext(null);
    setError(null);
    setRunKey(k => k + 1); // ensures any child state is reset
  };
  
  // — EARLY RETURN FOR AUTH FORM —  
  // Now we’ve already registered *all* hooks, so it’s safe:
  if (showAuth && !user) {
    return <AuthForm onSuccess={() => setShowAuth(false)} />
  }

  // 👇 Add this INSIDE App, before the `return`
  function GrammarPage() {
    const grammarCountOptions = useMemo(
      () => (isLinkedAptisDemoMode ? [5, 10, 15, 25] : [5, 10, 15]),
      [isLinkedAptisDemoMode]
    );

    useEffect(() => {
      if (!grammarCountOptions.includes(count)) {
        setCount(grammarCountOptions[grammarCountOptions.length - 1]);
      }
    }, [grammarCountOptions, count]);

    useEffect(() => {
      if (isLinkedAptisDemoMode && tag) {
        setTag("");
      }
    }, [isLinkedAptisDemoMode, tag]);

    const handleGenerate = () => {
      generate();
    };
  
    const handleReplay = () => {
      newSetSameSettings();
    };
  
    const handleClear = () => {
      clearExercises();
    };

    const handleSessionComplete = (summary) => {
      if (!grammarTrackingContext?.sessionId) return;
      return completeGrammarLearningSession({
        sessionId: grammarTrackingContext.sessionId,
        answeredCount: summary.answered,
        correctCount: summary.correct,
        totalItems: summary.total,
      });
    };

    return (
      <>
        <Seo
        title="Aptis Grammar Practice | Seif Aptis Trainer"
        description="Generate Aptis-style grammar gap-fill exercises by level and topic. Practise A2–C1 grammar and review your mistakes and favourites."
      />
        <h1>Aptis Grammar Practice</h1>

        <AptisDemoBadge
          user={user}
          aptisAccess={linkedAptisAccess}
          onSignIn={() => setShowAuth(true)}
        />

        {isLinkedAptisDemoMode && (
          <div className="grammar-demo-note" role="note">
            <strong>Grammar preview:</strong> demo mode uses a curated pool of 25 grammar items. Full access includes 500+ unique items across levels and grammar tags.
          </div>
        )}

        {tagsLoading && <p>Loading tags…</p>}
        {tagsError && <p className="error-text">Error loading tags.</p>}

        {!tagsLoading && !tagsError && (
          <FilterPanel
            levels={levels}
            onLevelsChange={setLevels}
            tag={tag}
            onTagChange={setTag}
            allTags={allTags}
            tagsLocked={isLinkedAptisDemoMode}
            lockedTagsMessage="Full tag filtering is available with full access."
          />
        )}

        <div
          className="count-row"
          role="group"
          aria-label="Number of questions"
        >
          {grammarCountOptions.map((n) => (
            <button
              key={n}
              type="button"
              className={`count-chip ${count === n ? "selected" : ""}`}
              onClick={() => setCount(n)}
              aria-pressed={count === n}
            >
              {n}
            </button>
          ))}
          <span className="count-label">questions</span>
        </div>

        <div
          className="btn-row grammar-actions"
          role="group"
          aria-label="Grammar practice actions"
        >
          <div className="grammar-actions-primary">
            <button
              className="generate-btn grammar-start-btn"
              onClick={handleGenerate}
              disabled={loading || tagsLoading}
            >
              {loading ? "Loading…" : "Start"}
            </button>

            {user && (
              <button
                className="review-btn grammar-review-featured"
                onClick={() => navigate("/profile/grammar-review-beta")}
              >
                <span>Today’s Review</span>
                <span className="grammar-review-new-badge">New</span>
              </button>
            )}
          </div>

          {user && (
            <div className="grammar-actions-secondary">
              <button
                className="review-btn mistakes"
                onClick={() => navigate("/profile/mistakes")}
              >
                Review Mistakes
              </button>
              <button
                className="review-btn favourites"
                onClick={() => navigate("/profile/favourites")}
              >
                Review Favourites
              </button>
            </div>
          )}
        </div>

        {!user && (
  <div className="auth-nudge">
    <p className="auth-nudge-text">
      Want to track your progress and review your mistakes later?
      <br />
      <strong>Sign in or create a free account.</strong>
    </p>
    <button
  type="button"
  className="topbar-btn"
  onClick={() => setShowAuth(true)}
>
  Sign in / Sign up
</button>
  </div>
)}


        {error && <p className="error-text">{error}</p>}

        {!error && (
          <>
            <GapFillList
  key={runKey}
  runKey={runKey}                           // optional but recommended
  items={items}
  trackingContext={grammarTrackingContext}
  showProgress
  onComplete={handleSessionComplete}
/>

            {items.length > 0 && (
              <div className="exercise-footer">
                <button
  type="button"
  className="review-btn"
  onClick={handleReplay}
  disabled={loading || tagsLoading}
>
  Replay
</button>
<button
  type="button"
  className="ghost-btn"
  onClick={handleClear}
  disabled={loading}
>
  Clear page
</button>
              </div>
            )}
          </>
        )}
      </>
    );
  }

  // — RENDER MAIN APP —
return (
  // in src/App.jsx (inside your App component’s return)
  <div className={`App ${isWideLayout ? "App--full" : ""} ${isExamRoute ? "App--exam" : ""}`} data-theme={theme}>
    <AptisRouteSeoSync enabled={currentSite.id === "aptis-trainer"} />
    <ToastHost />
    {!isExamRoute && <CookieBanner />}
    <SupportMessageWidget
      user={user}
      site={currentSite.id}
      hidden={showAuth || isExamRoute || isHubCourseTestRunnerRoute}
    />
    <div className={`content-container ${isWideLayout ? "content-container--full" : ""} ${isExamRoute ? "content-container--exam" : ""}`}>
      {/* Auth bar */}
    {!isExamRoute && <div
  style={{
    marginBottom: "1rem",
    display: "flex",
    justifyContent: "space-between",
    gap: "8px",
    alignItems: "center",
    flexWrap: "wrap",
  }}
>
  <div className="topbar-left">
    {isSeifHubSite && hasSeifHubAccess ? (
      <ProductSwitcher
        hasAptisAccess={hasAptisTrainerAccess}
        hasOteAccess={hasOteAccess}
      />
    ) : isOteRoute ? (
      <div className="ote-topbar-version-toggle" role="group" aria-label="Choose OTE version">
        <button
          type="button"
          className={user?.oteVersion === "advanced" ? "" : "is-active"}
          onClick={() => setOteVersionPreference("general")}
          disabled={savingOteVersion}
        >
          General
        </button>
        <button
          type="button"
          className={user?.oteVersion === "advanced" ? "is-active" : ""}
          onClick={() => setOteVersionPreference("advanced")}
          disabled={savingOteVersion}
        >
          Advanced
        </button>
      </div>
    ) : null}
  </div>

  <div className="topbar-actions">
  <button
    className="topbar-btn"
    onClick={() => {
      // keep old behaviour…
      setView("menu");
      // …but also tell the router to go "home"
      navigate(siteHomePath);
    }}
  >
    Home
  </button>

  <button
    type="button"
    className="topbar-btn theme-toggle-btn"
    onClick={toggleTheme}
    aria-pressed={theme === "light"}
    title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
  >
    {theme === "light" ? "Dark" : "Light"}
  </button>

  {user ? (
    <>
      {(user.role === "teacher" || user.role === "admin") && (
        <button
          onClick={() => navigate(getSitePath("/my-students"))}
          className="topbar-btn topbar-notify-btn"
          aria-label="Open student notifications"
          title={
            teacherUnreadCount > 0
              ? `${teacherUnreadCount} unread writing notifications`
              : "Student notifications"
          }
        >
          <BellIcon />
          {teacherUnreadCount > 0 ? <span className="topbar-notify-count">{teacherUnreadCount}</span> : null}
        </button>
      )}

      {user.role !== "teacher" && user.role !== "admin" && (
        <button
          onClick={() => navigate(getSitePath("/your-class"))}
          className="topbar-btn topbar-notify-btn"
          aria-label="Open student notifications"
          title={
            studentAssignmentCount > 0
              ? `${studentAssignmentCount} assigned activities to do`
              : "Your class"
          }
        >
          <BellIcon />
          {studentAssignmentCount > 0 ? (
            <span className="topbar-notify-count">{studentAssignmentCount}</span>
          ) : null}
        </button>
      )}

      <button onClick={doSignOut} className="topbar-btn">
        Sign Out
      </button>

      {(!requiresMemberAccess || hasMemberSiteAccess) && (
        <button
          onClick={() => navigate(siteProfilePath)}
          className="profile-badge-btn"
          aria-label="Open profile"
          title={user.email || "My Profile"}
        >
          <span className="avatar">
            {user.photoURL ? (
              <img src={user.photoURL} alt="" />
            ) : (
              ((user.displayName || user.email || "U")[0] || "U").toUpperCase()
            )}
          </span>
        </button>
      )}
    </>
  ) : (
    <button onClick={() => setShowAuth(true)} className="topbar-btn">
      Sign In / Sign Up
    </button>
  )}
  </div>
</div>}

  {currentSite.id === APTIS_SITE_ID && (
    <GrammarReviewNudge user={user} />
  )}

   {/* ————— Show the right “page” ————— */}
<Routes>
  {/* Shared direct-link resource, available to signed-in learners on every platform. */}
  <Route
    path={GERUND_INFINITIVE_PATH}
    element={
      <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
        {user && <GerundInfinitiveActivity key={`${user.uid}:${currentSite.id}`} user={user} siteId={currentSite.id} />}
      </RequireSignedIn>
    }
  />
  {showMemberAccessGate ? (
    <>
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/aptis-access" element={<AptisAccessPage user={user} aptisAccess={aptisAccess} onSignIn={() => setShowAuth(true)} />} />
      <Route path="/admin" element={<AdminDashboard user={user} />} />
      <Route path="/admin/activity" element={<AdminActivityLog user={user} />} />
      <Route path="/admin/activity-charts" element={<AdminActivityCharts user={user} />} />
      <Route path="/admin/activity-insights" element={<AdminActivityInsights user={user} />} />
      <Route path="/admin/model-lab" element={<AdminAiModelLab user={user} />} />
      <Route
        path="/teacher-tools"
        element={
          user ? <TeacherTools user={user} /> : <p className="muted">Please log in.</p>
        }
      />
      <Route path="/teacher-resources" element={<TeacherResources user={user} />} />
      <Route path="/teacher-resources/aptis-grammar" element={<RequireTeacher user={user}><TeacherAptisGrammarLiveBuilder key={user?.uid} user={user} /></RequireTeacher>} />
      <Route path="/teacher-resources/reading-part4-saving-smells" element={<RequireTeacher user={user}><ReadingPart4FirstPassLesson /></RequireTeacher>} />
      <Route
        path="/teacher-resources/grammar-vocabulary-mistakes"
        element={
          <RequireTeacher user={user}>
            <TeacherAptisGrammarVocabularyReview user={user} />
          </RequireTeacher>
        }
      />
      <Route path="/teacher/transcription" element={<RequireTeacher user={user}><TeacherTranscription key={user?.uid} user={user} /></RequireTeacher>} />
      <Route
        path="*"
        element={
          <HubLanding
            user={user}
            hasAccess={hasMemberSiteAccess}
            onSignIn={() => setShowAuth(true)}
            siteVariant={currentSite}
          />
        }
      />
    </>
  ) : (
    <>

  <Route path="/aptis-access" element={<AptisAccessPage user={user} aptisAccess={aptisAccess} onSignIn={() => setShowAuth(true)} />} />

  <Route
    path="/grammar-vocabulary"
    element={
      <GrammarVocabularyMenu
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
      />
    }
  />

  {/* ——— Grammar route ——— */}
  <Route
    path="/grammar"
    element={
      isSeifHubSite
        ? <HubGrammarMenu />
        : (
          <AptisGrammarMenu
            user={user}
            aptisAccess={aptisAccess}
            onSignIn={() => setShowAuth(true)}
          />
        )
    }
  />
  <Route path="/grammar/strategy-guide" element={<AptisGrammarStrategyGuide />} />
  <Route path="/grammar/aptis" element={<GrammarPage aptisAccess={linkedAptisAccess} />} />
  <Route path="/grammar/flashcards" element={<HubGrammarFlashcardsMenu user={user} />} />
  <Route path="/grammar/flashcards/:deckId" element={<HubFlashcardsDeckPlayer user={user} />} />
  <Route path="/grammar/mini-tests" element={<HubMiniGrammarTests user={user} />} />
  <Route path="/grammar/mini-tests/review" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><HubMiniGrammarReview key={user?.uid} user={user} /></RequireSignedIn>} />
  <Route
    path="/grammar/aptis-mock"
    element={
      <AptisFullAccessOnly
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        onRequestAccess={() => navigate("/aptis-access")}
        title="Aptis mock access required"
        description="Sign in with an account that has active Aptis Trainer access to open these grammar and vocabulary mocks."
      >
        <HubAptisGrammarVocabularyMock
          user={user}
          onHome={() => navigate(siteHomePath)}
          onProfile={() => navigate(siteProfilePath)}
        />
      </AptisFullAccessOnly>
    }
  />
  <Route
    path="/grammar/translation"
    element={
      <HubTranslationRoute
        user={user}
        hasAccess={hasSeifHubAccess}
        onSignIn={() => setShowAuth(true)}
      />
    }
  />
  <Route
    path="/translation"
    element={
      <HubTranslationRoute
        user={user}
        hasAccess={hasSeifHubAccess}
        onSignIn={() => setShowAuth(true)}
      />
    }
  />
  <Route path="/grammar/activity/:activityId" element={<HubGrammarActivityRunner user={user} />} />

  <Route path="/use-of-english" element={<HubUseOfEnglishMenu />} />
  <Route path="/use-of-english/keyword" element={<HubKeywordTrainer />} />
  <Route path="/use-of-english/open-cloze" element={<HubOpenClozeTrainer />} />
  <Route path="/use-of-english/word-formation" element={<HubWordFormationTrainer />} />
  <Route path="/use-of-english/meaningful-prefixes" element={<HubMeaningfulPrefixesLesson />} />
  <Route path="/your-class" element={<HubYourClass user={user} />} />
  <Route path="/your-class/tests/:sessionId" element={<HubCourseTestRunner user={user} />} />
  <Route path="/games" element={<HubGamesMenu />} />
  <Route path="/games/leaderboards" element={<HubGameLeaderboards user={user} />} />
  <Route
    path="/games/collocation-dash"
    element={<CollocationDash user={user} onRequireSignIn={() => setShowAuth(true)} />}
  />
  <Route path="/games/dependent-prepositions" element={<HubDependentPrepositionGame user={user} />} />
  <Route path="/games/negatris" element={<HubNegatrisGame />} />
  <Route path="/games/syntax-sentinel" element={<HubSyntaxSentinelGame user={user} />} />
  <Route path="/games/spanglish-fix-it" element={<HubSpanglishFixIt user={user} />} />
  <Route path="/games/spanglish-fix-it/host/:gameId" element={<HubSpanglishLiveHost user={user} />} />
  <Route path="/games/spanglish-fix-it/join" element={<HubSpanglishLiveJoin />} />
  <Route path="/games/spanglish-fix-it/play/:gameId" element={<HubSpanglishLivePlayer />} />

  <Route
    path="/ote"
    element={
      <OteDashboard
        user={user}
        nativeRoutes={false}
      />
    }
  />
  <Route path="/ote/listening" element={<OteListeningMenu user={user} nativeRoutes={false} />} />
  <Route path="/ote/listening/advanced/part-2-note-completion/strategy-lesson" element={<RequireTeacher user={user}><OteListeningPart2StrategyLesson /></RequireTeacher>} />
  <Route
    path="/ote/listening/advanced/part-1-short-extracts/guide"
    element={<OteAdvancedListeningPart1Guide nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/advanced/part-1-short-extracts/practice/:setId"
    element={<OteAdvancedListeningPart1Practice user={user} nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/advanced/part-2-note-completion/guide"
    element={<OteAdvancedListeningPart2Guide nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/advanced/part-2-note-completion/practice/:setId"
    element={<OteAdvancedListeningPart2Practice user={user} nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/advanced/part-3-opinion-matching/guide"
    element={<OteAdvancedListeningPart3Guide nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/advanced/part-3-opinion-matching/practice/:setId"
    element={<OteAdvancedListeningPart3Practice user={user} nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/general/part-1-picture-options/guide"
    element={<OteGeneralListeningPart1Guide nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/general/part-1-picture-options/practice/:setId"
    element={<OteGeneralListeningPart1Practice user={user} nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/general/part-2-note-completion/guide"
    element={<OteGeneralListeningPart2Guide nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/general/part-2-note-completion/practice/:setId"
    element={<OteGeneralListeningPart2Practice user={user} nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/general/part-3-opinion-matching/guide"
    element={<OteGeneralListeningPart3Guide nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/general/part-3-opinion-matching/practice/:setId"
    element={<OteGeneralListeningPart3Practice user={user} nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/general/part-4-text-options/guide"
    element={<OteGeneralListeningPart4Guide nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/general/part-4-text-options/practice/:setId"
    element={<OteGeneralListeningPart4Practice user={user} nativeRoutes={false} />}
  />
  <Route
    path="/ote/listening/:variant/:partId"
    element={<OteListeningPartShell user={user} nativeRoutes={false} />}
  />
  <Route path="/ote/level-test" element={<OteLevelTestChooser nativeRoutes={false} />} />
  <Route path="/ote/level-test-v2" element={<OteLevelTestV2 />} />
  <Route path="/ote/level-test/general" element={<OteLevelTest nativeRoutes={false} />} />
  <Route path="/ote/level-test/advanced" element={<OteAdvancedLevelTest nativeRoutes={false} />} />
  <Route path="/ote/advanced-level-test" element={<Navigate to={getSitePath("/ote/level-test/advanced")} replace />} />
  <Route path="/ote/courses/:courseId" element={<OteCourseLanding nativeRoutes={false} />} />
  <Route path="/ote/speaking" element={<OteSkillMenu skill="speaking" user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} />} />
  <Route path="/ote/speaking/part-1-interview" element={<OteSpeakingPart1Menu user={user} nativeRoutes={false} />} />
  <Route
    path="/ote/speaking/part-1-interview/overview"
    element={
      user?.oteVersion === "advanced"
        ? <OteSpeakingPart1AdvancedGuide nativeRoutes={false} />
        : <OteSpeakingPart1Guide nativeRoutes={false} />
    }
  />
  <Route path="/ote/speaking/part-1-interview/practice" element={<OteSpeakingPart1Practice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/part-1-interview/practice/:setId" element={<OteSpeakingPart1Practice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/part-2-voicemails" element={<OteSpeakingPart2Menu user={user} nativeRoutes={false} />} />
  <Route
    path="/ote/speaking/part-2-voicemails/overview"
    element={
      user?.oteVersion === "advanced"
        ? <OteSpeakingPart2AdvancedGuide nativeRoutes={false} />
        : <OteSpeakingPart2Voicemails nativeRoutes={false} />
    }
  />
  <Route
    path="/ote/speaking/part-2-voicemails/guided-message-1"
    element={
      user?.oteVersion === "advanced"
        ? <Navigate to={getSitePath("/ote/speaking/part-2-voicemails")} replace />
        : <OteSpeakingPart2GuidedMessage1 nativeRoutes={false} />
    }
  />
  <Route
    path="/ote/speaking/part-2-voicemails/guided-message-2"
    element={
      user?.oteVersion === "advanced"
        ? <Navigate to={getSitePath("/ote/speaking/part-2-voicemails")} replace />
        : <OteSpeakingPart2GuidedMessage2 nativeRoutes={false} />
    }
  />
  <Route
    path="/ote/speaking/part-2-voicemails/advanced-guided-message"
    element={
      user?.oteVersion === "advanced"
        ? <OteSpeakingPart2AdvancedGuidedTask nativeRoutes={false} />
        : <Navigate to={getSitePath("/ote/speaking/part-2-voicemails")} replace />
    }
  />
  <Route
    path="/ote/speaking/part-2-voicemails/cheat-sheet"
    element={<OteSpeakingPart2CheatSheet nativeRoutes={false} user={user} />}
  />
  <Route path="/ote/speaking/part-2-voicemails/practice" element={<OteSpeakingPart2Practice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/part-2-voicemails/practice/:setId" element={<OteSpeakingPart2Practice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/part-2-voicemails/teacher-bank" element={<OteSpeakingPart2Practice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/ote/speaking/part-2-voicemails/teacher-bank/:setId" element={<OteSpeakingPart2Practice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/ote/speaking/part-3-summary/practice" element={<OteSpeakingPart3SummaryPractice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/part-3-summary/practice/:setId" element={<OteSpeakingPart3SummaryPractice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/part-3-summary/teacher-bank" element={<OteSpeakingPart3SummaryPractice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/ote/speaking/part-3-summary/teacher-bank/:setId" element={<OteSpeakingPart3SummaryPractice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/ote/speaking/part-3-summary/language" element={<OteSpeakingPart3LanguageReference nativeRoutes={false} />} />
  <Route path="/ote/speaking/parts-4-5-debate" element={<OteSpeakingPart45DebateMenu user={user} nativeRoutes={false} />} />
  <Route path="/ote/speaking/parts-4-5-debate/overview" element={<OteSpeakingPart45DebateGuide nativeRoutes={false} />} />
  <Route path="/ote/speaking/parts-4-5-debate/guided-task" element={<OteSpeakingPart45DebateGuidedTask nativeRoutes={false} />} />
  <Route path="/ote/speaking/parts-4-5-debate/follow-up-guided-task" element={<OteSpeakingPart45FollowUpGuidedTask nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/parts-4-5-debate/practice" element={<OteSpeakingPart45DebatePractice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/parts-4-5-debate/practice/:setId" element={<OteSpeakingPart45DebatePractice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/parts-4-5-debate/teacher-bank" element={<OteSpeakingPart45DebatePractice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/ote/speaking/parts-4-5-debate/teacher-bank/:setId" element={<OteSpeakingPart45DebatePractice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/ote/speaking/parts-3-4" element={<OteSpeakingPart34Menu user={user} nativeRoutes={false} />} />
  <Route
    path="/ote/speaking/parts-3-4/overview"
    element={
      user?.oteVersion === "advanced"
        ? <OteSpeakingPart3AdvancedGuide nativeRoutes={false} />
        : <OteSpeakingPart34Guide nativeRoutes={false} />
    }
  />
  <Route path="/ote/speaking/parts-3-4/guided-talk" element={<OteSpeakingPart3GuidedTask nativeRoutes={false} />} />
  <Route path="/ote/speaking/parts-3-4/follow-up-guided-task" element={<OteSpeakingPart34FollowUpGuidedTask nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/parts-3-4/practice" element={<OteSpeakingPart34Practice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/parts-3-4/practice/:setId" element={<OteSpeakingPart34Practice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route
    path="/ote/speaking/parts-3-4-guide"
    element={
      user?.oteVersion === "advanced"
        ? <OteSpeakingPart3AdvancedGuide nativeRoutes={false} />
        : <OteSpeakingPart34Guide nativeRoutes={false} />
    }
  />
  <Route path="/ote/speaking/parts-3-4-practice" element={<OteSpeakingPart34Practice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/speaking/parts-3-4-practice/:setId" element={<OteSpeakingPart34Practice nativeRoutes={false} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/ote/reading" element={<OteReadingMenu user={user} nativeRoutes={false} />} />
  <Route path="/ote/reading/mock-tests/advanced-reading-1" element={<OteAdvancedReadingMockRunner user={user} nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-1-short-texts/guide" element={<OteAdvancedReadingPart1Guide nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-1-short-texts/reading-target" element={<OteAdvancedReadingPart1TargetTrainer nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-1-short-texts/reading-target" element={<OteGeneralReadingPart1TargetTrainer nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-1-short-texts/distractor-forensics" element={<OteAdvancedReadingDistractorForensics nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-1-short-texts/distractor-detective" element={<OteGeneralReadingDistractorDetective nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-2-matching/guide" element={<OteAdvancedReadingPart2Guide nativeRoutes={false} />} />
  <Route
    path="/ote/reading/advanced/part-2-matching/decode-before-search"
    element={<OteAdvancedReadingDecodeBeforeSearch nativeRoutes={false} />}
  />
  <Route
    path="/ote/reading/advanced/part-2-matching/compare-candidates"
    element={<OteAdvancedReadingCompareCandidates nativeRoutes={false} />}
  />
  <Route path="/ote/reading/advanced/part-3-gapped-text/guide" element={<OteAdvancedReadingPart3Guide nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-4-long-text/guide" element={<OteAdvancedReadingPart4Guide nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-4-long-text/inside-the-paragraph" element={<OteAdvancedReadingInsideParagraph nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-4-long-text/live/option-jury" element={<RequireTeacher user={user}><OteAdvancedReadingOptionJuryLaunch user={user} nativeRoutes={false} /></RequireTeacher>} />
  <Route path="/ote/reading/advanced/part-3-gapped-text/cohesion-detective" element={<OteAdvancedReadingCohesionDetective nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-3-gapped-text/distractor-laboratory" element={<OteAdvancedReadingDistractorLaboratory nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-3-gapped-text/classroom-cohesion-challenge" element={<OteAdvancedReadingCohesionChallenge user={user} nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-3-gapped-text/live/free-things-lesson" element={<RequireTeacher user={user}><OteAdvancedReadingFreeThingsLessonLaunch user={user} nativeRoutes={false} /></RequireTeacher>} />
  <Route path="/ote/reading/general/part-1-short-texts/guide" element={<OteReadingPart1Guide nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-2-matching/guide/three-texts" element={<OteReadingPart2ThreeProfilesGuide nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-2-matching/guide/people-and-choices" element={<OteReadingPart2PeopleAndChoicesGuide nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-2-matching/compare-people" element={<OteGeneralReadingComparePeople nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-3-gapped-text/guide" element={<OteReadingPart3Guide nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-3-gapped-text/cohesion-detective" element={<OteGeneralReadingCohesionDetective nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-3-gapped-text/distractor-laboratory" element={<OteGeneralReadingDistractorLaboratory nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-4-long-text/guide" element={<OteReadingPart4Guide nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-1-short-texts/practice/:setId" element={<OteAdvancedReadingPart1Practice user={user} nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-2-matching/practice/:setId" element={<OteAdvancedReadingPart2Practice user={user} nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-2-matching/teacher-bank" element={<RequireTeacher user={user}><OteAdvancedReadingPart2TeacherBank nativeRoutes={false} /></RequireTeacher>} />
  <Route path="/ote/reading/advanced/part-3-gapped-text/practice/:setId" element={<OteAdvancedReadingPart3Practice user={user} nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-3-gapped-text/practice/:setId" element={<OteGeneralReadingPart3Practice user={user} nativeRoutes={false} />} />
  <Route path="/ote/reading/advanced/part-4-long-text/practice/:setId" element={<OteAdvancedReadingPart4Practice user={user} nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-4-long-text/practice/:setId" element={<OteGeneralReadingPart4Practice user={user} nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-1-short-texts/practice/:setId" element={<OteGeneralReadingPart1Practice user={user} nativeRoutes={false} />} />
  <Route path="/ote/reading/general/part-2-matching/practice/:setId" element={<OteGeneralReadingPart2Practice user={user} nativeRoutes={false} />} />
  <Route path="/ote/reading/:variant/:partId" element={<OteReadingPartShell user={user} nativeRoutes={false} />} />
  <Route path="/ote/writing" element={<OteSkillMenu skill="writing" user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} />} />
  <Route path="/ote/writing/training/:section" element={<OteWritingTrainingMenu user={user} nativeRoutes={false} />} />
  <Route path="/ote/writing/training/email/guide" element={<OteWritingEmailGuide nativeRoutes={false} />} />
  <Route
    path="/ote/writing/training/email/register-basics"
    element={<OteWritingRegisterBasics user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} />}
  />
  <Route
    path="/ote/writing/training/email/register-gaps"
    element={<OteWritingRegisterGapTrainer user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} />}
  />
  <Route path="/ote/writing/training/essay/guide" element={<OteWritingEssayGuide nativeRoutes={false} />} />
  <Route path="/ote/writing/training/essay/introductions-conclusions" element={<OteWritingEssayIntroConclusion nativeRoutes={false} />} />
  <Route path="/ote/writing/training/essay/planning" element={<OteWritingEssayPlanning nativeRoutes={false} />} />
  <Route path="/ote/writing/training/essay/body-paragraphs" element={<OteWritingEssayBodyParagraphs nativeRoutes={false} />} />
  <Route path="/ote/writing/training/advanced-essay/guide" element={<OteWritingAdvancedEssayGuide nativeRoutes={false} />} />
  <Route
    path="/ote/writing/training/advanced-essay/introductions-conclusions"
    element={<OteWritingAdvancedEssayIntroConclusion user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} />}
  />
  <Route
    path="/ote/writing/training/advanced-essay/academic-style"
    element={<OteWritingAdvancedEssayAcademicStyle user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} />}
  />
  <Route path="/ote/writing/training/advanced-essay/planning" element={<OteWritingAdvancedEssayPlanning nativeRoutes={false} />} />
  <Route path="/ote/writing/training/advanced-essay/language-toolkit" element={<OteWritingAdvancedEssayLanguageToolkit nativeRoutes={false} />} />
  <Route path="/ote/writing/training/advanced-summary/guide" element={<OteWritingAdvancedSummaryGuide nativeRoutes={false} />} />
  <Route path="/ote/writing/training/advanced-summary/main-ideas" element={<OteWritingAdvancedSummaryMainIdeas nativeRoutes={false} />} />
  <Route path="/ote/writing/training/advanced-summary/paraphrasing" element={<OteWritingAdvancedSummaryParaphrasing nativeRoutes={false} />} />
  <Route path="/ote/writing/training/article-review/guide" element={<OteWritingArticleReviewGuide nativeRoutes={false} />} />
  <Route path="/ote/writing/training/article-review/article-structure" element={<OteWritingArticleStructure nativeRoutes={false} />} />
  <Route path="/ote/writing/training/article-review/structure" element={<OteWritingReviewStructure nativeRoutes={false} />} />
  <Route path="/ote/writing/training/article-review/vocabulary" element={<OteWritingReviewVocabulary nativeRoutes={false} />} />
  <Route path="/ote/writing/training/:section/practice" element={<OteWritingPracticeMenu user={user} nativeRoutes={false} />} />
  <Route
    path="/ote/writing/training/:section/practice/:setId"
    element={<OteWritingPracticeRunner user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} />}
  />
  <Route
    path="/ote/writing/advanced-summary/teacher-bank"
    element={<OteWritingAdvancedSummaryTeacherBank user={user} nativeRoutes={false} />}
  />
  <Route
    path="/ote/writing/advanced-summary/teacher-bank/:setId"
    element={<OteWritingPracticeRunner user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} teacherBank />}
  />
  <Route
    path="/ote/writing/advanced-essay/teacher-bank"
    element={<OteWritingAdvancedEssayTeacherBank user={user} nativeRoutes={false} />}
  />
  <Route
    path="/ote/writing/advanced-essay/teacher-bank/:setId"
    element={<OteWritingPracticeRunner user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} teacherBank teacherBankKind="advanced-essay" />}
  />
  <Route
    path="/ote/writing/mock-tests"
    element={<OteWritingMockMenu user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} />}
  />
  <Route
    path="/ote/writing/mock-tests/:mockId"
    element={<OteWritingMockRunner user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} />}
  />
  <Route
    path="/ote/mock-tests/:mockId"
    element={<OteSpeakingMockRunner user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes={false} />}
  />
  <Route path="/ote/mock-tests/:mockId/results/:attemptId" element={<OteSpeakingResults user={user} homePath="/ote" />} />
  <Route
    path="/level-test"
    element={
      isOteSite
        ? <OteLevelTestChooser nativeRoutes />
        : <Navigate to={getSitePath("/ote/level-test")} replace />
    }
  />
  <Route
    path="/level-test-v2"
    element={isOteSite ? <OteLevelTestV2 /> : <Navigate to={getSitePath("/ote/level-test-v2")} replace />}
  />
  <Route
    path="/level-test/general"
    element={
      isOteSite
        ? <OteLevelTest nativeRoutes />
        : <Navigate to={getSitePath("/ote/level-test/general")} replace />
    }
  />
  <Route
    path="/level-test/advanced"
    element={
      isOteSite
        ? <OteAdvancedLevelTest nativeRoutes />
        : <Navigate to={getSitePath("/ote/level-test/advanced")} replace />
    }
  />
  <Route
    path="/advanced-level-test"
    element={
      isOteSite
        ? <Navigate to={getSitePath("/level-test/advanced")} replace />
        : <Navigate to={getSitePath("/ote/level-test/advanced")} replace />
    }
  />
  <Route
    path="/courses/:courseId"
    element={
      isOteSite
        ? <OteCourseLanding nativeRoutes />
        : <Navigate to={getSitePath("/ote/level-test")} replace />
    }
  />
  <Route path="/speaking/part-1-interview" element={<OteSpeakingPart1Menu user={user} nativeRoutes={isOteSite} />} />
  <Route
    path="/speaking/part-1-interview/overview"
    element={
      user?.oteVersion === "advanced"
        ? <OteSpeakingPart1AdvancedGuide nativeRoutes={isOteSite} />
        : <OteSpeakingPart1Guide nativeRoutes={isOteSite} />
    }
  />
  <Route path="/speaking/part-1-interview/practice" element={<OteSpeakingPart1Practice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/part-1-interview/practice/:setId" element={<OteSpeakingPart1Practice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/part-2-voicemails" element={<OteSpeakingPart2Menu user={user} nativeRoutes={isOteSite} />} />
  <Route
    path="/speaking/part-2-voicemails/overview"
    element={
      user?.oteVersion === "advanced"
        ? <OteSpeakingPart2AdvancedGuide nativeRoutes={isOteSite} />
        : <OteSpeakingPart2Voicemails nativeRoutes={isOteSite} />
    }
  />
  <Route
    path="/speaking/part-2-voicemails/guided-message-1"
    element={
      user?.oteVersion === "advanced"
        ? <Navigate to={getSitePath("/speaking/part-2-voicemails")} replace />
        : <OteSpeakingPart2GuidedMessage1 nativeRoutes={isOteSite} />
    }
  />
  <Route
    path="/speaking/part-2-voicemails/guided-message-2"
    element={
      user?.oteVersion === "advanced"
        ? <Navigate to={getSitePath("/speaking/part-2-voicemails")} replace />
        : <OteSpeakingPart2GuidedMessage2 nativeRoutes={isOteSite} />
    }
  />
  <Route
    path="/speaking/part-2-voicemails/advanced-guided-message"
    element={
      user?.oteVersion === "advanced"
        ? <OteSpeakingPart2AdvancedGuidedTask nativeRoutes={isOteSite} />
        : <Navigate to={getSitePath("/speaking/part-2-voicemails")} replace />
    }
  />
  <Route
    path="/speaking/part-2-voicemails/cheat-sheet"
    element={<OteSpeakingPart2CheatSheet nativeRoutes={isOteSite} user={user} />}
  />
  <Route path="/speaking/part-2-voicemails/practice" element={<OteSpeakingPart2Practice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/part-2-voicemails/practice/:setId" element={<OteSpeakingPart2Practice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/part-2-voicemails/teacher-bank" element={<OteSpeakingPart2Practice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/speaking/part-2-voicemails/teacher-bank/:setId" element={<OteSpeakingPart2Practice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/speaking/part-3-summary/practice" element={<OteSpeakingPart3SummaryPractice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/part-3-summary/practice/:setId" element={<OteSpeakingPart3SummaryPractice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/part-3-summary/teacher-bank" element={<OteSpeakingPart3SummaryPractice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/speaking/part-3-summary/teacher-bank/:setId" element={<OteSpeakingPart3SummaryPractice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/speaking/part-3-summary/language" element={<OteSpeakingPart3LanguageReference nativeRoutes={isOteSite} />} />
  <Route path="/speaking/parts-4-5-debate" element={<OteSpeakingPart45DebateMenu user={user} nativeRoutes={isOteSite} />} />
  <Route path="/speaking/parts-4-5-debate/overview" element={<OteSpeakingPart45DebateGuide nativeRoutes={isOteSite} />} />
  <Route path="/speaking/parts-4-5-debate/guided-task" element={<OteSpeakingPart45DebateGuidedTask nativeRoutes={isOteSite} />} />
  <Route path="/speaking/parts-4-5-debate/follow-up-guided-task" element={<OteSpeakingPart45FollowUpGuidedTask nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/parts-4-5-debate/practice" element={<OteSpeakingPart45DebatePractice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/parts-4-5-debate/practice/:setId" element={<OteSpeakingPart45DebatePractice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/parts-4-5-debate/teacher-bank" element={<OteSpeakingPart45DebatePractice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/speaking/parts-4-5-debate/teacher-bank/:setId" element={<OteSpeakingPart45DebatePractice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} teacherBank />} />
  <Route path="/speaking/parts-3-4" element={<OteSpeakingPart34Menu user={user} nativeRoutes={isOteSite} />} />
  <Route
    path="/speaking/parts-3-4/overview"
    element={
      user?.oteVersion === "advanced"
        ? <OteSpeakingPart3AdvancedGuide nativeRoutes={isOteSite} />
        : <OteSpeakingPart34Guide nativeRoutes={isOteSite} />
    }
  />
  <Route path="/speaking/parts-3-4/guided-talk" element={<OteSpeakingPart3GuidedTask nativeRoutes={isOteSite} />} />
  <Route path="/speaking/parts-3-4/follow-up-guided-task" element={<OteSpeakingPart34FollowUpGuidedTask nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/parts-3-4/practice" element={<OteSpeakingPart34Practice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/parts-3-4/practice/:setId" element={<OteSpeakingPart34Practice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route
    path="/speaking/parts-3-4-guide"
    element={
      user?.oteVersion === "advanced"
        ? <OteSpeakingPart3AdvancedGuide nativeRoutes={isOteSite} />
        : <OteSpeakingPart34Guide nativeRoutes={isOteSite} />
    }
  />
  <Route path="/speaking/parts-3-4-practice" element={<OteSpeakingPart34Practice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />
  <Route path="/speaking/parts-3-4-practice/:setId" element={<OteSpeakingPart34Practice nativeRoutes={isOteSite} user={user} onRequireSignIn={() => setShowAuth(true)} />} />

  {isOteSite && (
    <>
      <Route path="/mock-tests/:mockId" element={<OteSpeakingMockRunner user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes />} />
      <Route
        path="/listening/advanced/part-1-short-extracts/guide"
        element={<OteAdvancedListeningPart1Guide nativeRoutes />}
      />
      <Route
        path="/listening/advanced/part-1-short-extracts/practice/:setId"
        element={<OteAdvancedListeningPart1Practice user={user} nativeRoutes />}
      />
      <Route
        path="/listening/advanced/part-2-note-completion/guide"
        element={<OteAdvancedListeningPart2Guide nativeRoutes />}
      />
      <Route
        path="/listening/advanced/part-2-note-completion/practice/:setId"
        element={<OteAdvancedListeningPart2Practice user={user} nativeRoutes />}
      />
      <Route
        path="/listening/advanced/part-3-opinion-matching/guide"
        element={<OteAdvancedListeningPart3Guide nativeRoutes />}
      />
      <Route
        path="/listening/advanced/part-3-opinion-matching/practice/:setId"
        element={<OteAdvancedListeningPart3Practice user={user} nativeRoutes />}
      />
      <Route
        path="/listening/general/part-1-picture-options/guide"
        element={<OteGeneralListeningPart1Guide nativeRoutes />}
      />
      <Route
        path="/listening/general/part-1-picture-options/practice/:setId"
        element={<OteGeneralListeningPart1Practice user={user} nativeRoutes />}
      />
      <Route
        path="/listening/general/part-2-note-completion/guide"
        element={<OteGeneralListeningPart2Guide nativeRoutes />}
      />
      <Route
        path="/listening/general/part-2-note-completion/practice/:setId"
        element={<OteGeneralListeningPart2Practice user={user} nativeRoutes />}
      />
      <Route
        path="/listening/general/part-3-opinion-matching/guide"
        element={<OteGeneralListeningPart3Guide nativeRoutes />}
      />
      <Route
        path="/listening/general/part-3-opinion-matching/practice/:setId"
        element={<OteGeneralListeningPart3Practice user={user} nativeRoutes />}
      />
      <Route
        path="/listening/general/part-4-text-options/guide"
        element={<OteGeneralListeningPart4Guide nativeRoutes />}
      />
      <Route
        path="/listening/general/part-4-text-options/practice/:setId"
        element={<OteGeneralListeningPart4Practice user={user} nativeRoutes />}
      />
      <Route path="/listening/advanced/part-2-note-completion/strategy-lesson" element={<RequireTeacher user={user}><OteListeningPart2StrategyLesson nativeRoutes /></RequireTeacher>} />
      <Route
        path="/listening/:variant/:partId"
        element={<OteListeningPartShell user={user} nativeRoutes />}
      />
      <Route path="/reading/mock-tests/advanced-reading-1" element={<OteAdvancedReadingMockRunner user={user} nativeRoutes />} />
      <Route path="/reading/advanced/part-1-short-texts/guide" element={<OteAdvancedReadingPart1Guide nativeRoutes />} />
      <Route path="/reading/advanced/part-1-short-texts/reading-target" element={<OteAdvancedReadingPart1TargetTrainer nativeRoutes />} />
      <Route path="/reading/general/part-1-short-texts/reading-target" element={<OteGeneralReadingPart1TargetTrainer nativeRoutes />} />
      <Route path="/reading/advanced/part-1-short-texts/distractor-forensics" element={<OteAdvancedReadingDistractorForensics nativeRoutes />} />
      <Route path="/reading/general/part-1-short-texts/distractor-detective" element={<OteGeneralReadingDistractorDetective nativeRoutes />} />
      <Route path="/reading/advanced/part-2-matching/guide" element={<OteAdvancedReadingPart2Guide nativeRoutes />} />
      <Route
        path="/reading/advanced/part-2-matching/decode-before-search"
        element={<OteAdvancedReadingDecodeBeforeSearch nativeRoutes />}
      />
      <Route
        path="/reading/advanced/part-2-matching/compare-candidates"
        element={<OteAdvancedReadingCompareCandidates nativeRoutes />}
      />
      <Route path="/reading/advanced/part-3-gapped-text/guide" element={<OteAdvancedReadingPart3Guide nativeRoutes />} />
      <Route path="/reading/advanced/part-4-long-text/guide" element={<OteAdvancedReadingPart4Guide nativeRoutes />} />
      <Route path="/reading/advanced/part-4-long-text/inside-the-paragraph" element={<OteAdvancedReadingInsideParagraph nativeRoutes />} />
      <Route path="/reading/advanced/part-4-long-text/live/option-jury" element={<RequireTeacher user={user}><OteAdvancedReadingOptionJuryLaunch user={user} nativeRoutes /></RequireTeacher>} />
      <Route path="/reading/advanced/part-3-gapped-text/cohesion-detective" element={<OteAdvancedReadingCohesionDetective nativeRoutes />} />
      <Route path="/reading/advanced/part-3-gapped-text/distractor-laboratory" element={<OteAdvancedReadingDistractorLaboratory nativeRoutes />} />
      <Route path="/reading/advanced/part-3-gapped-text/classroom-cohesion-challenge" element={<OteAdvancedReadingCohesionChallenge user={user} nativeRoutes />} />
      <Route path="/reading/advanced/part-3-gapped-text/live/free-things-lesson" element={<RequireTeacher user={user}><OteAdvancedReadingFreeThingsLessonLaunch user={user} nativeRoutes /></RequireTeacher>} />
      <Route path="/reading/general/part-1-short-texts/guide" element={<OteReadingPart1Guide nativeRoutes />} />
      <Route path="/reading/general/part-2-matching/guide/three-texts" element={<OteReadingPart2ThreeProfilesGuide nativeRoutes />} />
      <Route path="/reading/general/part-2-matching/guide/people-and-choices" element={<OteReadingPart2PeopleAndChoicesGuide nativeRoutes />} />
      <Route path="/reading/general/part-2-matching/compare-people" element={<OteGeneralReadingComparePeople nativeRoutes />} />
      <Route path="/reading/general/part-3-gapped-text/guide" element={<OteReadingPart3Guide nativeRoutes />} />
      <Route path="/reading/general/part-3-gapped-text/cohesion-detective" element={<OteGeneralReadingCohesionDetective nativeRoutes />} />
      <Route path="/reading/general/part-3-gapped-text/distractor-laboratory" element={<OteGeneralReadingDistractorLaboratory nativeRoutes />} />
      <Route path="/reading/general/part-4-long-text/guide" element={<OteReadingPart4Guide nativeRoutes />} />
      <Route path="/reading/advanced/part-1-short-texts/practice/:setId" element={<OteAdvancedReadingPart1Practice user={user} nativeRoutes />} />
      <Route path="/reading/advanced/part-2-matching/practice/:setId" element={<OteAdvancedReadingPart2Practice user={user} nativeRoutes />} />
      <Route path="/reading/advanced/part-2-matching/teacher-bank" element={<RequireTeacher user={user}><OteAdvancedReadingPart2TeacherBank nativeRoutes /></RequireTeacher>} />
      <Route path="/reading/advanced/part-3-gapped-text/practice/:setId" element={<OteAdvancedReadingPart3Practice user={user} nativeRoutes />} />
      <Route path="/reading/general/part-3-gapped-text/practice/:setId" element={<OteGeneralReadingPart3Practice user={user} nativeRoutes />} />
      <Route path="/reading/advanced/part-4-long-text/practice/:setId" element={<OteAdvancedReadingPart4Practice user={user} nativeRoutes />} />
      <Route path="/reading/general/part-4-long-text/practice/:setId" element={<OteGeneralReadingPart4Practice user={user} nativeRoutes />} />
      <Route path="/reading/general/part-1-short-texts/practice/:setId" element={<OteGeneralReadingPart1Practice user={user} nativeRoutes />} />
      <Route path="/reading/general/part-2-matching/practice/:setId" element={<OteGeneralReadingPart2Practice user={user} nativeRoutes />} />
      <Route path="/reading/:variant/:partId" element={<OteReadingPartShell user={user} nativeRoutes />} />
      <Route path="/writing/training/:section" element={<OteWritingTrainingMenu user={user} nativeRoutes />} />
      <Route path="/writing/training/email/guide" element={<OteWritingEmailGuide nativeRoutes />} />
      <Route path="/writing/training/essay/guide" element={<OteWritingEssayGuide nativeRoutes />} />
      <Route path="/writing/training/essay/introductions-conclusions" element={<OteWritingEssayIntroConclusion nativeRoutes />} />
      <Route path="/writing/training/essay/planning" element={<OteWritingEssayPlanning nativeRoutes />} />
      <Route path="/writing/training/essay/body-paragraphs" element={<OteWritingEssayBodyParagraphs nativeRoutes />} />
      <Route path="/writing/training/advanced-essay/guide" element={<OteWritingAdvancedEssayGuide nativeRoutes />} />
      <Route
        path="/writing/training/advanced-essay/introductions-conclusions"
        element={<OteWritingAdvancedEssayIntroConclusion user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes />}
      />
      <Route
        path="/writing/training/advanced-essay/academic-style"
        element={<OteWritingAdvancedEssayAcademicStyle user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes />}
      />
      <Route path="/writing/training/advanced-essay/planning" element={<OteWritingAdvancedEssayPlanning nativeRoutes />} />
      <Route path="/writing/training/advanced-essay/language-toolkit" element={<OteWritingAdvancedEssayLanguageToolkit nativeRoutes />} />
      <Route path="/writing/training/advanced-summary/guide" element={<OteWritingAdvancedSummaryGuide nativeRoutes />} />
      <Route path="/writing/training/advanced-summary/main-ideas" element={<OteWritingAdvancedSummaryMainIdeas nativeRoutes />} />
      <Route path="/writing/training/advanced-summary/paraphrasing" element={<OteWritingAdvancedSummaryParaphrasing nativeRoutes />} />
      <Route path="/writing/training/article-review/guide" element={<OteWritingArticleReviewGuide nativeRoutes />} />
      <Route path="/writing/training/article-review/article-structure" element={<OteWritingArticleStructure nativeRoutes />} />
      <Route path="/writing/training/article-review/structure" element={<OteWritingReviewStructure nativeRoutes />} />
      <Route path="/writing/training/article-review/vocabulary" element={<OteWritingReviewVocabulary nativeRoutes />} />
      <Route
        path="/writing/training/email/register-basics"
        element={<OteWritingRegisterBasics user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes />}
      />
      <Route
        path="/writing/training/email/register-gaps"
        element={<OteWritingRegisterGapTrainer user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes />}
      />
      <Route path="/writing/training/:section/practice" element={<OteWritingPracticeMenu user={user} nativeRoutes />} />
      <Route
        path="/writing/training/:section/practice/:setId"
        element={<OteWritingPracticeRunner user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes />}
      />
      <Route
        path="/writing/advanced-summary/teacher-bank"
        element={<OteWritingAdvancedSummaryTeacherBank user={user} nativeRoutes />}
      />
      <Route
        path="/writing/advanced-summary/teacher-bank/:setId"
        element={<OteWritingPracticeRunner user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes teacherBank />}
      />
      <Route
        path="/writing/advanced-essay/teacher-bank"
        element={<OteWritingAdvancedEssayTeacherBank user={user} nativeRoutes />}
      />
      <Route
        path="/writing/advanced-essay/teacher-bank/:setId"
        element={<OteWritingPracticeRunner user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes teacherBank teacherBankKind="advanced-essay" />}
      />
      <Route path="/writing/mock-tests" element={<OteWritingMockMenu user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes />} />
      <Route path="/writing/mock-tests/:mockId" element={<OteWritingMockRunner user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes />} />
      <Route path="/mock-tests/:mockId/results/:attemptId" element={<OteSpeakingResults user={user} homePath="/" />} />
      <Route path="/results" element={<OteSpeakingResults user={user} homePath="/" />} />
    </>
  )}

{/* Reading routes */}
<Route
  path="/reading"
  element={
    isOteSite
      ? <OteReadingMenu user={user} nativeRoutes />
      : (
        <ReadingMenu
          user={user}
          aptisAccess={aptisAccess}
          onSignIn={() => setShowAuth(true)}
        />
      )
  }
/>

<Route
  path="/reading/parts/:partNumber"
  element={
    <ReadingPartMenu
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
    />
  }
/>

<Route
  path="/reading/mock-tests"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <AptisFullAccessOnly
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        onRequestAccess={() => navigate("/aptis-access")}
        title="Aptis reading mock access required"
        description="Active Aptis Trainer access is required to open these reading mocks."
      >
        <AptisReadingMockRunner
          user={user}
          onHome={() => navigate(siteHomePath)}
          onProfile={() => navigate(siteProfilePath)}
        />
      </AptisFullAccessOnly>
    </RequireSignedIn>
  }
/>

<Route
  path="/reading/parts/:partNumber/strategy-guide"
  element={<AptisReadingStrategyGuide />}
/>

<Route
  path="/reading/part1"
  element={
    <>
      <button
        onClick={() => navigate("/reading/parts/1")}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back
      </button>

      <AptisPart1
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        onRequireSignIn={() => setShowAuth(true)}
        allowedTaskIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.reading.part1TaskIds : []}
        headerActions={
          <TeacherExtrasButton
            user={user}
            to="/reading/part1-teacher"
            label="Teacher Part 1 tasks"
          />
        }
      />
    </>
  }
/>

<Route
  path="/reading/part1-teacher"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <>
        <button
          onClick={() => navigate("/reading/parts/1")}
          className="review-btn"
          style={{ marginBottom: "1rem" }}
        >
          ← Back
        </button>
        <ReadingPart1Teacher user={user} onRequireSignIn={() => setShowAuth(true)} />
      </>
    </RequireSignedIn>
  }
/>

<Route path="/reading/part2" element={
  <>
    <button
      onClick={() => navigate("/reading/parts/2")}
      className="review-btn"
      style={{ marginBottom: "1rem" }}
    >
      ← Back
    </button>
    <AptisPart2Reorder
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
      onRequireSignIn={() => setShowAuth(true)}
      allowedTaskIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.reading.part2TaskIds : []}
      headerActions={
        <TeacherExtrasButton
          user={user}
          to="/reading/part2-teacher"
          label="Teacher Part 2 tasks"
        />
      }
    />
  </>
} />
<Route
  path="/reading/part2-teacher"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <>
        <button
          onClick={() => navigate("/reading/parts/2")}
          className="review-btn"
          style={{ marginBottom: "1rem" }}
        >
          ← Back
        </button>
        <ReadingPart2Teacher user={user} onRequireSignIn={() => setShowAuth(true)} />
      </>
    </RequireSignedIn>
  }
/>
<Route path="/reading/part2-guide" element={
  <>
    <button
      onClick={() => navigate("/reading/parts/2")}
      className="review-btn"
      style={{ marginBottom: "1rem" }}
    >
      ← Back
    </button>
    <ReadingGuide />
  </>
} />
<Route path="/reading/part3-strategy" element={
  <>
    <button
      onClick={() => navigate("/reading/parts/3")}
      className="review-btn"
      style={{ marginBottom: "1rem" }}
    >
      ← Back
    </button>
    <ReadingPart3StrategyTrainer />
  </>
} />
<Route path="/reading/part3" element={
  <>
    <button
      onClick={() => navigate("/reading/parts/3")}
      className="review-btn"
      style={{ marginBottom: "1rem" }}
    >
      ← Back
    </button>
    <AptisPart3Matching user={user} onRequireSignIn={() => setShowAuth(true)} />
  </>
} />

<Route
  path="/reading/part3-teacher"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <>
        <button
          onClick={() => navigate("/reading/parts/3")}
          className="review-btn"
          style={{ marginBottom: "1rem" }}
        >
          ← Back
        </button>
        <ReadingPart3Teacher user={user} />
      </>
    </RequireSignedIn>
  }
/>

<Route
  path="/reading/part4"
  element={
    <>
      <button
        onClick={() => navigate("/reading/parts/4")}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back
      </button>

      <AptisPart4
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        onRequireSignIn={() => setShowAuth(true)}
        allowedTaskIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.reading.part4TaskIds : []}
        headerActions={
          <TeacherExtrasButton
            user={user}
            to="/reading/part4-teacher"
            label="Teacher Part 4 tasks"
          />
        }
      />
    </>
  }
/>

<Route
  path="/reading/part4-teacher"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <>
        <button
          onClick={() => navigate("/reading/parts/4")}
          className="review-btn"
          style={{ marginBottom: "1rem" }}
        >
          ← Back
        </button>
        <ReadingPart4Teacher user={user} />
      </>
    </RequireSignedIn>
  }
/>


  {/* ——— Speaking routes ——— */}
<Route
  path="/speaking-workshops"
  element={<SpeakingWorkshops user={user} onSignIn={() => setShowAuth(true)} />}
/>
<Route
  path="/speaking-workshops/:topicId"
  element={<SpeakingWorkshops user={user} onSignIn={() => setShowAuth(true)} />}
/>
<Route
  path="/speaking-workshops/:topicId/:mode"
  element={<SpeakingWorkshops user={user} onSignIn={() => setShowAuth(true)} />}
/>
<Route
  path="/speaking-workshops/:topicId/:mode/:partNumber"
  element={<SpeakingWorkshops user={user} onSignIn={() => setShowAuth(true)} />}
/>

<Route
  path="/speaking"
  element={
    isOteSite ? (
      <OteSkillMenu skill="speaking" user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes />
    ) : (
      <SpeakingMenu
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
      />
    )
  }
/>

<Route
  path="/speaking/parts/:partNumber"
  element={
    <SpeakingPartMenu
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
    />
  }
/>

{!isOteSite && (
  <>
    <Route path="/speaking/mock-tests" element={<AptisSpeakingMockMenu user={user} aptisAccess={aptisAccess} onSignIn={() => setShowAuth(true)} />} />
    <Route
      path="/speaking/mock-tests/:mockId"
      element={<AptisSpeakingMockWithAccess user={user} aptisAccess={aptisAccess} onSignIn={() => setShowAuth(true)} onRequestAccess={() => navigate("/aptis-access")} />}
    />
  </>
)}

<Route
  path="/speaking/parts/1/strategy-guide"
  element={<AptisSpeakingStrategyGuide partNumber="1" />}
/>

<Route
  path="/speaking/parts/2/strategy-guide"
  element={<AptisSpeakingStrategyGuide partNumber="2" />}
/>

<Route
  path="/speaking/parts/3/strategy-guide"
  element={
    <AptisFullAccessOnly
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
      title="Speaking Part 3 strategy is included with full access"
    >
      <AptisSpeakingStrategyGuide partNumber="3" />
    </AptisFullAccessOnly>
  }
/>

<Route
  path="/speaking/parts/4/strategy-guide"
  element={
    <AptisFullAccessOnly
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
      title="Speaking Part 4 strategy is included with full access"
    >
      <AptisSpeakingStrategyGuide partNumber="4" />
    </AptisFullAccessOnly>
  }
/>

<Route
  path="/speaking/part1"
  element={
    <>
      <button
        onClick={() => navigate("/speaking/parts/1")}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back
      </button>
      <SpeakingPart1
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        allowedQuestionIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.speaking.part1QuestionIds : []}
        speakSeconds={30}
      />
    </>
  }
/>

<Route
  path="/speaking/part2"
  element={
    <>
      <button
        onClick={() => navigate("/speaking/parts/2")}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back
      </button>
      <SpeakingPart2
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        allowedTaskIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.speaking.part2TaskIds : []}
        onBack={() => navigate("/speaking/parts/2")}
        onRequireSignIn={() => setShowAuth(true)}
        headerActions={
          <TeacherExtrasButton
            user={user}
            to="/speaking/part2-secret"
            label="Extra Part 2 tasks"
          />
        }
      />
    </>
  }
/>

<Route
  path="/speaking/part2-secret"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <>
        <button
          onClick={() => navigate("/speaking/parts/2")}
          className="review-btn"
          style={{ marginBottom: "1rem" }}
        >
          ← Back
        </button>
        <SpeakingPart2Secret user={user} />
      </>
    </RequireSignedIn>
  }
/>

<Route
  path="/speaking/part3"
  element={
    <>
      <button
        onClick={() => navigate("/speaking/parts/3")}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back
      </button>
      <SpeakingPart3
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        allowedTaskIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.speaking.part3TaskIds : []}
        headerActions={
          <TeacherExtrasButton
            user={user}
            to="/speaking/part3-custom"
            label="Extra Part 3 tasks"
          />
        }
      />
    </>
  }
/>

<Route
  path="/speaking/part3-custom"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <>
        <button
          onClick={() => navigate("/speaking/parts/3")}
          className="review-btn"
          style={{ marginBottom: "1rem" }}
        >
          ← Back
        </button>
        <SpeakingPart3Custom user={user} />
      </>
    </RequireSignedIn>
  }
/>

<Route
  path="/speaking/part4"
  element={
    <>
      <button
        onClick={() => navigate("/speaking/parts/4")}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back
      </button>
      <SpeakingPart4
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        allowedTaskIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.speaking.part4TaskIds : []}
        headerActions={
          <TeacherExtrasButton
            user={user}
            to="/speaking/part4-extra"
            label="Extra Part 4 tasks"
          />
        }
      />
    </>
  }
/>

<Route
  path="/speaking/part4-extra"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <>
        <button
          onClick={() => navigate("/speaking/parts/4")}
          className="review-btn"
          style={{ marginBottom: "1rem" }}
        >
          ← Back
        </button>
        <SpeakingPart4Extra user={user} />
      </>
    </RequireSignedIn>
  }
/>

<Route
  path="/speaking/photo-guide"
  element={
    <SpeakingPart2and3_PhotoGuide
      onBack={() => navigate("/speaking/parts/2")}
      onStartPractice={() => navigate("/speaking/part2")}
    />
  }
/>

<Route
  path="/speaking/part3-comparing"
  element={<SpeakingPart3ComparingMenu />}
/>

<Route
  path="/speaking/part3-comparing/language"
  element={<SpeakingPart3ComparingLanguage />}
/>

<Route
  path="/speaking/part3-comparing/similarities"
  element={<SpeakingPart3Similarities user={user} />}
/>

<Route
  path="/speaking/part3-comparing/comparatives"
  element={<SpeakingPart3Comparatives />}
/>

<Route
  path="/teacher/extras/speaking-part3-similarities"
  element={
    <RequireTeacher user={user}>
      <SpeakingPart3SimilaritiesExtras />
    </RequireTeacher>
  }
/>

{/* listening routes */}
{!isOteSite && !isSeifHubSite && (
  <Route
    path="/listening/mock-tests"
    element={
      <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
        <AptisFullAccessOnly
          user={user}
          aptisAccess={aptisAccess}
          onSignIn={() => setShowAuth(true)}
          onRequestAccess={() => navigate("/aptis-access")}
          title="Aptis listening mock access required"
          description="Sign in with an account that has active Aptis Trainer access to open this listening mock."
        >
          <AptisListeningMock />
        </AptisFullAccessOnly>
      </RequireSignedIn>
    }
  />
)}
<Route
  path="/listening"
  element={
    isOteSite ? (
      <OteListeningMenu user={user} nativeRoutes />
    ) : isSeifHubSite ? (
      <HubListeningMenu />
    ) : (
      <ListeningMenu user={user} aptisAccess={aptisAccess} onSignIn={() => setShowAuth(true)} />
    )
  }
/>

<Route
  path="/listening/dictation"
  element={isSeifHubSite ? <HubDictationTrainer /> : <ListeningMenu />}
/>

<Route
  path="/listening/parts/:partNumber"
  element={
    <ListeningPartMenu
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
    />
  }
/>

<Route path="/teacher-resources/listening-part3-opinion-training" element={<RequireTeacher user={user}><AptisListeningPart3StrategyLesson /></RequireTeacher>} />

<Route
  path="/listening/parts/1/strategy-guide"
  element={<AptisListeningStrategyGuide partNumber="1" />}
/>

<Route
  path="/listening/parts/2/strategy-guide"
  element={<AptisListeningStrategyGuide partNumber="2" />}
/>

<Route
  path="/listening/parts/3/strategy-guide"
  element={
    <AptisFullAccessOnly
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
      title="Listening Part 3 strategy is included with full access"
    >
      <AptisListeningStrategyGuide partNumber="3" />
    </AptisFullAccessOnly>
  }
/>

<Route
  path="/listening/parts/4/strategy-guide"
  element={
    <AptisFullAccessOnly
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
      title="Listening Part 4 strategy is included with full access"
    >
      <AptisListeningStrategyGuide partNumber="4" />
    </AptisFullAccessOnly>
  }
/>

<Route
  path="/listening/part1"
  element={
    <ListeningPart1
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
      onRequireSignIn={() => setShowAuthModal?.(true)}
      allowedTaskIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.listening.part1TaskIds : []}
    />
  }
/>


<Route
  path="/listening/part2"
  element={
    <ListeningPart2
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
      onRequireSignIn={() => setShowAuthModal?.(true)}
      allowedTaskIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.listening.part2TaskIds : []}
    />
  }
/>

<Route
  path="/listening/part2-teacher/:taskId?"
  element={<ListeningPart2 user={user} teacherBank />}
/>

<Route
  path="/listening/part3"
  element={
    <AptisFullAccessOnly
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
      title="Listening Part 3 is included with full access"
    >
      <ListeningPart3
        user={user}
        onRequireSignIn={() => setShowAuthModal(true)}
      />
    </AptisFullAccessOnly>
  }
/>

<Route
  path="/listening/part3-teacher/:taskId?"
  element={<ListeningPart3 user={user} teacherBank />}
/>

<Route
  path="/listening/part4"
  element={
    <AptisFullAccessOnly
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
      title="Listening Part 4 is included with full access"
    >
      <ListeningPart4
        user={user}
        onRequireSignIn={() => setShowAuthModal?.(true)}
      />
    </AptisFullAccessOnly>
  }
/>

<Route
  path="/listening/part4-teacher/:taskId?"
  element={<ListeningPart4 user={user} teacherBank />}
/>

{/* vocabulary routes */}
<Route
  path="/vocabulary"
  element={
    isSeifHubSite ? (
      <HubVocabularyMenu />
    ) : (
      <VocabularyMenu user={user} aptisAccess={aptisAccess} onSignIn={() => setShowAuth(true)} />
    )
  }
/>
<Route path="/vocabulary/strategy-guide" element={<AptisVocabularyStrategyGuide />} />
<Route path="/vocabulary/textbook" element={<HubVocabularyA1Menu user={user} />} />
<Route
  path="/vocabulary/textbook/live"
  element={
    <RequireTeacher user={user}>
      <TextbookVocabLiveBuilder user={user} />
    </RequireTeacher>
  }
/>
<Route
  path="/vocabulary/textbook/mistakes"
  element={
    <VocabMistakeReview
      user={user}
      onBack={() => navigate(getSitePath("/vocabulary/textbook"))}
    />
  }
/>
<Route path="/vocabulary/textbook/:themeId/:activityId" element={<HubVocabularyActivityRunner user={user} />} />
<Route path="/vocabulary/a1" element={<HubVocabularyA1Menu user={user} />} />
<Route path="/vocabulary/a1/:themeId/:activityId" element={<HubVocabularyActivityRunner user={user} />} />
  <Route
    path="/vocabulary/topics"
    element={
      <VocabularyTopics
        isAuthenticated={!!user}
        user={user}
        aptisAccess={linkedAptisAccess}
        demoTopicIds={isLinkedAptisDemoMode ? APTIS_DEMO_ACCESS.vocabulary.topicIds : []}
        demoTopicSetIds={isLinkedAptisDemoMode ? APTIS_DEMO_ACCESS.vocabulary.topicSetIds : {}}
        onSignIn={() => setShowAuth(true)}
      />
    }
  />

<Route
  path="/vocabulary/lab"
  element={
    <AptisFullAccessOnly
      user={user}
      aptisAccess={linkedAptisAccess}
      onSignIn={() => setShowAuth(true)}
      title="Vocab Lab is included with full access"
    >
      {user ? (
        <VocabLab user={user} />
      ) : (
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Vocab Lab</h2>
          <p className="muted">
            Please sign in to use global training and track your progress.
          </p>
          <button className="topbar-btn" onClick={() => setShowAuth(true)}>
            Sign in / Sign up
          </button>
        </div>
      )}
    </AptisFullAccessOnly>
  }
/>

<Route
  path="/vocabulary/exercises"
  element={
    <VocabExerciseTrainer
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
    />
  }
/>

<Route
  path="/vocabulary/synonyms"
  element={
    <SynonymTrainer
      user={user}
      aptisAccess={aptisAccess}
      allowedItemIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.vocabulary.synonymItemIds : []}
      onSignIn={() => setShowAuth(true)}
    />
  }
/>

<Route
  path="/vocabulary/collocations"
  element={<Navigate to="/vocabulary" replace />}
/>

<Route
  path="/vocabulary/collocations/trainer"
  element={
    <AptisFullAccessOnly
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
      title="Collocation Trainer is included with full access"
    >
      <CollocationPrecisionTrainer user={user} />
    </AptisFullAccessOnly>
  }
/>

<Route
  path="/vocabulary/collocations/dash"
  element={
    <AptisFullAccessOnly
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
      title="Collocation Dash is included with full access"
    >
      <>
        <button
          onClick={() => navigate("/vocabulary")}
          className="review-btn"
          style={{ marginBottom: "1rem" }}
        >
          ← Back
        </button>

        <CollocationDash user={user} onRequireSignIn={() => setShowAuth(true)} />
      </>
    </AptisFullAccessOnly>
  }
/>

{/* ——— Writing routes ——— */}
<Route
  path="/writing"
  element={
    isOteSite ? (
      <OteSkillMenu skill="writing" user={user} onRequireSignIn={() => setShowAuth(true)} nativeRoutes />
    ) : (
      <WritingMenu user={user} aptisAccess={aptisAccess} onSignIn={() => setShowAuth(true)} />
    )
  }
/>

{!isOteSite && (
  <Route
    path="/writing/mock-tests/*"
    element={<AptisWritingMockRoutes user={user} onRequireSignIn={() => setShowAuth(true)} />}
  />
)}

<Route
  path="/writing/parts/:partNumber"
  element={
    <WritingPartMenu
      user={user}
      aptisAccess={aptisAccess}
      onSignIn={() => setShowAuth(true)}
    />
  }
/>

<Route
  path="/writing/parts/:partNumber/strategy-guide"
  element={<AptisWritingStrategyGuide />}
/>

<Route
  path="/writing/part1"
  element={
    <>
      <button
        onClick={() => navigate("/writing/parts/1")}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back
      </button>
      <WritingPart1
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        allowedQuestionIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.writing.part1QuestionIds : []}
        onBack={() => navigate("/writing/parts/1")}
      />
    </>
  }
/>

<Route
  path="/writing/part1-guide"
  element={
    <WritingPart1Guide
      user={user}
      onBack={() => navigate("/writing/parts/1")}
      onStartPractice={() => navigate("/writing/part1")}
    />
  }
/>

<Route
  path="/writing/part2"
  element={
    <>
      <button
        onClick={() => navigate("/writing/parts/2")}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back
      </button>
      <WritingPart2
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        allowedTaskIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.writing.part2TaskIds : []}
        onRequireSignIn={() => setShowAuth(true)}
      />
    </>
  }
/>

<Route
  path="/writing/part3"
  element={
    <>
      <button
        onClick={() => navigate("/writing/parts/3")}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back
      </button>
      <WritingPart3
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        allowedTaskIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.writing.part3TaskIds : []}
        onRequireSignIn={() => setShowAuth(true)}
      />
    </>
  }
/>

<Route
  path="/writing/part4"
  element={
    <>
      <button
        onClick={() => navigate("/writing/parts/4")}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back
      </button>
      <WritingPart4Emails
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        allowedTaskIds={isAptisDemoMode ? APTIS_DEMO_ACCESS.writing.part4TaskIds : []}
        onBack={() => navigate("/writing/parts/4")}
        onRequireSignIn={() => setShowAuth(true)}
      />
    </>
  }
/>

<Route
  path="/teacher/writing"
  element={<RequireTeacher user={user}><TeacherWritingResources /></RequireTeacher>}
/>

<Route
  path="/teacher/writing/part2"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <>
        <button className="review-btn" onClick={() => navigate("/teacher/writing?part=2")} style={{ marginBottom: "1rem" }}>← Back to Writing resources</button>
        <WritingPart2
          user={user}
          tasks={APTIS_WRITING_TEACHER_PART2_TASKS}
          heading="Writing – Part 2 Teacher Topics"
          intro={<>Four extra short-form topics for classroom use. Each task keeps the standard editor, assignment and feedback workflow.</>}
          routeBasePath="/teacher/writing/part2"
          showDemoNotice={false}
        />
      </>
    </RequireSignedIn>
  }
/>

<Route
  path="/teacher/writing/part3"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <>
        <button className="review-btn" onClick={() => navigate("/teacher/writing?part=3")} style={{ marginBottom: "1rem" }}>← Back to Writing resources</button>
        <WritingPart3
          user={user}
          tasks={APTIS_WRITING_TEACHER_PART3_TASKS}
          heading="Writing – Part 3 Teacher Topics"
          intro={<>Four extra three-message topics for classroom use. Each task keeps the standard editor, assignment and feedback workflow.</>}
          routeBasePath="/teacher/writing/part3"
          showDemoNotice={false}
        />
      </>
    </RequireSignedIn>
  }
/>

<Route
  path="/teacher/writing/part4"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <>
        <button className="review-btn" onClick={() => navigate("/teacher/writing?part=4")} style={{ marginBottom: "1rem" }}>← Back to Writing resources</button>
        <WritingPart4Emails
          user={user}
          tasks={APTIS_WRITING_TEACHER_PART4_TASKS}
          heading="Writing – Part 4 Teacher Topics"
          intro={<>Four extra two-email topics for classroom use. Each task keeps the standard editor, assignment and feedback workflow.</>}
          routeBasePath="/teacher/writing/part4"
          showDemoNotice={false}
        />
      </>
    </RequireSignedIn>
  }
/>

<Route
  path="/writing/part4-guide"
  element={
    <WritingPart4Guide
      onBack={() => navigate("/writing/parts/4")}
      onOpen={(slug) => {
        if (slug === "register") return navigate("/writing/part4-register");
        if (slug === "practice") return navigate("/writing/part4");
        if (slug === "language-models") return navigate("/writing/part4-language-models");
        // fallback for any future slugs
        navigate(`/writing/p4-${slug}`);
      }}
    />
  }
/>

<Route
  path="/writing/part4-language-models"
  element={<WritingPart4LanguageModels onBack={() => navigate("/writing/parts/4")} />}
/>

<Route
  path="/writing/part4-register"
  element={
    <WritingPart4RegisterGuide
      onBack={() => navigate("/writing/parts/4")}
      onStartPractice={() => navigate("/writing/part4")}
    />
  }
/>

<Route
  path="/writing/part4-register-surgery"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <AptisFullAccessOnly
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        onRequestAccess={() => navigate("/aptis-access")}
        title="Aptis Trainer access required"
        description="Part 4 Register Surgery is available to registered users with Aptis Trainer access."
      >
        <WritingPart4RegisterSurgery onBack={() => navigate("/writing/parts/4")} />
      </AptisFullAccessOnly>
    </RequireSignedIn>
  }
/>

<Route
  path="/writing/part4-error-detective"
  element={<Part4ErrorDetective isTeacher={user?.role === "teacher" || user?.role === "admin"} onBack={() => navigate("/writing/parts/4")} />}
/>

{/* ——— Profile routes ——— */}
<Route
  path="/profile"
  element={
    <Profile
      user={user}
      siteMode={currentSite.id}
      onBack={() => navigate("/")}
      onGoMistakes={() => navigate("/profile/mistakes")}
      onGoGrammarReview={() => navigate("/profile/grammar-review-beta")}
      onGoFavourites={() => navigate("/profile/favourites")}
      onGoVocabMistakes={() => navigate(getSitePath("/profile/vocab-mistakes"))}
      onProfilePhotoChange={syncProfilePhoto}
    />
  }
/>

<Route
  path="/profile/mistakes"
  element={
    <>
      <button
        onClick={() => navigate(siteProfilePath)}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back to profile
      </button>
      <ReviewMistakes />
    </>
  }
/>

<Route
  path="/profile/grammar-review-beta"
  element={<GrammarReviewBeta user={user} />}
/>

<Route
  path="/profile/favourites"
  element={
    <>
      <button
        onClick={() => navigate(siteProfilePath)}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back to profile
      </button>
      <ReviewFavourites />
    </>
  }
/>

<Route
  path="/profile/vocab-mistakes"
  element={
    <>
      <button
        onClick={() => navigate(siteProfilePath)}
        className="review-btn"
        style={{ marginBottom: "1rem" }}
      >
        ← Back to profile
      </button>
      <VocabMistakeReview
        user={user}
        onBack={() => navigate(siteProfilePath)}
      />
    </>
  }
/>


<Route
  path="/teacher-tools"
  element={
    user ? <TeacherTools user={user} /> : <p className="muted">Please log in.</p>
  }
/>
<Route path="/teacher-resources" element={<TeacherResources user={user} />} />
<Route path="/teacher-resources/aptis-grammar" element={<RequireTeacher user={user}><TeacherAptisGrammarLiveBuilder key={user?.uid} user={user} /></RequireTeacher>} />
<Route path="/teacher-resources/reading-part4-saving-smells" element={<RequireTeacher user={user}><ReadingPart4FirstPassLesson /></RequireTeacher>} />
<Route
  path="/teacher-resources/grammar-vocabulary-mistakes"
  element={
    <RequireTeacher user={user}>
      <TeacherAptisGrammarVocabularyReview user={user} />
    </RequireTeacher>
  }
/>
<Route path="/teacher/transcription" element={<RequireTeacher user={user}><TeacherTranscription key={user?.uid} user={user} /></RequireTeacher>} />
<Route
  path="/admin"
  element={<AdminDashboard user={user} />}
/>

<Route
  path="/admin/activity"
  element={<AdminActivityLog user={user} />}
/>

<Route path="/admin/activity-charts" element={<AdminActivityCharts user={user} />} />
<Route path="/admin/activity-insights" element={<AdminActivityInsights user={user} />} />
<Route path="/admin/model-lab" element={<AdminAiModelLab user={user} />} />

<Route
  path="/my-students"
  element={
    <MyStudents
      user={user}
      onReadSubmissionKeysChange={updateTeacherReadSubmissionKeys}
      onUnreadCountAdjust={adjustTeacherUnreadCount}
      onUnreadCountChange={syncTeacherUnreadCount}
    />
  }
/>

<Route
  path="/teacher/course-test-report/:sessionId/:attemptId"
  element={<TeacherCourseTestPrintableReport user={user} />}
/>

<Route path="/live/join" element={<LiveGameJoin />} />
<Route path="/live/host/:gameId" element={<LiveGameHost />} />
<Route path="/live/play/:gameId" element={<LiveGamePlayer />} />
<Route path="/live/collocations/setup" element={<RequireTeacher user={user}><CollocationTeamLiveSetup user={user} /></RequireTeacher>} />
<Route path="/live/collocations/host/:gameId" element={<RequireTeacher user={user}><CollocationTeamLiveHost /></RequireTeacher>} />
<Route path="/live/collocations/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><CollocationTeamLivePlayer /></RequireSignedIn>} />
<Route path="/live/textbook-vocabulary/host/:gameId" element={<RequireTeacher user={user}><TextbookVocabLiveHost /></RequireTeacher>} />
<Route path="/live/textbook-vocabulary/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><TextbookVocabLivePlayer /></RequireSignedIn>} />
<Route path="/live/aptis-grammar/host/:gameId" element={<RequireTeacher user={user}><TextbookVocabLiveHost subject="grammar" /></RequireTeacher>} />
<Route path="/live/aptis-grammar/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><TextbookVocabLivePlayer subject="grammar" /></RequireSignedIn>} />
<Route path="/live/option-jury/host/:gameId" element={<OteOptionJuryHost user={user} />} />
<Route path="/live/option-jury/play/:gameId" element={<OteOptionJuryPlayer />} />
<Route path="/live/part4-evidence/host/:gameId" element={<RequireTeacher user={user}><OteReadingPart4EvidenceLiveHost user={user} /></RequireTeacher>} />
<Route path="/live/part4-evidence/play/:gameId" element={<OteReadingPart4EvidenceLivePlayer />} />
<Route path="/live/ote-listening/host/:gameId" element={<RequireTeacher user={user}><OteListeningLiveHost user={user} /></RequireTeacher>} />
<Route path="/live/ote-listening/play/:gameId" element={<OteListeningLivePlayer />} />
<Route path="/live/ote-listening-strategy/host/:gameId" element={<RequireTeacher user={user}><OteListeningPart2StrategyLiveHost user={user} /></RequireTeacher>} />
<Route path="/live/ote-listening-strategy/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><OteListeningPart2StrategyLivePlayer /></RequireSignedIn>} />
<Route path="/live/ote-reading-part2/host/:gameId" element={<RequireTeacher user={user}><OteAdvancedReadingPart2LiveHost user={user} /></RequireTeacher>} />
<Route path="/live/ote-reading-part2/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><OteAdvancedReadingPart2LivePlayer /></RequireSignedIn>} />
<Route path="/live/ote-reading-part2-paragraph/host/:gameId" element={<RequireTeacher user={user}><OteAdvancedReadingPart2ParagraphLiveHost user={user} /></RequireTeacher>} />
<Route path="/live/ote-reading-part2-paragraph/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><OteAdvancedReadingPart2ParagraphLivePlayer /></RequireSignedIn>} />
<Route path="/live/aptis-listening-part2/host/:gameId" element={<RequireTeacher user={user}><AptisListeningPart2LiveHost user={user} /></RequireTeacher>} />
<Route path="/live/aptis-listening-part2/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><AptisListeningPart2LivePlayer /></RequireSignedIn>} />
<Route path="/live/aptis-listening-part3/host/:gameId" element={<RequireTeacher user={user}><AptisListeningPart3LiveHost user={user} /></RequireTeacher>} />
<Route path="/live/aptis-listening-part3/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><AptisListeningPart3LivePlayer /></RequireSignedIn>} />
<Route path="/live/aptis-listening-strategy/host/:gameId" element={<RequireTeacher user={user}><AptisListeningPart3StrategyLiveHost user={user} /></RequireTeacher>} />
<Route path="/live/aptis-listening-strategy/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><AptisListeningPart3StrategyLivePlayer /></RequireSignedIn>} />
<Route path="/live/aptis-listening-part4/host/:gameId" element={<RequireTeacher user={user}><AptisListeningPart4LiveHost user={user} /></RequireTeacher>} />
<Route path="/live/aptis-listening-part4/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><AptisListeningPart4LivePlayer /></RequireSignedIn>} />
<Route path="/live/cohesion-challenge/host/:gameId" element={<RequireTeacher user={user}><OteCohesionChallengeLiveHost user={user} /></RequireTeacher>} />
<Route path="/live/cohesion-challenge/play/:gameId" element={<OteCohesionChallengeLivePlayer />} />
<Route path="/live/free-things-lesson/host/:gameId" element={<RequireTeacher user={user}><OteFreeThingsLessonLiveHost user={user} /></RequireTeacher>} />
<Route path="/live/free-things-lesson/play/:gameId" element={<OteFreeThingsLessonLivePlayer />} />
<Route path="/live/aptis-writing/host/:gameId" element={<RequireTeacher user={user}><AptisWritingLiveHost user={user} /></RequireTeacher>} />
<Route path="/live/aptis-writing/play/:gameId" element={<AptisWritingLivePlayer />} />
<Route path="/live/register-surgery/host/:gameId" element={<RequireTeacher user={user}><AptisRegisterSurgeryLiveHost user={user} /></RequireTeacher>} />
<Route path="/live/error-detective/host/:gameId" element={<RequireTeacher user={user}><AptisPart4ErrorDetectiveLiveHost user={user} /></RequireTeacher>} />
<Route path="/live/aptis-reading-part1/host/:gameId" element={<RequireTeacher user={user}><ReadingPart1LiveHost user={user} /></RequireTeacher>} />
<Route path="/live/aptis-reading-part1/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><ReadingPart1LivePlayer /></RequireSignedIn>} />
<Route path="/live/aptis-reading-part2/host/:gameId" element={<RequireTeacher user={user}><ReadingPart2LiveHost user={user} /></RequireTeacher>} />
<Route path="/live/aptis-reading-part2/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><ReadingPart2LivePlayer /></RequireSignedIn>} />
<Route path="/live/aptis-reading-part3/host/:gameId" element={<RequireTeacher user={user}><ReadingPart3LiveHost user={user} /></RequireTeacher>} />
<Route path="/live/aptis-reading-part3/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><ReadingPart3LivePlayer /></RequireSignedIn>} />
<Route path="/live/aptis-reading-part4/host/:gameId" element={<RequireTeacher user={user}><ReadingPart4LiveHost user={user} /></RequireTeacher>} />
<Route path="/live/aptis-reading-part4/play/:gameId" element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><ReadingPart4LivePlayer /></RequireSignedIn>} />
<Route
  path="/live/register-surgery/play/:gameId"
  element={
    <RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}>
      <AptisFullAccessOnly
        user={user}
        aptisAccess={aptisAccess}
        onSignIn={() => setShowAuth(true)}
        onRequestAccess={() => navigate("/aptis-access")}
        title="Aptis Trainer access required"
        description="Live Register Surgery is available to registered users with Aptis Trainer access."
      >
        <AptisRegisterSurgeryLivePlayer />
      </AptisFullAccessOnly>
    </RequireSignedIn>
  }
/>
<Route
  path="/live/error-detective/play/:gameId"
  element={<RequireSignedIn user={user} onSignIn={() => setShowAuth(true)}><AptisPart4ErrorDetectiveLivePlayer /></RequireSignedIn>}
/>

<Route
  path="/grammar-sets/:setId"
  element={<GrammarSetRunner user={user} />}
/>

<Route
  path="/use-of-english/custom/:setId"
  element={<UseOfEnglishCustomQuizRunner user={user} />}
/>

<Route
  path="/course-pack"
  element={
    user?.courseAccess?.["seif-pack-v1"] ? (
      <CoursePackViewer />
    ) : (
      <p className="muted" style={{ padding: "1rem" }}>
        You don’t have access to the course pack yet.
      </p>
    )
  }
/>
<Route
  path="/pack-key"
  element={
    user?.courseAccess?.["seif-pack-v1"] ? (
      <PackKeyLanding />
    ) : (
      <p className="muted" style={{ padding: "1rem" }}>
        You don’t have access to the pack key yet.
      </p>
    )
  }
/>

<Route
  path="/pack-key/core-grammar"
  element={
    user?.courseAccess?.["seif-pack-v1"] ? (
      <CoreGrammarKey />
    ) : (
      <p className="muted" style={{ padding: "1rem" }}>
        You don’t have access to the pack key yet.
      </p>
    )
  }
/>

<Route
  path="/pack-key/core-vocabulary"
  element={
    user?.courseAccess?.["seif-pack-v1"] ? (
      <CoreVocabularyKey />
    ) : (
      <p className="muted" style={{ padding: "1rem" }}>
        You don’t have access to the pack key yet.
      </p>
    )
  }
/>

<Route
  path="/pack-key/reading-part-1"
  element={
    user?.courseAccess?.["seif-pack-v1"] ? (
      <ReadingPart1Key />
    ) : (
      <p className="muted" style={{ padding: "1rem" }}>
        You don’t have access to the pack key yet.
      </p>
    )
  }
/>

<Route
  path="/pack-key/reading-part-2"
  element={
    user?.courseAccess?.["seif-pack-v1"]
      ? <ReadingPart2Key />
      : <p className="muted" style={{ padding: "1rem" }}>
          You don’t have access to the pack key yet.
        </p>
  }
/>

<Route
  path="/pack-key/reading-part-3"
  element={
    user?.courseAccess?.["seif-pack-v1"] ? (
      <ReadingPart3Key />
    ) : (
      <p className="muted" style={{ padding: "1rem" }}>
        You don’t have access to the pack key yet.
      </p>
    )
  }
/>

<Route
  path="/pack-key/reading-part-4"
  element={
    user?.courseAccess?.["seif-pack-v1"] ? (
      <ReadingPart4Key />
    ) : (
      <p className="muted" style={{ padding: "1rem" }}>
        You don’t have access to the pack key yet.
      </p>
    )
  }
/>

<Route
  path="/pack-key/speaking-part-1"
  element={
    user?.courseAccess?.["seif-pack-v1"]
      ? <SpeakingPart1Key />
      : <p className="muted" style={{ padding: "1rem" }}>
          You don’t have access to the pack key yet.
        </p>
  }
/>

<Route
  path="/pack-key/speaking-part-2"
  element={
    user?.courseAccess?.["seif-pack-v1"] ? (
      <SpeakingPart2Key />
    ) : (
      <p className="muted" style={{ padding: "1rem" }}>
        You don’t have access to the pack key yet.
      </p>
    )
  }
/>

<Route
  path="/pack-key/speaking-part-3"
  element={
    user?.courseAccess?.["seif-pack-v1"] ? (
      <SpeakingPart3Key />
    ) : (
      <p className="muted" style={{ padding: "1rem" }}>
        You don’t have access to the pack key yet.
      </p>
    )
  }
/>


<Route
  path="/teacher/student/:studentId"
  element={<TeacherStudentProfile user={user} />}
/>
<Route path="/privacy" element={<PrivacyPolicy />} />

<Route
  path="/*"
  element={
      <>
        {view === 'menu' && (
          isSeifHubSite ? (
            <HubLanding
              user={user}
              hasAccess={hasSeifHubAccess}
              onSignIn={() => setShowAuth(true)}
            />
          ) : (
            isOteSite ? (
              <OteDashboard
                user={user}
                nativeRoutes={isOteSite}
              />
            ) : (
              <MainMenu
                onSelect={(next) => setView(next)}
                user={user}
                aptisAccess={aptisAccess}
                onSignIn={() => setShowAuth(true)}
              />
            )
          )
        )}

        {view === 'grammar' && <GrammarPage aptisAccess={linkedAptisAccess} />}

        {view === 'mistakes' && (
          <>
            <button
              onClick={() => setView('grammar')}
              className="review-btn"
              style={{ marginBottom: '1rem' }}
            >
              ← Back
            </button>
            <ReviewMistakes />
          </>
        )}

        {view === 'favourites' && (
          <>
            <button
              onClick={() => setView('grammar')}
              className="review-btn"
              style={{ marginBottom: '1rem' }}
            >
              ← Back
            </button>
            <ReviewFavourites />
          </>
        )}

        {view === 'writingMenu' && (
          <WritingMenu
            onSelect={(part) => setView(`writing_${part}`)}
            onBack={() => setView('menu')}
          />
        )}

        {view === "writing_part1" && (
          <WritingPart1
            onBack={() => setView("writingMenu")}
            user={user}
          />
        )}

        {view === "writing_part1Guide" && (
          <WritingPart1Guide
            user={user}
            onBack={() => setView("writingMenu")}
            onStartPractice={() => setView("writing_part1")}
          />
        )}

        {view === "writing_part4" && (
          <WritingPart4Emails
            user={user}
            onBack={() => setView("writingMenu")}
          />
        )}

        {view === "writing_part4Guide" && (
          <WritingPart4Guide
            onBack={() => setView("writingMenu")}
            onOpen={(slug) => {
              if (slug === "register") return setView("writing_p4-register");
              if (slug === "practice") return setView("writing_part4");
              setView(`writing_p4-${slug}`);
            }}
          />
        )}

        {view === "writing_p4-register" && (
          <WritingPart4RegisterGuide
            onBack={() => setView("writing_part4Guide")}
            onStartPractice={() => setView("writing_part4")}
          />
        )}

        {view === 'readingMenu' && (
          <ReadingMenu
            onSelect={(next) => setView(next)}
            onBack={() => setView('menu')}
          />
        )}

        {view === 'readingGuide' && (
          <>
            <button
              onClick={() => setView('readingMenu')}
              className="review-btn"
              style={{ marginBottom: '1rem' }}
            >
              ← Back
            </button>
            <ReadingGuide />
          </>
        )}

        {view === 'reading' && (
          <>
            <button
              onClick={() => setView('readingMenu')}
              className="review-btn"
              style={{ marginBottom: '1rem' }}
            >
              ← Back
            </button>
            <AptisPart2Reorder
              user={user}
              onRequireSignIn={() => setShowAuth(true)}
            />
          </>
        )}

        {view === 'readingPart3' && (
          <>
            <button
              onClick={() => setView('readingMenu')}
              className="review-btn"
              style={{ marginBottom: '1rem' }}
            >
              ← Back
            </button>

            <AptisPart3Matching
              user={user}
              onRequireSignIn={() => setShowAuth(true)}
            />
          </>
        )}

        {view === 'speakingMenu' && (
          <SpeakingMenu
            onBack={() => setView('menu')}
            onSelect={(key) => {
              if (key === 'part1') setView('speakingPart1');
              if (key === 'part2') setView('speakingPart2');
              if (key === 'part3') setView('speakingPart3');
              if (key === 'part4') setView('speakingPart4');
            }}
          />
        )}

        {view === 'speakingPart1' && (
          <SpeakingPart1
            user={user}
            speakSeconds={30}
          />
        )}

        {view === 'speakingPart2' && (
          <SpeakingPart2
            onBack={() => setView('speakingMenu')}
            user={user}
            onRequireSignIn={() => setView('menu')}
            headerActions={
              <TeacherExtrasButton
                user={user}
                to="/speaking/part2-secret"
                label="Extra Part 2 tasks"
              />
            }
          />
        )}

        {view === 'speakingPart3' && (
          <SpeakingPart3
            user={user}
            headerActions={
              <TeacherExtrasButton
                user={user}
                to="/speaking/part3-custom"
                label="Extra Part 3 tasks"
              />
            }
          />
        )}

        {view === 'speakingPart4' && (
          <SpeakingPart4
            user={user}
            headerActions={
              <TeacherExtrasButton
                user={user}
                to="/speaking/part4-extra"
                label="Extra Part 4 tasks"
              />
            }
          />
        )}

        {view === "vocabularyMenu" && (
          <VocabularyMenu
            onSelect={(section) => setView(section)}
            onBack={() => setView("menu")}
          />
        )}

        {view === "vocabTopics" && (
          <VocabularyTopics
            onBack={() => setView("vocabularyMenu")}
            isAuthenticated={!!user}
            user={user}
            aptisAccess={linkedAptisAccess}
            demoTopicIds={isLinkedAptisDemoMode ? APTIS_DEMO_ACCESS.vocabulary.topicIds : []}
            demoTopicSetIds={isLinkedAptisDemoMode ? APTIS_DEMO_ACCESS.vocabulary.topicSetIds : {}}
            onSignIn={() => setShowAuth(true)}
          />
        )}

        {view === 'profile' && (
          <Profile
            user={user}
            siteMode={currentSite.id}
            onBack={() => setView('menu')}
            onGoMistakes={() => setView('mistakes')}
            onGoFavourites={() => setView('favourites')}
            onProfilePhotoChange={syncProfilePhoto}
          />
        )}
      </>
    }
  />
    </>
  )}
</Routes>

{/* Footer stays visible on normal app routes */}
{!isExamRoute && <Footer />}


  </div>
</div>

  )
}
