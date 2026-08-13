import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mic, Camera, Code2, BarChart3, Brain, Sparkles, Target, ArrowRight, CheckCircle2, Shield, Zap
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const FEATURES = [
  {
    icon: <Brain className="w-6 h-6 text-purple-400" />,
    title: "Job Description AI Matching",
    desc: "Upload your resume and paste the target Job Description. Gemini analyzes skill fit and tailors questions to the exact position.",
  },
  {
    icon: <Camera className="w-6 h-6 text-pink-400" />,
    title: "Real-Time Emotion Tracking",
    desc: "Browser-based face-api ML scans your webcam every 2 seconds to measure confidence, nervousness, and facial expressions.",
  },
  {
    icon: <Mic className="w-6 h-6 text-cyan-400" />,
    title: "Speech & Fluency Analytics",
    desc: "Live voice-to-text transcription calculates Words Per Minute (WPM), flags filler words ('um', 'like'), and scores overall fluency.",
  },
  {
    icon: <Code2 className="w-6 h-6 text-emerald-400" />,
    title: "Technical Monaco Editor",
    desc: "Execute code live in JavaScript, Python, C++, or Java during technical problem-solving rounds via Piston API execution.",
  },
  {
    icon: <Sparkles className="w-6 h-6 text-amber-400" />,
    title: "3D Reactive Energy Avatar",
    desc: "An interactive Three.js energy core avatar spins, distorts, and glows dynamically whenever the AI interviewer speaks.",
  },
  {
    icon: <BarChart3 className="w-6 h-6 text-indigo-400" />,
    title: "Deep Recharts Analytics",
    desc: "Post-interview report with Radar & Bar charts evaluating 5 key pillars: Confidence, Fluency, Communication, Technical, and JD Match.",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen relative overflow-hidden">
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
                <span>Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate("/auth")}
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate("/auth")}
                  className="px-5 py-2.5 rounded-xl gradient-button text-sm font-semibold flex items-center gap-2"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 md:pt-32 md:pb-24 px-6 text-center">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-purple-500/30 text-xs font-semibold text-purple-300 mb-6">
              <Zap className="w-4 h-4 text-purple-400" />
              <span>Next-Gen AI Mock Interviews & JD Resume Analyzer</span>
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight">
              Master Your Job Interview with <br />
              <span className="gradient-text">Real-Time AI Coaching</span>
            </h1>

            <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              Upload your resume and target Job Description. Get tailored Gemini questions, live facial emotion detection, speech fluency scoring, and live Monaco code execution.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => navigate(user ? "/interview/setup" : "/auth")}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl gradient-button text-base font-bold flex items-center justify-center gap-3 shadow-xl shadow-purple-500/20"
              >
                <span>Start Practice Interview</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => navigate(user ? "/dashboard" : "/auth")}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl glass-card text-base font-semibold text-slate-200 hover:text-white border border-white/10 hover:border-purple-500/40 transition-all"
              >
                Explore Dashboard
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-16 md:py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
            Everything You Need to <span className="gradient-text">Ace the Interview</span>
          </h2>
          <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto">
            Powered by browser ML models, Google Gemini AI, and live web audio & video synthesis.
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
              className="glass-card p-6 rounded-3xl relative group"
            >
              <div className="w-12 h-12 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                {f.icon}
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Card */}
      <section className="py-16 px-6 max-w-4xl mx-auto">
        <div className="glass-panel p-10 md:p-14 rounded-3xl text-center relative overflow-hidden border border-purple-500/20 shadow-2xl">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl" />

          <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
            Ready to Accelerate Your Career?
          </h2>
          <p className="text-slate-300 text-base mb-8 max-w-xl mx-auto">
            Start a realistic mock interview tailored to your target job description right now.
          </p>

          <button
            onClick={() => navigate(user ? "/interview/setup" : "/auth")}
            className="px-8 py-4 rounded-2xl gradient-button font-bold text-base inline-flex items-center gap-2 shadow-lg shadow-purple-500/30"
          >
            <span>Launch Mock Interview Now</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>
    </div>
  );
}