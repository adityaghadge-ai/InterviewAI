import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mic, Camera, Code2, BarChart3, Brain, Sparkles, Target, ArrowRight, CheckCircle2, Shield, Zap, Award, UserCheck, Star
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const FEATURES = [
  {
    icon: <Brain className="w-6 h-6 text-purple-400" />,
    title: "Job Description AI Matching",
    desc: "Upload your resume and paste target Job Requirements. Gemini analyzes keyword alignment and crafts role-tailored questions.",
    tag: "Resume Fit",
  },
  {
    icon: <Camera className="w-6 h-6 text-pink-400" />,
    title: "Facial Emotion & ML Scanner",
    desc: "Browser-based face-api ML models analyze webcam input in real-time to measure confidence, calmness, and facial expressions.",
    tag: "Face ML",
  },
  {
    icon: <Mic className="w-6 h-6 text-cyan-400" />,
    title: "Speech Fluency & WPM Meter",
    desc: "Live Web Speech transcription calculates speaking pace (WPM), flags filler words ('um', 'like'), and scores fluency.",
    tag: "Voice Analytics",
  },
  {
    icon: <Code2 className="w-6 h-6 text-emerald-400" />,
    title: "Live Monaco Code Sandbox",
    desc: "Solve coding questions live in JavaScript, Python, C++, or Java with instant compilation & execution via Piston API.",
    tag: "Piston Sandbox",
  },
  {
    icon: <Sparkles className="w-6 h-6 text-amber-400" />,
    title: "3D Reactive Avatar Engine",
    desc: "An interactive Three.js Fiber energy core avatar spins, distorts, and pulses dynamically as the AI interviewer speaks.",
    tag: "Three.js Engine",
  },
  {
    icon: <BarChart3 className="w-6 h-6 text-indigo-400" />,
    title: "5-Pillar Capability Radar",
    desc: "Synthesizes post-interview analytics across Confidence, Fluency, Communication, Technical Depth, and JD Fit.",
    tag: "Recharts Visual",
  },
];

const METRICS = [
  { label: "JD Match Accuracy", val: "98.4%", desc: "Gemini 1.5 Keyword Extraction" },
  { label: "Practice Rounds Done", val: "10,000+", desc: "Across Technical & HR rounds" },
  { label: "Real-Time Latency", val: "< 150ms", desc: "Local Face & Voice Processing" },
  { label: "Score Pillars Evaluated", val: "5 Pillars", desc: "Comprehensive Candidate Grade" },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen relative overflow-hidden text-slate-100">
      {/* Top Navbar */}
      <nav className="border-b border-white/10 glass-panel sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
            <div className="p-2 rounded-xl bg-purple-600/30 border border-purple-500/30 text-purple-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <span className="gradient-text text-2xl font-black">InterviewAI</span>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <button
                onClick={() => navigate("/dashboard")}
                className="px-5 py-2.5 rounded-xl gradient-button text-sm font-semibold flex items-center gap-2"
              >
                <span>Candidate Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate("/auth")}
                  className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate("/auth")}
                  className="px-5 py-2.5 rounded-xl gradient-button text-sm font-semibold flex items-center gap-2"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 md:pt-28 md:pb-28 px-6">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-purple-600/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-purple-500/40 text-xs font-bold text-purple-300 mb-6 shadow-lg shadow-purple-500/10">
              <Zap className="w-4 h-4 text-purple-400 animate-pulse" />
              <span>Next-Gen AI Mock Interview & Career Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight">
              Ace Your Technical Interviews with <br />
              <span className="gradient-text">Real-Time AI Coaching</span>
            </h1>

            <p className="text-base sm:text-xl text-slate-300 mb-10 max-w-3xl mx-auto leading-relaxed">
              Upload your PDF resume and target Job Description. Our Gemini AI engine extracts missing skill gaps, runs live facial emotion scanner ML, evaluates voice fluency, and conducts interactive mock interviews.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <button
                onClick={() => navigate(user ? "/interview/setup" : "/auth")}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl gradient-button text-base font-bold flex items-center justify-center gap-3 shadow-2xl shadow-purple-500/30"
              >
                <span>Start Practice Interview</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => navigate(user ? "/dashboard" : "/auth")}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl glass-card text-base font-semibold text-slate-200 hover:text-white border border-white/10 hover:border-purple-500/40 transition-all"
              >
                Explore Candidate Workspace
              </button>
            </div>
          </motion.div>

          {/* Interactive Live Mockup Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="glass-panel p-4 sm:p-6 rounded-3xl border border-purple-500/30 shadow-2xl relative max-w-4xl mx-auto text-left"
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs text-slate-400 font-mono ml-2">InterviewAI Live Session Sandbox</span>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Face ML & Audio Active
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Target Role</span>
                  <span className="font-bold text-purple-400">Full Stack</span>
                </div>
                <div className="text-2xl font-black text-white">94% JD Match</div>
                <p className="text-xs text-slate-400">Matching skills: React, Node.js, REST APIs, MongoDB</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Emotion ML</span>
                  <span className="font-bold text-emerald-400">Confident</span>
                </div>
                <div className="text-2xl font-black text-emerald-400">88% Calm</div>
                <p className="text-xs text-slate-400">Nervousness score: 12% (Low)</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Speech Fluency</span>
                  <span className="font-bold text-cyan-400">142 WPM</span>
                </div>
                <div className="text-2xl font-black text-cyan-300">92% Pace</div>
                <p className="text-xs text-slate-400">Filler words: 1 word detected</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Metrics Banner */}
      <section className="border-y border-white/10 bg-slate-950/60 py-10 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {METRICS.map((m) => (
            <div key={m.label} className="space-y-1">
              <span className="text-3xl sm:text-4xl font-extrabold gradient-text">{m.val}</span>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">{m.label}</h4>
              <p className="text-[11px] text-slate-500">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 md:py-28 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-purple-400">Feature Ecosystem</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white">
            Everything You Need to <span className="gradient-text">Ace Every Round</span>
          </h2>
          <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto">
            Combining client-side face ML models, browser Web Speech recognition, live code sandbox execution, and Google Gemini AI feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="glass-card p-7 rounded-3xl relative group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    {f.icon}
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-white/10 text-[10px] font-bold uppercase text-slate-400">
                    {f.tag}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-purple-300 transition-colors">
                  {f.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Card */}
      <section className="py-16 px-6 max-w-4xl mx-auto">
        <div className="glass-panel p-10 md:p-14 rounded-3xl text-center relative overflow-hidden border border-purple-500/30 shadow-2xl">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

          <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
            Ready to Accelerate Your Career Preparation?
          </h2>
          <p className="text-slate-300 text-base mb-8 max-w-xl mx-auto">
            Configure your target role, experience level, and preferred question length now.
          </p>

          <button
            onClick={() => navigate(user ? "/interview/setup" : "/auth")}
            className="px-8 py-4 rounded-2xl gradient-button font-bold text-base inline-flex items-center gap-2 shadow-xl shadow-purple-500/30"
          >
            <span>Launch Mock Interview Now</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>
    </div>
  );
}