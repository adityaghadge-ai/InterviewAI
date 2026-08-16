import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Sparkles, FileText, Upload, Briefcase, Award, CheckCircle2,
  ArrowRight, Layers, ArrowLeft, Zap, Timer, Target, X
} from "lucide-react";
import axiosClient from "../api/axiosClient";
import toast from "react-hot-toast";

const ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "DevOps & Cloud Engineer",
  "Data Scientist / AI Engineer",
  "Product Manager",
  "System Architect",
];

const EXPERIENCES = [
  "Fresher / Entry Level",
  "0-1 Years",
  "1-3 Years",
  "3-5 Years",
  "5+ Years",
];

const TYPES = ["Technical", "HR", "Behavioral", "Mixed"];

const QUESTION_COUNT_OPTIONS = [
  { count: 3,  label: "3 Questions", desc: "Quick Sprint",          tag: "Express",       icon: <Zap className="w-3.5 h-3.5" />,    accent: "violet" },
  { count: 5,  label: "5 Questions", desc: "Standard Practice",     tag: "Recommended",   icon: <Target className="w-3.5 h-3.5" />, accent: "indigo" },
  { count: 10, label: "10 Questions", desc: "Deep Technical Round",  tag: "Thorough",      icon: <Layers className="w-3.5 h-3.5" />, accent: "cyan" },
  { count: 15, label: "15 Questions", desc: "Full Assessment",       tag: "Comprehensive", icon: <Award className="w-3.5 h-3.5" />,  accent: "emerald" },
];

const ACCENT_CLASSES = {
  violet:  { border: "border-violet-500/60 bg-violet-600/15 shadow-violet-600/20", tag: "bg-violet-600 text-white", text: "text-violet-300" },
  indigo:  { border: "border-indigo-500/60 bg-indigo-600/15 shadow-indigo-600/20", tag: "bg-indigo-600 text-white", text: "text-indigo-300" },
  cyan:    { border: "border-cyan-500/60 bg-cyan-600/15 shadow-cyan-600/20",       tag: "bg-cyan-600 text-white",   text: "text-cyan-300" },
  emerald: { border: "border-emerald-500/60 bg-emerald-600/15 shadow-emerald-600/20", tag: "bg-emerald-600 text-white", text: "text-emerald-300" },
};

