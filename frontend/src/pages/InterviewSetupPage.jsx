import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Sparkles, FileText, Upload, Briefcase, Award, CheckCircle2, ArrowRight, Layers, ArrowLeft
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
  { count: 3, label: "3 Questions", desc: "Quick 5-min Sprint", tag: "Express" },
  { count: 5, label: "5 Questions", desc: "Standard Practice", tag: "Recommended" },
  { count: 10, label: "10 Questions", desc: "Deep Technical Round", tag: "Thorough" },
  { count: 15, label: "15 Questions", desc: "Full Mastery Assessment", tag: "Comprehensive" },
];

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
    if (!role) return toast.error("Please select or specify a role");
    if (!resume) return toast.error("Please upload your PDF resume");

    setLoading(true);

    try {
      // Step 1: Create interview record in MongoDB backend with dynamic questionCount
      const interviewRes = await axiosClient.post("/interviews", {
        role,
        experience,
        interviewType,
        jobDescription,
        questionCount,
      });

      const interview = interviewRes.data.interview || interviewRes.data;

      // Step 2: Upload resume PDF and run Gemini Resume vs JD analysis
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
        setAnalysisResult({
          interviewId: interview._id,
          ...resumeRes.data.jdAnalysis,
        });
        toast.success("Resume & Job Description Analyzed by Gemini AI!");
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
    <div className="min-h-screen relative p-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate("/dashboard")}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <Link to="/" className="flex items-center gap-2 text-lg font-bold">
          <Sparkles className="w-5 h-5 text-purple-400" />
          <span className="gradient-text">InterviewAI</span>
        </Link>
      </div>

      <div className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
          Configure Your <span className="gradient-text">AI Interview</span>
        </h1>
        <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
          Specify your target role, experience, preferred question count, and upload your resume. Our Gemini AI model will calculate your JD fit score and generate tailored interview questions.
        </p>
      </div>

      {/* Analysis Modal / Preview Card if generated */}
      {analysisResult ? (
        <div className="glass-panel p-8 rounded-3xl animate-pulse-glow border border-purple-500/40 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-400">
                <Award className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Gemini Resume vs JD Analysis</h2>
                <p className="text-xs text-slate-400">Target Role: {role} ({questionCount} Questions)</p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-3xl font-black text-purple-400">{analysisResult.jdMatchScore}%</span>
              <p className="text-xs text-slate-400 uppercase tracking-wider">JD Match Fit</p>
            </div>
          </div>

          <p className="text-sm text-slate-300 bg-slate-900/60 p-4 rounded-xl mb-6 border border-white/5">
            {analysisResult.fitSummary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Matching Skills Found
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {analysisResult.matchingSkills?.map((skill) => (
                  <span key={skill} className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-1.5">
                <Layers className="w-4 h-4" /> Key Skills to Highlight
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {analysisResult.missingSkills?.map((skill) => (
                  <span key={skill} className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate(`/interview/${analysisResult.interviewId}`)}
            className="w-full py-4 rounded-xl gradient-button text-base font-bold flex items-center justify-center gap-2"
          >
            <span>Enter AI Interview Room</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      ) : (
        /* Setup Form */
        <div className="glass-panel p-8 rounded-3xl space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Target Role */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-purple-400" /> Target Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm font-medium"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r} className="bg-slate-900 text-white">
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {/* Experience */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-cyan-400" /> Experience Level
              </label>
              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm font-medium"
              >
                {EXPERIENCES.map((e) => (
                  <option key={e} value={e} className="bg-slate-900 text-white">
                    {e}
                  </option>
                ))}
              </select>
            </div>

            {/* Interview Type */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-pink-400" /> Interview Round
              </label>
              <select
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value)}
                className="w-full glass-input px-4 py-3 rounded-xl text-sm font-medium"
              >
                {TYPES.map((t) => (
                  <option key={t} value={t} className="bg-slate-900 text-white">
                    {t} Round
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dynamic Question Count Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-400" /> Dynamic Question Length
              </span>
              <span className="badge-indigo">
                Selected: {questionCount} Questions
              </span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {QUESTION_COUNT_OPTIONS.map((opt) => {
                const selected = questionCount === opt.count;
                return (
                  <button
                    key={opt.count}
                    type="button"
                    onClick={() => setQuestionCount(opt.count)}
                    className={`p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                      selected
                        ? "bg-indigo-600/20 border-indigo-500 shadow-lg shadow-indigo-600/20"
                        : "bg-slate-900/60 border-white/10 hover:border-white/20 hover:bg-slate-900/80"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-bold ${selected ? "text-white" : "text-slate-200"}`}>
                          {opt.label}
                        </span>
                        <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                          selected ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400"
                        }`}>
                          {opt.tag}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 block">{opt.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Job Description Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-amber-400" /> Job Description (Target Position Requirements)
            </label>
            <textarea
              rows={4}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description or role requirements here (e.g. Seeking a React & Node.js developer proficient in REST APIs, MongoDB, state management, and algorithms...)"
              className="w-full glass-input p-4 rounded-xl text-sm"
            />
          </div>

          {/* Resume PDF File Upload */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-indigo-400" /> Upload Candidate Resume (PDF)
            </label>

            <label className="border-2 border-dashed border-white/20 hover:border-purple-500/60 transition-colors p-6 rounded-2xl flex flex-col items-center justify-center cursor-pointer bg-slate-900/40">
              <Upload className="w-8 h-8 text-purple-400 mb-2" />
              <span className="text-sm font-semibold text-white">
                {resume ? resume.name : "Click or drag PDF resume here"}
              </span>
              <span className="text-xs text-slate-400 mt-1">Accepts .PDF files up to 5MB</span>
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => setResume(e.target.files[0])}
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handleStart}
            disabled={loading}
            className="w-full py-4 rounded-xl gradient-button text-base font-bold flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Gemini AI Analyzing Resume & JD...</span>
              </div>
            ) : (
              <>
                <span>Analyze Fit & Prepare {questionCount}-Question Interview</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}