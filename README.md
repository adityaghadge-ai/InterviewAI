# 🎯 InterviewAI — Multimodal AI Technical Mock Interview Platform

[![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20Express-339933?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![Google Gemini](https://img.shields.io/badge/AI-Google%20Gemini%202.0-8E75B2?style=for-the-badge&logo=google)](https://aistudio.google.com/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-TailwindCSS%20v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

**InterviewAI** is an enterprise-grade, multimodal AI mock interview web application designed to help software engineering candidates practice technical and behavioral interviews. It combines real-time computer vision, speech analytics, an embedded Monaco code editor, and Google Gemini LLMs to evaluate candidate readiness.

---

## 🌟 Key Features

### 1. 🤖 Multimodal AI Intelligence & Fallback Pipeline
- **Google Gemini 2.0 / 1.5 Integration**: Generates customized interview questions, parses resumes against Job Descriptions, and evaluates candidate responses live.
- **xAI Grok Fallback & Heuristic Engine**: Multi-tiered AI provider fallbacks (Gemini AI → Grok AI → Rule-Based Heuristics) guaranteeing 0% application crashes during rate limits or service outages.

### 2. 👁️ Real-Time Computer Vision & Speech Analytics
- **Facial Emotion Tracker (`face-api.js`)**: Runs browser-side SSD Mobilenet neural networks to track emotions (Confidence, Calmness, Neutrality, Nervousness).
- **Speech Analytics**: Tracks Words Per Minute (WPM), filler word count ("um", "like", "ah"), and speech fluency in real time.

### 3. 💻 Sandboxed Monaco Code Editor
- Embedded **Monaco Code Editor** with multi-language syntax highlighting (JavaScript, Python, C++, Java).
- Connected to **Piston Execution Engine API** to compile and run code live in the browser.

### 4. 🧠 Dynamic Probing & AI Copilot Hints
- **AI Follow-Up Challenge**: Gemini automatically detects shallow answers or specific tech claims and generates dynamic follow-up questions (`isFollowUp: true`).
- **AI Copilot Hint System**: Request directional hints during difficult coding questions with automatic score penalty tracking.

### 5. 📊 Executive Report & Analytics
- **5-Pillar Capability Radar**: Recharts visual breakdown of Confidence, Speech Fluency, Communication, Technical Depth, and JD Match Fit.
- **STAR Method Behavioral Evaluator**: Breaks down verbal answers into Situation, Task, Action, and Result component scores.
- **AI Hiring Probability & Salary Predictor**: Synthesizes FAANG/Tier-1 pass odds % and market salary percentile ranges.
- **Printable Executive PDF & Candidate Certificate**: Download official PDF report card and Candidate Readiness Certificate.
- **LinkedIn Assessment Sharing**: Single-click button to share verified assessment achievements to LinkedIn.

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[Candidate Browser / React UI] -->|Webcam & Audio| B[face-api.js & Speech Recognition]
    A -->|Live Coding| C[Monaco Editor & Piston Sandbox]
    A -->|API Requests| D[Node.js / Express Backend]
    D -->|Persistence| E[(MongoDB Database)]
    D -->|Primary LLM| F[Google Gemini AI API]
    D -->|Secondary Fallback| G[xAI Grok API]
    D -->|Final Fallback| H[Rule-Based Heuristic Evaluator]
    D -->|PDF & Reports| I[Recharts & Print Engine]
```

---

## 🛠️ Tech Stack

| Domain | Technology |
|---|---|
| **Frontend** | React 19, React Router v7, TailwindCSS v4, Lucide Icons |
| **3D & Graphics** | Three.js, React Three Fiber, Recharts |
| **Computer Vision** | `face-api.js` (SSD Mobilenet, Expression Net) |
| **Code Execution** | Monaco Editor, Piston Execution API |
| **Backend** | Node.js, Express.js, Mongoose, JWT Authentication |
| **Database** | MongoDB |
| **AI Services** | `@google/generative-ai` (Gemini 2.0 / 1.5), xAI Grok API |
| **Document Processing** | `pdf-parse-new` (PDF Resume Parsing) |

---

## 🚀 Quick Start & Installation

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally (`mongodb://localhost:27017`) or a MongoDB Atlas URI

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/InterviewAI.git
cd InterviewAI
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/interviewai
JWT_SECRET=your_jwt_secret_key_here
GEMINI_API_KEY=AIzaSy_your_free_google_ai_studio_key
GROK_API_KEY=xai_your_grok_key_optional
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser!

---

## 📑 License

This project is licensed under the [MIT License](LICENSE).
