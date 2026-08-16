import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mic, Camera, Code2, BarChart3, Brain, Sparkles, Target,
  ArrowRight, CheckCircle2, Shield, Zap, Award, UserCheck,
  Star, ChevronRight, Bot, Globe, TrendingUp
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const FEATURES = [
  {
    icon: <Brain className="w-5 h-5" />,
    color: "violet",
    title: "JD-Tailored Question Engine",
    desc: "Paste your target Job Description. Gemini AI extracts skill gaps and crafts role-specific interview questions in seconds.",
    tag: "Gemini AI",
  },
  {
    icon: <Camera className="w-5 h-5" />,
    color: "pink",
    title: "Real-Time Emotion Scanner",
    desc: "Browser-based face-api ML models analyze confidence, calmness, and micro-expressions live during your session.",
    tag: "Face ML",
  },
  {
    icon: <Mic className="w-5 h-5" />,
    color: "cyan",
    title: "Speech Fluency Analytics",
    desc: "Live WPM tracking, filler-word detection ('um', 'like'), and real-time fluency scoring via Web Speech API.",
    tag: "Voice Analytics",
  },
  {
    icon: <Code2 className="w-5 h-5" />,
    color: "emerald",
    title: "Live Monaco Code Sandbox",
    desc: "Solve coding problems in JS, Python, C++, or Java with instant multi-language execution via Piston API.",
    tag: "Piston Sandbox",
  },
  {
    icon: <Bot className="w-5 h-5" />,
    color: "amber",
    title: "Two-Way AI Conversation",
    desc: "Ask doubts mid-interview. The AI Interviewer responds with context-aware text + voice answers in real-time.",
    tag: "Live Chat",
  },
  {
    icon: <TrendingUp className="w-5 h-5" />,
    color: "indigo",
    title: "Hiring Probability & Salary AI",
    desc: "Post-interview AI calculates your FAANG hiring probability % and salary benchmark range for your target role.",
    tag: "Career Insights",
  },
];

const METRICS = [
  { label: "JD Match Accuracy", val: "98%", sub: "Gemini Keyword Extraction", color: "text-violet-400" },
  { label: "Practice Rounds", val: "10K+", sub: "Technical & HR sessions", color: "text-cyan-400" },
  { label: "Real-Time Latency", val: "<150ms", sub: "Local ML processing", color: "text-emerald-400" },
  { label: "Score Pillars", val: "5+", sub: "Comprehensive evaluation", color: "text-amber-400" },
];

