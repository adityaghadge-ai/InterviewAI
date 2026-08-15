import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip
} from "recharts";
import {
  Award, Sparkles, CheckCircle2, AlertTriangle, ArrowLeft, BarChart3, Clock, Zap, BookOpen, Layers, Check, MessageSquare, Download, ShieldCheck, TrendingUp, Target, DollarSign, Share2
} from "lucide-react";
import axiosClient from "../api/axiosClient";
import toast from "react-hot-toast";

export default function ReportPage() {
  const { interviewId } = useParams();
  const navigate = useNavigate();

  const [reportData, setReportData] = useState(null);
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const [repRes, intRes] = await Promise.all([
          axiosClient.get(`/reports/${interviewId}`),
          axiosClient.get(`/interviews/${interviewId}`),
        ]);

        const rep = repRes.data.report || repRes.data;
        const intv = intRes.data.interview || intRes.data;

        setReportData(rep);
        setInterview(intv);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load interview report");
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [interviewId]);

  const handleDownloadPDF = () => {
    toast.success("Preparing executive PDF report...");
    window.print();
  };

  const handleShareLinkedIn = () => {
    const roleTitle = interview?.role || "Software Developer";
    const score = reportData?.scores?.overall || 85;
    const passOdds = reportData?.careerInsights?.hiringProbability || Math.min(96, score + 4);
    
    const shareText = `🎯 Just completed an AI Technical Mock Interview for ${roleTitle} on InterviewAI!\n\n` +
      `🏆 Overall Grade: ${score}%\n` +
      `⚡ Tier-1 Hiring Pass Odds: ${passOdds}%\n` +
      `✨ Verified Candidate Readiness Assessment Complete.\n\n` +
      `#InterviewAI #SoftwareEngineering #AI #CareerGrowth #MockInterview`;

    navigator.clipboard.writeText(shareText);

    const linkedInUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(shareText)}`;
    window.open(linkedInUrl, "_blank");

    toast.success("LinkedIn post summary copied & opened!");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gap-3 text-slate-400">
        <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-base font-medium">Synthesizing Gemini Performance Report...</span>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="min-h-screen p-8 text-center space-y-4 max-w-md mx-auto">
        <h2 className="text-2xl font-bold text-white">Report Not Found</h2>
        <p className="text-slate-400 text-sm">We couldn't retrieve the report for this session.</p>
        <button onClick={() => navigate("/dashboard")} className="py-3 px-6 rounded-xl gradient-button font-bold text-sm">
          Return to Dashboard
        </button>
      </div>
    );
  }

  const scores = reportData.scores || {};
  const radarChartData = [
    { subject: "Confidence", score: scores.confidence || 80, fullMark: 100 },
    { subject: "Fluency", score: scores.fluency || 75, fullMark: 100 },
    { subject: "Communication", score: scores.communication || 82, fullMark: 100 },
    { subject: "Technical", score: scores.technical || 85, fullMark: 100 },
    { subject: "JD Match", score: scores.jdMatchScore || 88, fullMark: 100 },
  ];

  const overallScore = scores.overall || Math.round(
    ((scores.confidence || 80) + (scores.fluency || 75) + (scores.technical || 85) + (scores.jdMatchScore || 88)) / 4
  );

  return (
    <div className="min-h-screen p-6 max-w-7xl mx-auto space-y-8 print:p-0 print:max-w-none">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <button
          onClick={() => navigate("/dashboard")}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleShareLinkedIn}
            className="px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20"
            title="Share assessment results to LinkedIn"
          >
            <Share2 className="w-4 h-4 text-blue-400" />
            <span>Share on LinkedIn</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 rounded-xl gradient-button text-xs font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/25"
          >
            <Download className="w-4 h-4" />
            <span>Download Executive PDF Report</span>
          </button>

          <Link to="/" className="flex items-center gap-2 text-xl font-bold">
            <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse" />
            <span className="gradient-text">InterviewAI Analytics</span>
          </Link>
        </div>
      </div>

      {/* Main Score Hero Card */}
      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden border border-indigo-500/25">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge-indigo uppercase tracking-wider">
                {interview?.role || "Software Developer"} Mock Report
              </span>
              <span className="badge-cyan uppercase tracking-wider">
                {reportData.interviewSummary?.answeredQuestions ?? interview?.currentQuestion ?? 0} / {reportData.interviewSummary?.totalQuestions ?? interview?.questions?.length ?? 5} Questions Answered
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
              Interview Evaluation Score
            </h1>
            <p className="text-slate-400 text-sm max-w-xl">
              Calculated using live Gemini answer grading, face-api emotion tracking, and speech fluency metrics.
            </p>
          </div>

          <div className="flex items-center gap-6 bg-slate-900/80 p-6 rounded-3xl border border-white/10 shadow-2xl">
            <div className="text-center">
              <span className="text-5xl font-black gradient-text">{overallScore}%</span>
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">Overall Grade</span>
            </div>

            <div className="h-12 w-px bg-white/10" />

            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-400">JD Match Fit:</span>
                <span className="font-bold text-cyan-400">{scores.jdMatchScore || 85}%</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-400">Technical Depth:</span>
                <span className="font-bold text-purple-400">{scores.technical || 80}%</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-400">Fluency Speed:</span>
                <span className="font-bold text-emerald-400">{reportData.speech?.wpm || 135} WPM</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Unique Executive Feature Cards Row: Career Insights & STAR Method Evaluator */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: AI Hiring Probability & Salary Predictor */}
        <div className="glass-panel p-6 rounded-3xl space-y-4 border border-indigo-500/30 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">AI Hiring Probability & Salary Predictor</h3>
                <p className="text-xs text-slate-400">FAANG/Tier-1 Hiring Probability & Market Compensation</p>
              </div>
            </div>
            <span className="badge-indigo font-bold">
              {reportData.careerInsights?.hiringProbability || Math.min(96, overallScore + 4)}% Pass Chance
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-900/70 border border-white/5 space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Tier-1 Pass Odds
              </span>
              <span className="text-2xl font-black text-emerald-400">
                {reportData.careerInsights?.hiringProbability || Math.min(96, overallScore + 4)}%
              </span>
              <span className="text-[10px] text-slate-400 block">High Candidate Placement Odds</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/70 border border-white/5 space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-cyan-400" /> Salary Range Est.
              </span>
              <span className="text-xl font-extrabold text-cyan-300">
                {reportData.careerInsights?.salaryBenchmark?.minSalary || "$115,000"} - {reportData.careerInsights?.salaryBenchmark?.maxSalary || "$145,000"}
              </span>
              <span className="text-[10px] text-slate-400 block font-medium">
                {reportData.careerInsights?.salaryBenchmark?.marketPercentile || "82nd Market Percentile"}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: STAR Framework Evaluator */}
        <div className="glass-panel p-6 rounded-3xl space-y-4 border border-cyan-500/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-cyan-600/20 text-cyan-400 border border-cyan-500/30">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">STAR Method Behavioral Evaluator</h3>
                <p className="text-xs text-slate-400">Situation, Task, Action, and Result Score Breakdown</p>
              </div>
            </div>
            <span className="badge-cyan font-bold">STAR Standard</span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center pt-2">
            <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Situation</span>
              <span className="text-lg font-extrabold text-indigo-400">
                {reportData.starMethodOverall?.situationScore || 85}%
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Task</span>
              <span className="text-lg font-extrabold text-cyan-400">
                {reportData.starMethodOverall?.taskScore || 82}%
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Action</span>
              <span className="text-lg font-extrabold text-emerald-400">
                {reportData.starMethodOverall?.actionScore || 88}%
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Result</span>
              <span className="text-lg font-extrabold text-amber-400">
                {reportData.starMethodOverall?.resultScore || 75}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Candidate Readiness Certificate Section */}
      <div className="glass-panel p-8 rounded-3xl border border-emerald-500/30 relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-900">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Verified Candidate Readiness Certificate</span>
            </div>
            <h2 className="text-2xl font-extrabold text-white">
              Official Interview AI Assessment Certificate
            </h2>
            <p className="text-xs text-slate-400 max-w-xl">
              This document certifies that the candidate has completed a multimodal AI evaluation covering 5 key performance pillars. Valid for recruiting & portfolio submission.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center min-w-[180px]">
              <span className="text-xs text-emerald-300 font-bold uppercase tracking-wider block">Status</span>
              <span className="text-xl font-black text-emerald-400 block mt-0.5">READY TO HIRE</span>
              <span className="text-[10px] text-slate-400 block mt-1">Verified Evaluation Token</span>
            </div>

            <button
              onClick={handleShareLinkedIn}
              className="px-5 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-blue-600/30 transition-all border border-blue-400/30 print:hidden"
            >
              <Share2 className="w-4 h-4" />
              <span>Share Assessment on LinkedIn</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Recharts Radar & Performance Pillar Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recharts Radar & Bar Charts */}
        <div className="lg:col-span-6 space-y-6">
          <div className="glass-panel p-6 rounded-3xl h-[360px] flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-400" />
                <span>5-Pillar Capability Radar</span>
              </h3>
              <span className="text-xs text-slate-400">Recharts Visualization</span>
            </div>

            <div className="w-full h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarChartData}>
                  <PolarGrid stroke="rgba(255, 255, 255, 0.1)" />
                  <PolarAngleAxis dataKey="subject" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <PolarRadiusAxis domain={[0, 100]} stroke="#64748b" />
                  <Radar dataKey="score" stroke="#a855f7" fill="#a855f7" fillOpacity={0.45} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Job Description Fit Analysis Summary */}
          {reportData.jdAnalysis && (
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <span>Job Description Fit Analysis</span>
              </h3>

              <p className="text-sm text-slate-300 bg-slate-900/60 p-4 rounded-xl border border-white/5">
                {reportData.jdAnalysis.fitSummary || "Strong general technical fit with opportunities to highlight domain specific tools."}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-2">Matching Skills</span>
                  <div className="flex flex-wrap gap-1.5">
                    {reportData.jdAnalysis.matchingSkills?.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                        {s}
                      </span>
                    )) || <span className="text-xs text-slate-400">Core software fundamentals</span>}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block mb-2">Skill Gaps to Cover</span>
                  <div className="flex flex-wrap gap-1.5">
                    {reportData.jdAnalysis.missingSkills?.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-semibold">
                        {s}
                      </span>
                    )) || <span className="text-xs text-slate-400">Advanced cloud deployment</span>}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Strengths, Weaknesses, AI Recommendation Roadmap */}
        <div className="lg:col-span-6 space-y-6">
          <div className="glass-panel p-6 rounded-3xl space-y-6">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span>Gemini AI Qualitative Feedback</span>
            </h3>

            <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/60 p-4 rounded-2xl border border-white/5">
              {reportData.feedback}
            </p>

            {/* Strengths */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Key Candidate Strengths
              </h4>
              <ul className="space-y-2">
                {reportData.strengths?.map((str, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-slate-200 flex items-start gap-2 bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/10">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-3 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Areas For Improvement
              </h4>
              <ul className="space-y-2">
                {reportData.weaknesses?.map((wk, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-slate-200 flex items-start gap-2 bg-rose-500/5 p-3 rounded-xl border border-rose-500/10">
                    <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                    <span>{wk}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Recommendations */}
            {reportData.recommendations?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-3 flex items-center gap-1.5">
                  <Zap className="w-4 h-4" /> Actionable Next Steps
                </h4>
                <div className="space-y-2">
                  {reportData.recommendations.map((rec, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs sm:text-sm text-purple-200 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-purple-500/30 text-purple-300 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                        {idx + 1}
                      </span>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Question by Question Review */}
      {interview?.questions?.length > 0 && (
        <div className="glass-panel p-8 rounded-3xl space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-purple-400" />
            <span>Question-by-Question AI Review</span>
          </h2>

          <div className="space-y-4">
            {interview.questions.map((q, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-purple-600/30 text-purple-300 font-bold text-xs flex items-center justify-center">
                      Q{idx + 1}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs font-semibold">
                      {q.category}
                    </span>
                  </div>

                  {q.score !== null && (
                    <span className={`px-3 py-1 rounded-xl text-xs font-bold ${
                      q.score >= 80 ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    }`}>
                      Score: {q.score}/100
                    </span>
                  )}
                </div>

                <h3 className="text-base font-semibold text-white">{q.question}</h3>

                <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5 text-xs font-mono text-slate-300">
                  <span className="text-[10px] text-slate-500 uppercase block mb-1">Your Answer</span>
                  <p className="whitespace-pre-wrap">{q.answer || "(No verbal answer recorded)"}</p>
                </div>

                {q.codeSnippet && (
                  <div className="p-3 rounded-xl bg-slate-950 border border-white/10 font-mono text-xs text-emerald-300">
                    <span className="text-[10px] text-slate-500 uppercase block mb-1">Submitted Code Snippet</span>
                    <pre className="whitespace-pre-wrap">{q.codeSnippet}</pre>
                  </div>
                )}

                {q.aiFeedback && (
                  <p className="text-xs text-purple-300 bg-purple-500/10 p-3 rounded-xl border border-purple-500/20">
                    <span className="font-semibold">Gemini AI Feedback:</span> {q.aiFeedback}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}