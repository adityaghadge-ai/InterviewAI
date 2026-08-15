import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import Editor from "@monaco-editor/react";
import {
  Mic, MicOff, Camera, Play, CheckCircle2, RotateCcw, AlertTriangle, Sparkles, Code2, Volume2, ArrowRight, ShieldAlert, Award, LogOut, X
} from "lucide-react";
import toast from "react-hot-toast";

import axiosClient from "../api/axiosClient";
import RobotAvatar3D from "../components/RobotAvatar3D";
import { useMediaRecorder } from "../hooks/useMediaRecorder";
import { useFaceDetection } from "../hooks/useFaceDetection";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { processEmotionSamples } from "../utils/emotionAggregator";
import { analyzeSpeechFluency } from "../utils/speechAnalyzer";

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
                    onChange={(e) => {
                      setLanguage(e.target.value);
                      setCode(STARTER_CODES[e.target.value] || STARTER_CODES.javascript);
                    }}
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
                  onChange={(val) => setCode(val || "")}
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
    </div>
  );
}