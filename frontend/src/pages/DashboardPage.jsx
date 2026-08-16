import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Sparkles, Plus, LogOut, Award, BarChart3, Clock, ArrowRight,
  FileText, CheckCircle2, Play, User, Search, TrendingUp,
  Brain, Calendar, Target
} from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext.jsx";
import toast from "react-hot-toast";

const STATUS_CONFIG = {
  completed:   { label: "Completed",  bg: "bg-emerald-500/12 border-emerald-500/25 text-emerald-300" },
  "in-progress":{ label: "In Progress", bg: "bg-amber-500/12 border-amber-500/25 text-amber-300" },
  default:     { label: "Unknown",    bg: "bg-slate-500/12 border-slate-500/25 text-slate-300" },
};

export default function DashboardPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axiosClient.get("/interviews")
      .then((res) => {
        const list = res.data.interviews || res.data || [];
        setInterviews(Array.isArray(list) ? list : []);
      })
      .catch(() => toast.error("Failed to load interview history"))
      .finally(() => setLoading(false));
  }, []);

  const totalInterviews   = interviews.length;
  const completedList     = interviews.filter((i) => i.status === "completed");
  const avgJdMatch        = completedList.length > 0
    ? Math.round(completedList.reduce((a, i) => a + (i.jdMatchScore || 75), 0) / completedList.length)
    : 0;

  const filtered = interviews.filter((i) => {
    const okStatus = filterStatus === "all" || i.status === filterStatus;
    const q = searchQuery.toLowerCase();
    const okSearch = !q || i.role?.toLowerCase().includes(q) || i.interviewType?.toLowerCase().includes(q);
    return okStatus && okSearch;
  });

  return (
    <div className="min-h-screen text-slate-100">

      {/* ── Navbar ─────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#060912]/80 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-violet-600/25 border border-violet-500/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-violet-400" />
            </div>
            <span className="text-lg font-bold gradient-text tracking-tight">InterviewAI</span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.07] text-xs text-slate-300 font-medium">
              <User className="w-3.5 h-3.5 text-violet-400" />
              {user?.name || "Candidate"}
            </div>
            <button
              onClick={() => navigate("/interview/setup")}
              className="px-3.5 py-2 rounded-xl gradient-button text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              New Round
            </button>
            <button
              onClick={logout}
              className="p-2 rounded-xl glass-card text-slate-400 hover:text-rose-400 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-8">

        {/* ── Welcome Banner ─────────────────────── */}
        <div className="glass-panel rounded-2xl p-7 sm:p-9 relative overflow-hidden border border-violet-500/12">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 left-1/3 w-48 h-48 bg-cyan-500/6 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="section-label mb-2">Candidate Intelligence Hub</div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Welcome back, {user?.name?.split(" ")[0] || "Candidate"} 👋
              </h1>
              <p className="text-slate-400 text-sm max-w-lg">
                Track your mock interviews, JD match scores, speech analytics, and career readiness reports all in one place.
              </p>
            </div>

            <button
              onClick={() => navigate("/interview/setup")}
              className="flex-shrink-0 px-6 py-3.5 rounded-2xl gradient-button font-semibold text-sm flex items-center gap-2.5 shadow-xl shadow-violet-700/25"
            >
              <Sparkles className="w-4 h-4" />
              Start AI Practice Round
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── Stats Row ──────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: "Total Sessions",
              value: totalInterviews,
              sub: `${completedList.length} completed`,
              icon: <Award className="w-4.5 h-4.5 text-violet-400" />,
              accent: "text-violet-400",
              glow: "border-violet-500/15",
            },
            {
              label: "Avg JD Fit Score",
              value: `${avgJdMatch}%`,
              sub: "Resume vs job description",
              icon: <BarChart3 className="w-4.5 h-4.5 text-cyan-400" />,
              accent: "text-cyan-400",
              glow: "border-cyan-500/15",
            },
            {
              label: "Completed Reports",
              value: completedList.length,
              sub: "Ready to download",
              icon: <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" />,
              accent: "text-emerald-400",
              glow: "border-emerald-500/15",
            },
          ].map((s) => (
            <div
              key={s.label}
              className={`glass-panel stat-card p-6 rounded-2xl border ${s.glow}`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">{s.label}</span>
                <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.07] flex items-center justify-center">
                  {s.icon}
                </div>
              </div>
              <div className={`text-3xl font-extrabold ${s.accent} mb-1`}>{s.value}</div>
              <div className="text-xs text-slate-500">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* ── Interview History ───────────────────── */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-violet-400" />
              Interview History
            </h2>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search role..."
                  className="glass-input pl-8 pr-3 py-1.5 rounded-xl text-xs w-40 sm:w-52"
                />
              </div>

              {/* Filter pills */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                {[
                  { key: "all", label: `All (${interviews.length})` },
                  { key: "completed", label: `Done (${completedList.length})` },
                  { key: "in-progress", label: "Active" },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFilterStatus(f.key)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      filterStatus === f.key
                        ? "bg-violet-600 text-white shadow-lg shadow-violet-600/30"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="divider" />

          {/* Content */}
          {loading ? (
            <div className="py-16 flex flex-col items-center gap-4 text-slate-400">
              <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm">Loading your interview history...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                <Brain className="w-7 h-7 text-violet-400" />
              </div>
              <div>
                <p className="text-white font-semibold mb-1">No sessions found</p>
                <p className="text-slate-400 text-sm">Start a practice round to build your history.</p>
              </div>
              <button
                onClick={() => navigate("/interview/setup")}
                className="px-5 py-2.5 rounded-xl gradient-button text-sm font-semibold flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Start New Session
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((iv) => {
                const status = STATUS_CONFIG[iv.status] || STATUS_CONFIG.default;
                const isCompleted = iv.status === "completed";
                return (
                  <div
                    key={iv._id}
                    onClick={() => navigate(isCompleted ? `/report/${iv._id}` : `/interview/${iv._id}`)}
                    className="glass-card p-5 rounded-2xl cursor-pointer group card-hover-glow space-y-4"
                  >
                    {/* Top row */}
                    <div className="flex items-start justify-between">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2.5 py-1 rounded-lg bg-violet-500/12 border border-violet-500/20 text-violet-300 text-[11px] font-semibold">
                          {iv.interviewType || "Mixed"}
                        </span>
                        <span className="px-2 py-1 rounded-lg bg-white/[0.04] border border-white/[0.07] text-slate-400 text-[11px] font-medium">
                          {iv.questionCount || iv.questions?.length || 5}Q
                        </span>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${status.bg}`}>
                        {status.label}
                      </span>
                    </div>

                    {/* Role */}
                    <div>
                      <h3 className="text-base font-bold text-white group-hover:text-violet-300 transition-colors leading-snug">
                        {iv.role}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">{iv.experience || "Fresher"} Level</p>
                    </div>

                    {/* JD match bar */}
                    {iv.jdMatchScore && (
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>JD Match Fit</span>
                          <span className="font-bold text-cyan-400">{iv.jdMatchScore}%</span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill-cyan" style={{ width: `${iv.jdMatchScore}%` }} />
                        </div>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-1 border-t border-white/[0.05] text-[11px]">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        {new Date(iv.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                      <span className="text-violet-400 font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                        {isCompleted ? "View Report" : "Continue"}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}