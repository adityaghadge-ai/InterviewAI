import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Sparkles, Plus, LogOut, Award, BarChart3, Clock, ArrowRight, FileText, CheckCircle2, Play, User, Search, Filter
} from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext.jsx";
import toast from "react-hot-toast";

export default function DashboardPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const res = await axiosClient.get("/interviews");
        const list = res.data.interviews || res.data || [];
        setInterviews(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error("Dashboard Error:", err);
        toast.error("Failed to load interview history");
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, []);

  const totalInterviews = interviews.length;
  const completedInterviews = interviews.filter((i) => i.status === "completed");
  const avgJdMatch = completedInterviews.length > 0
    ? Math.round(completedInterviews.reduce((acc, i) => acc + (i.jdMatchScore || 75), 0) / completedInterviews.length)
    : 80;

  const filteredInterviews = interviews.filter((item) => {
    const matchesStatus = filterStatus === "all" || item.status === filterStatus;
    const matchesQuery = !searchQuery || item.role.toLowerCase().includes(searchQuery.toLowerCase()) || item.interviewType.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="min-h-screen p-4 sm:p-6 max-w-7xl mx-auto space-y-8 text-slate-100">
      {/* Top Navbar */}
      <div className="glass-panel p-4 sm:px-6 rounded-2xl flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-bold">
          <div className="p-2 rounded-xl bg-purple-600/30 text-purple-400 border border-purple-500/30">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <span className="gradient-text font-black text-2xl">InterviewAI</span>
        </Link>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs text-slate-300">
            <User className="w-4 h-4 text-purple-400" />
            <span className="font-semibold">{user?.name || "Candidate"}</span>
          </div>

          <button
            onClick={() => navigate("/interview/setup")}
            className="px-4 py-2.5 rounded-xl gradient-button text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-purple-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>New Practice Round</span>
          </button>

          <button
            onClick={logout}
            className="p-2.5 rounded-xl glass-card text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hero Welcome Banner */}
      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden border border-purple-500/20 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Candidate Intelligence Hub</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">Welcome back, {user?.name}!</h1>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              Track your mock interview history, Gemini JD match scores, speech fluency metrics, and performance reports.
            </p>
          </div>

          <button
            onClick={() => navigate("/interview/setup")}
            className="px-6 py-3.5 rounded-2xl gradient-button font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-purple-500/25"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start AI Practice Round</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="glass-card p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Interviews</span>
            <Award className="w-5 h-5 text-purple-400" />
          </div>
          <span className="text-3xl font-black text-white">{totalInterviews}</span>
          <span className="block text-xs text-slate-400 mt-1">{completedInterviews.length} sessions completed</span>
        </div>

        <div className="glass-card p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Avg JD Match Fit</span>
            <BarChart3 className="w-5 h-5 text-cyan-400" />
          </div>
          <span className="text-3xl font-black text-cyan-400">{avgJdMatch}%</span>
          <span className="block text-xs text-slate-400 mt-1">Gemini Resume vs JD score</span>
        </div>

        <div className="glass-card p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Completed Reports</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <span className="text-3xl font-black text-emerald-400">{completedInterviews.length}</span>
          <span className="block text-xs text-slate-400 mt-1">Ready for review</span>
        </div>
      </div>

      {/* Interview History Section */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-400" />
            <span>Interview Sessions History</span>
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search role or type..."
                className="glass-input pl-9 pr-3 py-1.5 rounded-xl text-xs font-medium w-44 sm:w-56"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 p-1 bg-slate-900/80 rounded-xl border border-white/5 text-xs">
              <button
                onClick={() => setFilterStatus("all")}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  filterStatus === "all" ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                All ({interviews.length})
              </button>
              <button
                onClick={() => setFilterStatus("completed")}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  filterStatus === "completed" ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Completed ({completedInterviews.length})
              </button>
              <button
                onClick={() => setFilterStatus("in-progress")}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  filterStatus === "in-progress" ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Active
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-12 flex items-center justify-center gap-3 text-slate-400">
            <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span>Fetching interview history from database...</span>
          </div>
        ) : filteredInterviews.length === 0 ? (
          <div className="py-12 text-center space-y-4">
            <p className="text-slate-400 text-sm">No interview sessions found matching your criteria. Start your practice round now!</p>
            <button
              onClick={() => navigate("/interview/setup")}
              className="px-6 py-3 rounded-xl gradient-button text-xs font-bold inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Launch Practice Interview</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredInterviews.map((interview) => (
              <div
                key={interview._id}
                onClick={() =>
                  navigate(
                    interview.status === "completed"
                      ? `/report/${interview._id}`
                      : `/interview/${interview._id}`
                  )
                }
                className="glass-card p-6 rounded-2xl space-y-4 cursor-pointer hover:border-purple-500/40 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-lg bg-purple-600/20 text-purple-300 text-xs font-bold">
                      {interview.interviewType || "Mixed"}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-white/10 text-slate-300 text-[10px] font-semibold">
                      {interview.questionCount || interview.questions?.length || 5} Qs
                    </span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    interview.status === "completed"
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  }`}>
                    {interview.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors">
                    {interview.role}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Experience: {interview.experience || "Fresher"}</p>
                </div>

                {interview.jdMatchScore && (
                  <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-900/60 border border-white/5">
                    <span className="text-slate-400">JD Fit Score:</span>
                    <span className="font-bold text-cyan-400">{interview.jdMatchScore}%</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/5">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(interview.createdAt).toLocaleDateString()}
                  </span>
                  <span className="text-purple-400 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    {interview.status === "completed" ? "View Report" : "Continue"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}