export default function InterviewSetupPage() {
  const navigate = useNavigate();

  const [role, setRole] = useState("Full Stack Developer");
  const [experience, setExperience] = useState("1-3 Years");
  const [interviewType, setInterviewType] = useState("Mixed");
  const [questionCount, setQuestionCount] = useState(5);
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState(null);

  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const handleStart = async () => {
    if (!role) return toast.error("Please select a target role");
    if (!resume) return toast.error("Please upload your PDF resume");

    setLoading(true);
    try {
      const interviewRes = await axiosClient.post("/interviews", {
        role, experience, interviewType, jobDescription, questionCount,
      });
      const interview = interviewRes.data.interview || interviewRes.data;

      const formData = new FormData();
      formData.append("resume", resume);
      formData.append("interviewId", interview._id);
      formData.append("jobDescription", jobDescription);
      formData.append("role", role);
      formData.append("questionCount", questionCount);

      const resumeRes = await axiosClient.post("/resume/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (resumeRes.data.jdAnalysis) {
        setAnalysisResult({ interviewId: interview._id, ...resumeRes.data.jdAnalysis });
        toast.success("Resume & JD analyzed by Gemini AI!");
      } else {
        toast.success("Interview session ready!");
        navigate(`/interview/${interview._id}`);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to set up interview session");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-violet-700/8 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#060912]/80 backdrop-blur-2xl">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </button>
          <Link to="/" className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-sm font-bold gradient-text">InterviewAI</span>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 space-y-10 relative z-10">

        {/* Page title */}
        <div className="text-center space-y-3">
          <div className="section-label">Session Configuration</div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Configure Your <span className="gradient-text">AI Interview</span>
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-lg mx-auto">
            Set your role, experience level, and upload your resume. Gemini AI will calculate your JD fit score and generate tailored questions.
          </p>
        </div>

        {/* ── Analysis Result Card ─────────────── */}
        {analysisResult ? (
          <div className="glass-panel rounded-2xl p-7 sm:p-9 border border-violet-500/25 animate-border-glow space-y-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center">
                  <Award className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Gemini Resume Analysis</h2>
                  <p className="text-xs text-slate-400">{role} · {questionCount} Questions</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl font-extrabold gradient-text">{analysisResult.jdMatchScore}%</div>
                <p className="text-[11px] text-slate-400 uppercase tracking-wider">JD Match Fit</p>
              </div>
            </div>

            <div className="progress-track h-2">
              <div className="progress-fill-violet h-2" style={{ width: `${analysisResult.jdMatchScore}%` }} />
            </div>

            <p className="text-sm text-slate-300 bg-white/[0.03] border border-white/[0.07] p-4 rounded-xl leading-relaxed">
              {analysisResult.fitSummary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-emerald-500/8 border border-emerald-500/18">
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 mb-3 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Matching Skills
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysisResult.matchingSkills?.map((s) => (
                    <span key={s} className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 text-[11px] font-medium border border-emerald-500/20">{s}</span>
                  ))}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-amber-500/8 border border-amber-500/18">
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-3 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" /> Skills to Highlight
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysisResult.missingSkills?.map((s) => (
                    <span key={s} className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 text-[11px] font-medium border border-amber-500/20">{s}</span>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate(`/interview/${analysisResult.interviewId}`)}
              className="w-full py-4 rounded-2xl gradient-button text-base font-semibold flex items-center justify-center gap-2.5 shadow-xl shadow-violet-700/25"
            >
              <Sparkles className="w-4 h-4" />
              Enter AI Interview Room
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          /* ── Setup Form ─────────────────────── */
          <div className="glass-panel rounded-2xl p-7 sm:p-9 space-y-8">

            {/* Row 1: Role / Experience / Type */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: "Target Role", icon: <Briefcase className="w-3.5 h-3.5 text-violet-400" />, value: role, setter: setRole, opts: ROLES },
                { label: "Experience Level", icon: <Award className="w-3.5 h-3.5 text-cyan-400" />, value: experience, setter: setExperience, opts: EXPERIENCES },
                { label: "Interview Round", icon: <Layers className="w-3.5 h-3.5 text-pink-400" />, value: interviewType, setter: setInterviewType, opts: TYPES.map(t => t) },
              ].map((f) => (
                <div key={f.label} className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                    {f.icon}{f.label}
                  </label>
                  <select
                    value={f.value}
                    onChange={(e) => f.setter(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-xl text-sm font-medium"
                  >
                    {f.opts.map((o) => (
                      <option key={o} value={o} className="bg-[#0c1120] text-white">{o}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {/* Row 2: Question Count */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Session Length
                </label>
                <span className="badge-violet">{questionCount} Questions selected</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {QUESTION_COUNT_OPTIONS.map((opt) => {
                  const sel = questionCount === opt.count;
                  const ac = ACCENT_CLASSES[opt.accent];
                  return (
                    <button
                      key={opt.count}
                      onClick={() => setQuestionCount(opt.count)}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        sel
                          ? `${ac.border} shadow-lg`
                          : "bg-white/[0.02] border-white/[0.07] hover:border-white/[0.14]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className={`${sel ? ac.text : "text-slate-400"}`}>{opt.icon}</div>
                        <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                          sel ? ac.tag : "bg-white/[0.04] text-slate-500"
                        }`}>
                          {opt.tag}
                        </span>
                      </div>
                      <div className={`text-sm font-bold ${sel ? "text-white" : "text-slate-300"}`}>{opt.label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 3: JD Textarea */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-400" /> Job Description
                <span className="text-[10px] text-slate-600 font-normal normal-case tracking-normal">(optional but recommended)</span>
              </label>
              <textarea
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here to enable JD fit scoring and tailored question generation..."
                className="w-full glass-input p-4 rounded-xl text-sm resize-none"
              />
            </div>

            {/* Row 4: Resume Upload */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-indigo-400" /> Resume PDF
                <span className="text-rose-400 text-[10px]">*required</span>
              </label>

              {resume ? (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/8 border border-emerald-500/20">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{resume.name}</p>
                    <p className="text-[11px] text-slate-400">{(resume.size / 1024).toFixed(0)} KB · Ready for analysis</p>
                  </div>
                  <button
                    onClick={() => setResume(null)}
                    className="p-1.5 rounded-lg hover:bg-white/[0.07] text-slate-400 hover:text-white transition-colors flex-shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <label className="block border-2 border-dashed border-white/[0.12] hover:border-violet-500/50 transition-colors p-8 rounded-xl flex flex-col items-center justify-center cursor-pointer bg-white/[0.01] hover:bg-violet-600/[0.04] group">
                  <div className="w-12 h-12 rounded-2xl bg-violet-500/12 border border-violet-500/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Upload className="w-5 h-5 text-violet-400" />
                  </div>
                  <p className="text-sm font-semibold text-white mb-1">Click to upload or drag & drop</p>
                  <p className="text-xs text-slate-500">PDF files only · Max 5MB</p>
                  <input
                    type="file" accept=".pdf" className="hidden"
                    onChange={(e) => setResume(e.target.files[0])}
                  />
                </label>
              )}
            </div>

            {/* Submit */}
            <button
              type="button"
              onClick={handleStart}
              disabled={loading}
              className="w-full py-4 rounded-2xl gradient-button text-base font-semibold flex items-center justify-center gap-2.5 shadow-xl shadow-violet-700/25 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Gemini AI Analyzing Resume & JD...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Analyze Fit & Launch {questionCount}-Question Interview</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}