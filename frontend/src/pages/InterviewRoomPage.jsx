import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import Editor from "@monaco-editor/react";
import {
  Mic, MicOff, Camera, Play, CheckCircle2, RotateCcw, AlertTriangle, Sparkles, Code2, Volume2, ArrowRight, ShieldAlert, Award, LogOut, X, Users, Share2, MessageSquare, Send, Copy, Check, HelpCircle, ChevronDown, ChevronUp
} from "lucide-react";
import toast from "react-hot-toast";

import axiosClient from "../api/axiosClient";
import RobotAvatar3D from "../components/RobotAvatar3D";
import { useMediaRecorder } from "../hooks/useMediaRecorder";
import { useFaceDetection } from "../hooks/useFaceDetection";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { processEmotionSamples } from "../utils/emotionAggregator";
import { analyzeSpeechFluency } from "../utils/speechAnalyzer";
import { socket } from "../socket.js";

const STARTER_CODES = {
  javascript: `// Write your JavaScript solution here
function solution() {
  console.log("Executing solution...");
}
solution();`,
  python: `# Write your Python solution here
def solution():
    print("Executing solution...")

solution()`,
  cpp: `// Write your C++ solution here
#include <iostream>
using namespace std;

int main() {
    cout << "Executing solution..." << endl;
    return 0;
} `,
  java: `// Write your Java solution here
public class Main {
    public static void main(String[] args) {
        System.out.println("Executing solution...");
    }
}`
};

