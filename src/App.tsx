import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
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
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

export default function App() {
  // 认证状态管理
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 获取当前用户
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      setLoading(false)
    })

    // 监听认证状态变化
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-trae-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user} />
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
