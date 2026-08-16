import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Sparkles, ArrowRight, Lock, Mail, User, ShieldCheck, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";

const TRUST_ITEMS = [
  "Gemini AI-powered interview engine",
  "Real-time facial emotion ML analysis",
  "PDF report & career insights",
  "100% browser-based, secure & private",
];

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        if (!form.name.trim()) { toast.error("Please enter your full name"); setSubmitting(false); return; }
        await register(form.name, form.email, form.password);
      }
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Authentication failed. Please check credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-[600px] h-[400px] bg-violet-700/12 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/3 w-[400px] h-[300px] bg-cyan-600/8 rounded-full blur-[100px]" />
      </div>

      {/* Left brand panel — hidden on mobile */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 border-r border-white/[0.06] relative z-10">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-violet-600/25 border border-violet-500/30 flex items-center justify-center">
            <Sparkles className="w-4.5 h-4.5 text-violet-400" />
          </div>
          <span className="text-xl font-bold gradient-text">InterviewAI</span>
        </Link>

        <div className="space-y-8">
          <div className="space-y-3">
            <div className="section-label">AI-Powered Career Prep</div>
            <h2 className="text-3xl font-extrabold text-white leading-snug">
              Interview with confidence.<br />
              <span className="gradient-text">Land your dream role.</span>
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Our Gemini AI analyzes your resume against job descriptions, conducts adaptive mock interviews with real-time emotion tracking, and delivers FAANG-level performance reports.
            </p>
          </div>

          <ul className="space-y-3">
            {TRUST_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-slate-300">
                <div className="w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center flex-shrink-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-slate-600">© 2026 InterviewAI · Powered by Google Gemini</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative z-10">
        <div className="w-full max-w-[400px] space-y-7">
          {/* Mobile logo */}
          <div className="lg:hidden flex justify-center">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-violet-600/25 border border-violet-500/30 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-violet-400" />
              </div>
              <span className="text-lg font-bold gradient-text">InterviewAI</span>
            </Link>
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-white mb-1">
              {isLogin ? "Welcome back" : "Create your account"}
            </h1>
            <p className="text-sm text-slate-400">
              {isLogin
                ? "Sign in to continue to your interview dashboard."
                : "Start your AI mock interview journey — free forever."}
            </p>
          </div>

          {/* Tab switcher */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-white/[0.03] border border-white/[0.07]">
            {[
              { key: true, label: "Sign In" },
              { key: false, label: "Register" },
            ].map((t) => (
              <button
                key={t.label}
                onClick={() => setIsLogin(t.key)}
                className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  isLogin === t.key
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-600/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text" name="name" value={form.name} onChange={handleChange}
                    placeholder="Alex Morgan" required={!isLogin}
                    className="w-full glass-input pl-10 pr-4 py-3 rounded-xl text-sm"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email" name="email" value={form.email} onChange={handleChange}
                  placeholder="alex@company.com" required
                  className="w-full glass-input pl-10 pr-4 py-3 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPw ? "text" : "password"} name="password" value={form.password}
                  onChange={handleChange} placeholder="Min. 6 characters" minLength={6} required
                  className="w-full glass-input pl-10 pr-10 py-3 rounded-xl text-sm"
                />
                <button
                  type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit" disabled={submitting}
              className="w-full py-3.5 rounded-xl gradient-button flex items-center justify-center gap-2 text-sm font-semibold mt-2"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? "Sign In to Dashboard" : "Create Free Account"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Secure JWT authentication · Data stays on your server</span>
          </div>
        </div>
      </div>
    </div>
  );
}