export default function InterviewRoomPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const videoRef = useRef(null);

  const [interview, setInterview] = useState(null);
  const [currentQuestionObj, setCurrentQuestionObj] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [loadingQuestion, setLoadingQuestion] = useState(true);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [ending, setEnding] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  // Technical Monaco Code Editor state
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(STARTER_CODES.javascript);
  const [executingCode, setExecutingCode] = useState(false);
  const [codeOutput, setCodeOutput] = useState("");

  // AI Copilot Hint state
  const [hintText, setHintText] = useState("");
  const [loadingHint, setLoadingHint] = useState(false);

  // Two-Way AI Conversation state
  const [showClarifyPanel, setShowClarifyPanel] = useState(false);
  const [clarifyInput, setClarifyInput] = useState("");
  const [clarifyHistory, setClarifyHistory] = useState([]);
  const [loadingClarify, setLoadingClarify] = useState(false);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const clarifyScrollRef = useRef(null);
  // Socket.io Real-Time Peer Room state
  const [peerConnectedCount, setPeerConnectedCount] = useState(1);
  const [peerMessages, setPeerMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [showChatDrawer, setShowChatDrawer] = useState(false);

  const isRemoteEdit = useRef(false);

  useEffect(() => {
    socket.connect();
    socket.emit("join_room", { roomId: id, userName: "Candidate User", userRole: "Candidate" });

    socket.on("room_users_updated", ({ userCount }) => {
      setPeerConnectedCount(userCount);
    });

    socket.on("peer_joined", ({ userName }) => {
      toast.success(`👥 ${userName} joined your live collaborative room!`);
    });

    socket.on("peer_left", ({ userName }) => {
      toast.error(`👥 ${userName} left the room.`);
    });

    socket.on("code_update", ({ code: newCode }) => {
      isRemoteEdit.current = true;
      setCode(newCode);
    });

    socket.on("language_update", ({ language: newLang }) => {
      setLanguage(newLang);
    });

    socket.on("receive_peer_message", (msg) => {
      setPeerMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off("room_users_updated");
      socket.off("peer_joined");
      socket.off("peer_left");
      socket.off("code_update");
      socket.off("language_update");
      socket.off("receive_peer_message");
      socket.disconnect();
    };
  }, [id]);

  const handleCodeChange = (newCode) => {
    setCode(newCode);
    if (!isRemoteEdit.current) {
      socket.emit("code_change", { roomId: id, code: newCode });
    }
    isRemoteEdit.current = false;
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    setCode(STARTER_CODES[newLang] || STARTER_CODES.javascript);
    socket.emit("language_change", { roomId: id, language: newLang });
  };

  const handleSendChatMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    socket.emit("send_peer_message", {
      roomId: id,
      sender: "Candidate",
      message: chatInput,
    });
    setChatInput("");
  };

  const handleCopyInviteLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("🔗 Peer invite link copied! Send to your friend or recruiter.");
  };

  const handleRequestHint = async () => {
    setLoadingHint(true);
    try {
      const res = await axiosClient.post(`/interviews/${id}/hint`, { codeSnippet: code });
      setHintText(res.data.hint || "Think about optimal time complexity and data structures.");
      toast.success("AI Copilot Hint unlocked (-5 pts)");
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch hint");
    } finally {
      setLoadingHint(false);
    }
  };

  // Two-Way Conversational AI: send user query, receive AI reply + optional voice
  const speakAIResponse = (text) => {
    if (!("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    utter.pitch = 1.05;
    // Prefer a natural-sounding voice
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha")
    );
    if (preferred) utter.voice = preferred;
    setAiSpeaking(true);
    utter.onend = () => setAiSpeaking(false);
    utter.onerror = () => setAiSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const handleClarify = async (e) => {
    e?.preventDefault();
    const query = clarifyInput.trim();
    if (!query || loadingClarify) return;

    // Append user message immediately
    const userMsg = { role: "user", text: query, ts: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
    setClarifyHistory((prev) => [...prev, userMsg]);
    setClarifyInput("");
    setLoadingClarify(true);

    try {
      const res = await axiosClient.post(`/interviews/${id}/clarify`, {
        userQuery: query,
        conversationHistory: clarifyHistory,
      });

      const aiText = res.data.response || "I understand your question! Let me think...";
      const aiMsg = { role: "ai", text: aiText, ts: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
      setClarifyHistory((prev) => [...prev, aiMsg]);

      // Auto-speak AI response
      speakAIResponse(aiText);

      // Scroll to bottom of chat
      setTimeout(() => {
        clarifyScrollRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err) {
      console.error(err);
      const errMsg = { role: "ai", text: "Sorry, I had trouble processing that. Could you rephrase your question?", ts: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
      setClarifyHistory((prev) => [...prev, errMsg]);
    } finally {
      setLoadingClarify(false);
    }
  };

  // Also allow mic input for clarification query
  const handleClarifyVoiceInput = () => {
    if (listening) {
      stopListening();
      setClarifyInput(transcript || clarifyInput);
    } else {
      resetTranscript();
      startListening();
    }
  };

  const { stream, error: mediaError, startMedia } = useMediaRecorder(videoRef);
  const { modelsLoaded, emotionSamples, currentEmotions, startDetection, stopDetection } = useFaceDetection(videoRef);
  const { transcript, listening, startListening, stopListening, resetTranscript } = useSpeechRecognition();

  const [questionStartTime, setQuestionStartTime] = useState(Date.now());

  useEffect(() => {
    startMedia();
    fetchInterviewDetails();

    return () => {
      stopListening();
      stopDetection();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (modelsLoaded && stream) {
      startDetection();
    }
  }, [modelsLoaded, stream, startDetection]);

  // Speak AI question via SpeechSynthesis API
  const speakQuestion = (text) => {
    if ('speechSynthesis' in window && text) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const fetchInterviewDetails = async () => {
    try {
      const res = await axiosClient.get(`/interviews/${id}`);
      const data = res.data.interview || res.data;
      setInterview(data);
      if (data.questions?.length > 0) {
        setTotalQuestions(data.questions.length);
      } else if (data.questionCount) {
        setTotalQuestions(data.questionCount);
      }
      await fetchNextQuestion();
    } catch (err) {
      console.error(err);
      toast.error("Failed to load interview details");
    }
  };

  const fetchNextQuestion = async () => {
    setLoadingQuestion(true);
    setQuestionStartTime(Date.now());

    try {
      const res = await axiosClient.get(`/interviews/${id}/next-question`);

      if (res.data.completed) {
        toast.success("Interview Finished! Synthesizing performance report...");
        await confirmExitAndGenerateReport();
        return;
      }

      const qObj = res.data.question;
      setCurrentQuestionObj(qObj);
      setQuestionIndex(res.data.currentQuestion ?? 0);
      setTotalQuestions(res.data.totalQuestions || 5);

      // Reset speech & code editors & hint state
      resetTranscript();
      setCode(STARTER_CODES[language] || STARTER_CODES.javascript);
      setCodeOutput("");
      setHintText("");

      // Read question aloud
      if (qObj?.question) {
        speakQuestion(qObj.question);
      }

      startListening();
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch next question");
    } finally {
      setLoadingQuestion(false);
    }
  };

  // Run code using Piston API
  const handleExecuteCode = async () => {
    if (!code.trim()) return toast.error("Please enter code to execute.");
    setExecutingCode(true);
    setCodeOutput("Compiling and executing code on Piston sandbox...");

    try {
      const langMap = { javascript: "js", python: "python", cpp: "c++", java: "java" };
      const res = await fetch("https://emkc.org/api/v2/piston/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: langMap[language] || "js",
          version: "*",
          files: [{ content: code }],
        }),
      });

      const data = await res.json();
      if (data.run) {
        setCodeOutput(data.run.output || "Code executed successfully with 0 output.");
        toast.success("Code Execution Complete");
      } else {
        setCodeOutput("Execution Error: " + (data.message || "Failed to run code."));
      }
    } catch (err) {
      console.error(err);
      setCodeOutput("Piston API Error: Unable to reach code execution server.");
    } finally {
      setExecutingCode(false);
    }
  };

  const handleSubmitAnswer = async () => {
    stopListening();
    setSubmittingAnswer(true);

    const isTechnical = currentQuestionObj?.category === "Technical";
    const answerText = transcript.trim() || (isTechnical ? "Code solution provided in Monaco Editor." : "Verbal response provided.");

    const durationSec = Math.max(5, Math.round((Date.now() - questionStartTime) / 1000));
    const speechMetrics = analyzeSpeechFluency(transcript, durationSec);
    const emotionMetrics = processEmotionSamples(emotionSamples);

    try {
      const res = await axiosClient.post(`/interviews/${id}/answer`, {
        answer: answerText,
        emotion: emotionMetrics.dominantEmotion,
        fluencyScore: speechMetrics.fluencyScore,
        timeTaken: durationSec,
        codeSnippet: isTechnical ? code : "",
      });

      if (res.data.evaluation?.score !== undefined) {
        toast.success(`Answer Evaluated! Score: ${res.data.evaluation.score}/100`);
      } else {
        toast.success("Answer Submitted");
      }

      await fetchNextQuestion();
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit answer");
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const confirmExitAndGenerateReport = async () => {
    setEnding(true);
    stopListening();
    stopDetection();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const emotionMetrics = processEmotionSamples(emotionSamples);
    const speechMetrics = analyzeSpeechFluency(transcript, 60);

    // Step 1: Mark interview ended in backend
    try {
      await axiosClient.put(`/interviews/${id}/end`);
    } catch (endErr) {
      console.warn("Notice: End interview API returned fallback status:", endErr?.message);
    }

    // Step 2: Generate Report in backend
    try {
      await axiosClient.post(`/reports/${id}`, {
        wpm: speechMetrics.wpm || 135,
        fillerWordCount: speechMetrics.fillerWordCount || 2,
        dominantEmotion: emotionMetrics.dominantEmotion,
        confidenceScore: emotionMetrics.confidenceScore,
      });
    } catch (repErr) {
      console.warn("Notice: Report creation fallback:", repErr?.message);
    }

    // Step 3: Always navigate smoothly to Report Page
    toast.success("Session finished! Opening evaluation report...");
    navigate(`/report/${id}`);
  };

  const speechStats = analyzeSpeechFluency(transcript);
  const emotionStats = processEmotionSamples(emotionSamples);
  const isTechnicalQuestion = currentQuestionObj?.category === "Technical";
  const progressPercent = Math.min(100, Math.round(((questionIndex + 1) / (totalQuestions || 1)) * 100));

  return (
    <div className="min-h-screen p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6 relative">
      {/* Dynamic Progress Bar Top Line */}
      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-white/5">
        <div
          className="bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 h-full transition-all duration-500 shadow-lg shadow-indigo-500/40"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Exit Confirmation Modal */}
      {showExitModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl max-w-md w-full border border-indigo-500/30 space-y-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setShowExitModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-xl bg-slate-900/60"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-rose-500/15 text-rose-400 border border-rose-500/30">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Exit Mock Interview?</h3>
                <p className="text-xs text-slate-400">Current progress: Question {questionIndex + 1} of {totalQuestions}</p>
              </div>
            </div>

            <p className="text-sm text-slate-300 bg-slate-900/60 p-4 rounded-xl border border-white/5">
              Exiting now will conclude your session. An AI analytics report will be generated immediately based on your answers completed so far.
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowExitModal(false)}
                className="flex-1 py-3 rounded-xl glass-card text-xs font-bold text-slate-300 hover:text-white"
              >
                Resume Session
              </button>

              <button
                onClick={confirmExitAndGenerateReport}
                disabled={ending}
                className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2"
              >
                {ending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogOut className="w-4 h-4" />
                    <span>Exit & View Report</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <div className="glass-panel p-4 sm:px-6 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-600/25 text-indigo-400 border border-indigo-500/30">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              <span>{interview?.role || "Technical"} Mock Interview</span>
              <span className="badge-indigo">
                Question {questionIndex + 1} of {totalQuestions}
              </span>
            </h1>
            <p className="text-xs text-slate-400">Targeting: {interview?.jobDescription ? "Custom JD Requirements" : "General Standards"}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopyInviteLink}
            className="px-3.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-lg shadow-indigo-600/20"
            title="Copy peer invite link"
          >
            <Users className="w-4 h-4 text-indigo-400" />
            <span>Invite Peer ({peerConnectedCount})</span>
          </button>

          <button
            onClick={() => setShowChatDrawer(!showChatDrawer)}
            className="px-3.5 py-2 rounded-xl glass-card text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 relative"
            title="Peer Real-time Chat & Feedback"
          >
            <MessageSquare className="w-4 h-4 text-cyan-400" />
            <span>Peer Chat</span>
            {peerMessages.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping absolute -top-0.5 -right-0.5" />
            )}
          </button>

          <button
            onClick={() => speakQuestion(currentQuestionObj?.question)}
            className="px-3.5 py-2 rounded-xl glass-card text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5"
            title="Read Question Aloud"
          >
            <Volume2 className="w-4 h-4 text-cyan-400" />
            <span>Read Question</span>
          </button>

          <button
            onClick={() => setShowExitModal(true)}
            disabled={ending}
            className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Exit Session</span>
          </button>
        </div>
      </div>

      {mediaError && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{mediaError}</span>
        </div>
      )}

      {/* Main Grid: Left Video & 3D Avatar | Right Question & Answer Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Video Scanner & 3D Reactive Avatar */}
        <div className="lg:col-span-4 space-y-6">
          {/* Live Webcam with Facial Emotion Scanner */}
          <div className="glass-panel p-4 rounded-3xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-purple-400" /> Live Webcam AI Scanner
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                modelsLoaded ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
              }`}>
                {modelsLoaded ? `Face ML Active (${emotionSamples.length})` : "Loading ML..."}
              </span>
            </div>

            <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-900 border border-white/10">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover transform -scale-x-100"
              />

              {/* Emotion Overlay Meter */}
              <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/10 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Dominant Emotion</span>
                  <span className="font-bold text-white">{emotionStats.dominantEmotion}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Confidence</span>
                  <span className="font-bold text-emerald-400">{emotionStats.confidenceScore}%</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Nervousness</span>
                  <span className="font-bold text-amber-400">{emotionStats.nervousnessScore}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3D Reactive Core Avatar */}
          <div className="glass-panel p-4 rounded-3xl relative h-[260px] flex flex-col">
            <div className="flex items-center justify-between mb-2 z-10">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-400" /> 3D AI Interviewer Core
              </span>
              <span className="text-[10px] text-purple-300 font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30">
                {listening ? "Listening..." : loadingQuestion ? "Thinking..." : "Interactive AI"}
              </span>
            </div>

            <div className="flex-1 rounded-2xl overflow-hidden bg-slate-950/50">
              <Canvas camera={{ position: [0, 0, 5] }}>
                <ambientLight intensity={0.9} />
                <pointLight position={[5, 5, 5]} />
                <RobotAvatar3D speaking={listening || loadingQuestion} />
              </Canvas>
            </div>
          </div>

          {/* Speech Fluency Real-time Dashboard */}
          <div className="glass-panel p-4 rounded-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Mic className="w-4 h-4 text-emerald-400" /> Real-Time Speech Analytics
            </span>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="block text-[10px] text-slate-400 uppercase">WPM Speed</span>
                <span className="text-lg font-extrabold text-cyan-300">{speechStats.wpm}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="block text-[10px] text-slate-400 uppercase">Filler Words</span>
                <span className="text-lg font-extrabold text-rose-400">{speechStats.fillerWordCount}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="block text-[10px] text-slate-400 uppercase">Fluency</span>
                <span className="text-lg font-extrabold text-emerald-400">{speechStats.fluencyScore}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Question Display, Monaco Code Editor / Speech Transcript, and Controls */}
        <div className="lg:col-span-8 space-y-6">
          {/* Question Card */}
          <div className="glass-panel p-6 rounded-3xl relative border border-indigo-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge-indigo">
                  {currentQuestionObj?.category || "General"}
                </span>
                <span className="px-3 py-1 rounded-lg bg-slate-800/80 border border-white/10 text-slate-300 text-xs font-semibold">
                  Difficulty: {currentQuestionObj?.difficulty || "Medium"}
                </span>
                {currentQuestionObj?.isFollowUp && (
                  <span className="badge-rose animate-pulse flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-rose-400" /> Dynamic AI Follow-Up Challenge
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleRequestHint}
                  disabled={loadingHint}
                  className="px-3 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
                  title="Request a directional hint from Gemini AI (-5 pts penalty)"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{loadingHint ? "Fetching Hint..." : "AI Copilot Hint (-5 pts)"}</span>
                </button>

                <span className="text-xs text-slate-400 font-bold">Step {questionIndex + 1} of {totalQuestions}</span>
              </div>
            </div>

            {loadingQuestion ? (
              <div className="py-8 flex items-center justify-center gap-3 text-slate-400">
                <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                <span>Loading question with Gemini AI...</span>
              </div>
            ) : (
              <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                {currentQuestionObj?.question}
              </h2>
            )}

            {/* Hint Box if Unlocked */}
            {hintText && (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2 animate-in fade-in duration-200">
                <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold uppercase tracking-wider block text-[10px] text-amber-400">AI Copilot Directional Nudge (-5 pts)</span>
                  <p>{hintText}</p>
                </div>
              </div>
            )}
          </div>

          {/* ════════════════════════════════════════════════════
              Two-Way AI Conversation Panel
              Candidate can ask doubts / request clarification
              AI responds in text + voice in real-time
          ════════════════════════════════════════════════════ */}
          <div className="glass-panel rounded-3xl overflow-hidden">
            {/* Panel Header — always visible */}
            <button
              onClick={() => setShowClarifyPanel(!showClarifyPanel)}
              className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className={`p-1.5 rounded-lg ${showClarifyPanel ? "bg-violet-600/30 text-violet-300" : "bg-slate-800/60 text-slate-400"}`}>
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-white flex items-center gap-2">
                    Ask InterviewAI
                    {clarifyHistory.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-violet-600/30 text-violet-300 text-[10px] font-bold border border-violet-500/30">
                        {clarifyHistory.length} msg{clarifyHistory.length !== 1 ? "s" : ""}
                      </span>
                    )}
                    {aiSpeaking && (
                      <span className="flex items-center gap-1 text-[10px] text-cyan-400 font-semibold animate-pulse">
                        <Volume2 className="w-3 h-3" /> Speaking...
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-slate-400">Ask a doubt, request clarification, or ask for an example</p>
                </div>
              </div>
              <div className="text-slate-400">
                {showClarifyPanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {/* Expandable Chat Body */}
            {showClarifyPanel && (
              <div className="border-t border-white/10 flex flex-col" style={{ maxHeight: "320px" }}>
                {/* Message History */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[140px]">
                  {clarifyHistory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-2 py-4">
                      <div className="w-10 h-10 rounded-2xl bg-violet-600/20 flex items-center justify-center border border-violet-500/30">
                        <HelpCircle className="w-5 h-5 text-violet-400" />
                      </div>
                      <p className="text-xs text-slate-400 max-w-xs">
                        Not sure about something? Ask the AI interviewer! You can type or use your mic.
                      </p>
                      <div className="flex flex-wrap gap-2 justify-center mt-1">
                        {["Can you give an example?", "What does this question mean?", "What time complexity is expected?"].map((q) => (
                          <button
                            key={q}
                            onClick={() => setClarifyInput(q)}
                            className="px-2.5 py-1 rounded-lg border border-violet-500/20 bg-violet-600/10 text-violet-300 text-[10px] hover:bg-violet-600/20 transition-colors"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    clarifyHistory.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                      >
                        {/* Avatar */}
                        <div className={`w-7 h-7 rounded-xl flex-shrink-0 flex items-center justify-center text-[10px] font-bold ${
                          msg.role === "user"
                            ? "bg-indigo-600/40 text-indigo-300 border border-indigo-500/30"
                            : "bg-violet-600/40 text-violet-300 border border-violet-500/30"
                        }`}>
                          {msg.role === "user" ? "You" : "AI"}
                        </div>
                        {/* Bubble */}
                        <div className={`max-w-[80%] space-y-0.5 ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col`}>
                          <div className={`px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                            msg.role === "user"
                              ? "bg-indigo-600/25 border border-indigo-500/20 text-indigo-100 rounded-tr-sm"
                              : "bg-violet-600/15 border border-violet-500/20 text-slate-200 rounded-tl-sm"
                          }`}>
                            {msg.text}
                          </div>
                          <div className={`flex items-center gap-1.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                            <span className="text-[9px] text-slate-500">{msg.ts}</span>
                            {msg.role === "ai" && (
                              <button
                                onClick={() => speakAIResponse(msg.text)}
                                className="text-[9px] text-violet-400 hover:text-violet-300 flex items-center gap-0.5"
                                title="Read aloud"
                              >
                                <Volume2 className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}

                  {/* AI Typing Indicator */}
                  {loadingClarify && (
                    <div className="flex gap-2.5">
                      <div className="w-7 h-7 rounded-xl flex-shrink-0 flex items-center justify-center text-[10px] font-bold bg-violet-600/40 text-violet-300 border border-violet-500/30">AI</div>
                      <div className="px-3 py-2.5 rounded-2xl rounded-tl-sm bg-violet-600/15 border border-violet-500/20 flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  )}

                  <div ref={clarifyScrollRef} />
                </div>

                {/* Input Bar */}
                <form
                  onSubmit={handleClarify}
                  className="p-3 border-t border-white/10 flex items-center gap-2 bg-slate-950/40"
                >
                  {/* Mic button — capture voice as input */}
                  <button
                    type="button"
                    onClick={handleClarifyVoiceInput}
                    className={`p-2 rounded-xl text-xs border transition-all flex-shrink-0 ${
                      listening
                        ? "bg-rose-500/25 border-rose-500/40 text-rose-300 animate-pulse"
                        : "glass-card border-white/10 text-slate-400 hover:text-white"
                    }`}
                    title={listening ? "Stop mic & use transcript" : "Use mic to speak your question"}
                  >
                    {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  </button>

                  <input
                    type="text"
                    value={clarifyInput || (listening ? transcript : "")}
                    onChange={(e) => setClarifyInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleClarify(e)}
                    placeholder={listening ? "🎙️ Listening... speak your question" : "Ask InterviewAI a doubt or question..."}
                    className="flex-1 glass-input px-3 py-2 rounded-xl text-xs"
                    disabled={loadingClarify}
                  />

                  {/* Stop speaking button */}
                  {aiSpeaking && (
                    <button
                      type="button"
                      onClick={() => { window.speechSynthesis.cancel(); setAiSpeaking(false); }}
                      className="p-2 rounded-xl glass-card border border-white/10 text-slate-400 hover:text-rose-400 flex-shrink-0"
                      title="Stop AI voice"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={loadingClarify || (!clarifyInput.trim() && !transcript.trim())}
                    className="p-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-40 flex-shrink-0 transition-colors shadow-lg shadow-violet-600/20"
                    title="Send question to AI Interviewer"
                  >
                    {loadingClarify
                      ? <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      : <Send className="w-3.5 h-3.5" />
                    }
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Technical Monaco Code Editor (If Technical Question) */}
          {isTechnicalQuestion && (
            <div className="glass-panel p-4 rounded-3xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm font-bold text-white">Live Code Editor (Piston API Sandbox)</span>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="glass-input px-3 py-1.5 rounded-xl text-xs font-semibold"
                  >
                    <option value="javascript" className="bg-slate-900 text-white">JavaScript</option>
                    <option value="python" className="bg-slate-900 text-white">Python</option>
                    <option value="cpp" className="bg-slate-900 text-white">C++</option>
                    <option value="java" className="bg-slate-900 text-white">Java</option>
                  </select>

                  <button
                    onClick={handleExecuteCode}
                    disabled={executingCode}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/20"
                  >
                    {executingCode ? <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                    <span>Run Code</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden border border-white/10 h-[280px]">
                <Editor
                  height="100%"
                  language={language}
                  theme="vs-dark"
                  value={code}
                  onChange={(val) => handleCodeChange(val || "")}
                  options={{
                    fontSize: 13,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                  }}
                />
              </div>

              {codeOutput && (
                <div className="p-3 rounded-xl bg-slate-950 border border-white/10 font-mono text-xs text-slate-300 max-h-32 overflow-y-auto">
                  <span className="text-[10px] text-slate-500 uppercase block mb-1">Execution Output</span>
                  <pre className="whitespace-pre-wrap">{codeOutput}</pre>
                </div>
              )}
            </div>
          )}

          {/* Speech-to-Text Live Transcript Box */}
          <div className="glass-panel p-6 rounded-3xl min-h-[200px] flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mic className={`w-5 h-5 ${listening ? "text-emerald-400 animate-pulse" : "text-slate-500"}`} />
                <span className="text-sm font-bold text-white">Verbal Answer Transcription</span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  listening ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-slate-800 text-slate-400"
                }`}>
                  {listening ? "Transcribing Voice..." : "Microphone Paused"}
                </span>

                <button
                  onClick={() => {
                    resetTranscript();
                    startListening();
                  }}
                  className="p-1.5 rounded-lg glass-card text-slate-400 hover:text-white"
                  title="Reset Speech Transcript"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 flex-1 min-h-[100px]">
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-wrap">
                {transcript || (listening ? "Listening... Speak clearly into your microphone." : "Click Start Speaking or submit code.")}
              </p>
            </div>

            {/* Submit & Next Button */}
            <div className="flex items-center gap-4 pt-2">
              <button
                onClick={handleSubmitAnswer}
                disabled={submittingAnswer || loadingQuestion}
                className="flex-1 py-4 rounded-2xl gradient-button text-base font-bold flex items-center justify-center gap-2 shadow-xl shadow-purple-500/25"
              >
                {submittingAnswer ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Gemini AI Evaluating Answer...</span>
                  </div>
                ) : (
                  <>
                    <span>Submit & Next Question</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Real-Time Peer Chat & Feedback Drawer */}
      {showChatDrawer && (
        <div className="fixed bottom-6 right-6 z-50 w-80 sm:w-96 glass-panel rounded-3xl p-4 shadow-2xl border border-indigo-500/30 flex flex-col h-[400px] animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Peer & Recruiter Live Chat</h3>
            </div>
            <button
              onClick={() => setShowChatDrawer(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-3 space-y-2.5 text-xs">
            {peerMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-1">
                <Users className="w-8 h-8 text-indigo-400/50" />
                <p className="text-xs">No chat messages yet.</p>
                <button
                  onClick={handleCopyInviteLink}
                  className="text-[10px] text-indigo-400 underline font-semibold"
                >
                  Share room link to invite a peer
                </button>
              </div>
            ) : (
              peerMessages.map((msg) => (
                <div key={msg.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-white/5 space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="font-bold text-indigo-300">{msg.sender}</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <p className="text-slate-200">{msg.message}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSendChatMessage} className="pt-2 flex items-center gap-2 border-t border-white/10">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Type message to peer..."
              className="flex-1 glass-input px-3 py-2 rounded-xl text-xs"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}