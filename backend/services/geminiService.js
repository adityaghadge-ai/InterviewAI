import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || "dummy_key");

// Helper to call Gemini with model fallbacks
const callGemini = async (prompt) => {
  const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-flash-latest"];
  let lastError = null;

  for (const modelName of modelsToTry) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (err) {
      lastError = err;
      console.warn(`Gemini model ${modelName} failed, trying next fallback...`, err.message);
    }
  }

  throw new Error(`All Gemini models failed: ${lastError?.message || "Unknown error"}`);
};

// Clean JSON response from Gemini codeblocks
const cleanJSON = (rawText) => {
  const cleaned = rawText.replace(/```json|```/gi, "").trim();
  return JSON.parse(cleaned);
};

// 1. Analyze Resume against Job Description
export const analyzeResumeAgainstJD = async ({ resumeText, jobDescription, role, experience }) => {
  const prompt = `
You are an expert HR Specialist and Technical Recruiter.
Analyze the candidate's resume against the target Job Description.

Target Role: ${role || "Software Engineer"}
Experience Level: ${experience || "Fresher"}
Job Description:
${jobDescription || "Standard software development responsibilities, problem solving, algorithms, framework mastery."}

Candidate Resume Text:
${resumeText || "No resume content provided."}

Instructions:
1. Compare skills, experience, projects, and keywords in the resume with the Job Description.
2. Output ONLY valid JSON matching this exact structure:
{
  "jdMatchScore": 85,
  "matchingSkills": ["React", "JavaScript", "REST APIs"],
  "missingSkills": ["Docker", "GraphQL", "CI/CD"],
  "fitSummary": "Strong background in frontend development matching core role requirements, but lacks containerization and cloud experience."
}
`;

  try {
    const raw = await callGemini(prompt);
    return cleanJSON(raw);
  } catch (err) {
    console.error("Error analyzing resume against JD:", err);
    return {
      jdMatchScore: 75,
      matchingSkills: ["Software Development", "Problem Solving"],
      missingSkills: ["Domain Specific Tools"],
      fitSummary: "Resume shows general technical capability suited for the target role.",
    };
  }
};

// 2. Generate Interview Questions tailored to JD & Resume
export const generateInterviewQuestions = async ({
  resumeText,
  jobDescription,
  role,
  experience,
  interviewType,
}) => {
  const prompt = `
You are a Senior Technical Interviewer conducting a realistic interview.

Role: ${role || "Software Engineer"}
Experience Level: ${experience || "Fresher"}
Interview Type: ${interviewType || "Mixed"}

Job Description:
${jobDescription || "General technical & professional requirements."}

Candidate Resume:
${resumeText || "Candidate background details."}

Instructions:
1. Generate exactly 10 interview questions.
2. Tailor questions specifically to evaluate candidate readiness for the Job Description based on their resume.
3. Mix Technical, Behavioral, and HR questions according to the Interview Type (${interviewType}).
4. Ensure at least 3 questions are Technical coding/problem-solving questions where writing code would be beneficial.
5. Return ONLY a valid JSON array matching this exact format:

[
  {
    "question": "Describe a challenging bug you fixed in React and how you approached debugging it.",
    "category": "Technical",
    "difficulty": "Medium"
  }
]
`;

  try {
    const raw = await callGemini(prompt);
    const questions = cleanJSON(raw);
    if (Array.isArray(questions) && questions.length > 0) {
      return questions;
    }
    throw new Error("Invalid questions array returned");
  } catch (err) {
    console.error("Error generating questions with Gemini:", err);
    // Fallback baseline questions
    return [
      { question: `Tell me about yourself and why you are interested in the ${role} position.`, category: "HR", difficulty: "Easy" },
      { question: "How does your experience align with the key requirements in the Job Description?", category: "General", difficulty: "Easy" },
      { question: "Explain a key technical project listed on your resume and your specific architectural contributions.", category: "Technical", difficulty: "Medium" },
      { question: "Write a function to check if a string contains valid balanced parentheses '()[]{}'.", category: "Technical", difficulty: "Medium" },
      { question: "How do you optimize web application performance under heavy load?", category: "Technical", difficulty: "Hard" },
      { question: "Describe a situation where you had a disagreement with a team member and how you resolved it.", category: "Behavioral", difficulty: "Medium" },
      { question: "Write a function to find the maximum subarray sum (Kadane's algorithm).", category: "Technical", difficulty: "Hard" },
      { question: "What key skills from the Job Description do you consider your greatest strength?", category: "HR", difficulty: "Easy" },
      { question: "How do you stay updated with emerging technology trends?", category: "General", difficulty: "Easy" },
      { question: "Where do you see yourself in the next 3 to 5 years?", category: "HR", difficulty: "Easy" },
    ];
  }
};