const iconColors = {
  violet: "bg-violet-500/15 text-violet-400 border-violet-500/20",
  pink:   "bg-pink-500/15 text-pink-400 border-pink-500/20",
  cyan:   "bg-cyan-500/15 text-cyan-400 border-cyan-500/20",
  emerald:"bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  amber:  "bg-amber-500/15 text-amber-400 border-amber-500/20",
  indigo: "bg-indigo-500/15 text-indigo-400 border-indigo-500/20",
};

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen relative overflow-hidden">

      {/* ── Navbar ───────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#060912]/80 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-violet-600/25 border border-violet-500/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-violet-400" />
            </div>
            <span className="text-lg font-bold tracking-tight gradient-text">InterviewAI</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <button
                onClick={() => navigate("/dashboard")}
                className="px-4 py-2 rounded-xl gradient-button text-sm font-semibold flex items-center gap-1.5"
              >
                Dashboard <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate("/auth")}
                  className="hidden sm:block px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate("/auth")}
                  className="px-4 py-2 rounded-xl gradient-button text-sm font-semibold flex items-center gap-1.5"
                >
                  Get Started <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────── */}
      <section className="relative pt-20 pb-24 sm:pt-32 sm:pb-32 px-5 sm:px-8">
        {/* Background orbs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-violet-700/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-24 right-0 w-[500px] h-[300px] bg-cyan-500/8 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div {...fadeUp(0)}>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-violet-500/25 bg-violet-500/8 text-violet-300 text-xs font-semibold mb-8">
              <Zap className="w-3.5 h-3.5 text-violet-400" />
              Next-Gen AI Mock Interview Platform
            </div>
          </motion.div>

          <motion.h1
            {...fadeUp(0.08)}
            className="text-[2.6rem] sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.08] mb-6"
          >
            Ace Technical Interviews<br />
            <span className="gradient-text">with Real-Time AI Coaching</span>
          </motion.h1>

          <motion.p
            {...fadeUp(0.16)}
            className="text-base sm:text-lg text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Upload your resume & job description. Gemini AI analyzes skill gaps, runs live facial ML emotion scanning, scores speech fluency, and conducts adaptive mock interviews with instant feedback.
          </motion.p>

          <motion.div
            {...fadeUp(0.24)}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16"
          >
            <button
              onClick={() => navigate(user ? "/interview/setup" : "/auth")}
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl gradient-button text-base font-semibold flex items-center justify-center gap-2.5 shadow-xl shadow-violet-700/30"
            >
              <Sparkles className="w-4.5 h-4.5" />
              Start Practice Interview
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate(user ? "/dashboard" : "/auth")}
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl glass-card text-base font-medium text-slate-200 hover:text-white border border-white/10 hover:border-violet-500/35 transition-all"
            >
              View My Dashboard
            </button>
          </motion.div>

          {/* Hero preview card */}
          <motion.div
            {...fadeUp(0.32)}
            className="glass-panel rounded-2xl p-5 sm:p-6 text-left border border-violet-500/15 shadow-2xl shadow-violet-900/20 max-w-3xl mx-auto"
          >
            {/* Window chrome */}
            <div className="flex items-center gap-2 mb-5 pb-4 border-b border-white/[0.06]">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              </div>
              <span className="text-[11px] text-slate-500 font-mono ml-1">InterviewAI — Live Session</span>
              <div className="ml-auto flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/25">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] text-emerald-300 font-semibold">AI + ML Active</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: "JD Match Score", val: "94%", sub: "React, Node.js, MongoDB ✓", color: "text-violet-400", bg: "bg-violet-500/10 border-violet-500/20" },
                { label: "Emotion ML", val: "88% Calm", sub: "Confidence: High", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
                { label: "Speech Fluency", val: "142 WPM", sub: "Filler words: 1 detected", color: "text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/20" },
              ].map((s) => (
                <div key={s.label} className={`p-4 rounded-xl border ${s.bg} space-y-1`}>
                  <div className="text-[11px] text-slate-400 font-medium">{s.label}</div>
                  <div className={`text-xl font-bold ${s.color}`}>{s.val}</div>
                  <div className="text-[10px] text-slate-500">{s.sub}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Metrics Strip ────────────────────────── */}
      <div className="border-y border-white/[0.06] bg-white/[0.015] py-10 px-5 sm:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {METRICS.map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.5 }}
              className="space-y-1"
            >
              <div className={`text-3xl sm:text-4xl font-extrabold ${m.color}`}>{m.val}</div>
              <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">{m.label}</div>
              <div className="text-[11px] text-slate-500">{m.sub}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Features ─────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-14 space-y-3">
          <div className="section-label">Feature Ecosystem</div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Everything You Need to{" "}
            <span className="gradient-text">Land the Offer</span>
          </h2>
          <p className="text-slate-400 text-base max-w-xl mx-auto">
            Six industry-grade AI systems working in concert — from resume parsing to real-time emotion scanning to salary prediction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.5 }}
              className="glass-panel-interactive p-6 rounded-2xl group cursor-default"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${iconColors[f.color]} group-hover:scale-110 transition-transform duration-300`}>
                  {f.icon}
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.07] text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                  {f.tag}
                </span>
              </div>
              <h3 className="text-base font-bold text-white mb-2 group-hover:text-violet-300 transition-colors">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────── */}
      <section className="py-20 px-5 sm:px-8 max-w-3xl mx-auto">
        <div className="glass-panel rounded-2xl p-10 sm:p-14 text-center relative overflow-hidden border border-violet-500/20">
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-72 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-5">
            <div className="section-label">Ready to Begin?</div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Start Your First AI Mock Interview
            </h2>
            <p className="text-slate-400 text-base max-w-md mx-auto">
              Configure your role, experience level, and job description — get started in under 30 seconds.
            </p>
            <button
              onClick={() => navigate(user ? "/interview/setup" : "/auth")}
              className="mt-2 px-8 py-3.5 rounded-2xl gradient-button font-semibold text-base inline-flex items-center gap-2.5 shadow-xl shadow-violet-700/30"
            >
              <Sparkles className="w-4 h-4" />
              Launch Mock Interview
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────── */}
      <footer className="border-t border-white/[0.06] py-8 px-5 sm:px-8 text-center">
        <p className="text-slate-500 text-xs">
          © 2026 InterviewAI · Built with Gemini AI · <span className="text-violet-400">Practice smarter, interview better.</span>
        </p>
      </footer>
    </div>
  );
}