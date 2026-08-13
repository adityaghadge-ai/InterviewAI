import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import InterviewSetupPage from "./pages/InterviewSetupPage.jsx";
import InterviewRoomPage from "./pages/InterviewRoomPage.jsx";
import ReportPage from "./pages/ReportPage.jsx";

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? children : <Navigate to="/auth" />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" /> : children;
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<PublicRoute><AuthPage /></PublicRoute>} />
      <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/interview/setup" element={<PrivateRoute><InterviewSetupPage /></PrivateRoute>} />
      <Route path="/interview/:id" element={<PrivateRoute><InterviewRoomPage /></PrivateRoute>} />
      <Route path="/report/:interviewId" element={<PrivateRoute><ReportPage /></PrivateRoute>} />
    </Routes>
  );
}

export default App;