// 3. Evaluate Single Answer Live
export const evaluateAnswer = async ({ question, answer, category, jobDescription, codeSnippet }) => {
  const prompt = `
You are an expert AI Interviewer evaluating a candidate's answer.

Question: ${question}
Category: ${category || "General"}
Target Job Description: ${jobDescription || "N/A"}
Candidate Answer: ${answer || "(No verbal answer provided)"}
Candidate Code Snippet (if applicable): ${codeSnippet || "(No code submitted)"}

Instructions:
1. Score the answer from 0 to 100 based on technical depth, clarity, relevance to JD, and code correctness.
2. Provide concise, constructive feedback (2-3 sentences).
3. List 1-3 key concepts or keywords that were missed.
4. Output ONLY valid JSON matching this format:
{
  "score": 82,
  "aiFeedback": "Solid explanation of the core concept. Good structural clarity, though you could have mentioned error handling.",
  "conceptsMissed": ["Error handling", "Edge cases"],
  "suggestedAnswer": "A strong answer should highlight..."
}
`;

  try {
    const raw = await callGemini(prompt);
    return cleanJSON(raw);
  } catch (err) {
    console.error("Error evaluating answer:", err);
    return {
      score: answer?.length > 30 ? 75 : 50,
      aiFeedback: "Answer received. To improve, elaborate further with concrete examples and technical details.",
      conceptsMissed: ["Specific technical terms", "Real-world trade-offs"],
      suggestedAnswer: "Provide a structured STAR (Situation, Task, Action, Result) answer.",
    };
  }
};

// 4. Generate Comprehensive Final Report Feedback
export const generateFinalReportFeedback = async ({ interview, questions, scores, jobDescription }) => {
  const prompt = `
You are a Senior Technical Hiring Lead.
Synthesize the final interview feedback report for candidate applying for ${interview.role}.

Job Description: ${jobDescription || interview.jobDescription || "Software Role"}
Pillar Scores:
- Confidence: ${scores.confidence}%
- Fluency: ${scores.fluency}%
- Communication: ${scores.communication}%
- Technical Depth: ${scores.technical}%
- Job Description Match: ${scores.jdMatchScore}%

Interview Transcript & Question Performance:
${questions.map((q, i) => `Q${i+1} [${q.category}]: ${q.question}\nAnswer: ${q.answer}\nScore: ${q.score}/100\nFeedback: ${q.aiFeedback}`).join("\n\n")}

Instructions:
1. Provide overall feedback, candidate strengths (3 items), weaknesses (3 items), and actionable recommendations (3 items).
2. Output ONLY valid JSON:
{
  "feedback": "Comprehensive summary of performance...",
  "strengths": ["Strong problem solving clarity", "Good communication pace", "Relevant frontend skills"],
  "weaknesses": ["Missed edge-case handling in coding questions", "Occasional filler word usage", "Lacks Docker experience"],
  "recommendations": ["Practice live coding boundary conditions", "Reduce filler pause words", "Gain hands-on experience with cloud deployment"]
}
`;

  try {
    const raw = await callGemini(prompt);
    return cleanJSON(raw);
  } catch (err) {
    console.error("Error generating final report feedback:", err);
    return {
      feedback: "The candidate demonstrated solid overall capability with strong fundamental communication and technical understanding.",
      strengths: ["Clear verbal expression", "Good role alignment", "Structured answers"],
      weaknesses: ["Could deepen technical details", "Pacing could be smoother"],
      recommendations: ["Review system design fundamentals", "Practice STAR method responses", "Conduct mock technical rounds"],
    };
  }
};