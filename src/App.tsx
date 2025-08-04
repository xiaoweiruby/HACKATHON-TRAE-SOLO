import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import Home from "@/pages/Home";
import Auth from "@/pages/Auth";
import Projects from "@/pages/Projects";
import ProjectDetail from "@/pages/ProjectDetail";
import Leaderboard from "@/pages/Leaderboard";
import Submit from "@/pages/Submit";
import Profile from "@/pages/Profile";
import JudgeManagement from "@/pages/JudgeManagement";
import EventManagement from "@/pages/EventManagement";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/submit" element={<Submit />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/judge" element={<JudgeManagement />} />
          <Route path="/admin" element={<EventManagement />} />
        </Routes>
      </div>
    </Router>
  );
}
