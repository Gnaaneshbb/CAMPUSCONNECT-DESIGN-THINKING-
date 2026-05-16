import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, LayoutDashboard, BookOpen, LogOut, ShieldCheck, MessageSquare } from 'lucide-react';
import './index.css';

import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import AskDoubt from './pages/AskDoubt';
import AdminPanel from './pages/AdminPanel';
import KnowledgeBase from './pages/KnowledgeBase';
import DoubtDetails from './pages/DoubtDetails';
import SeniorListing from './pages/SeniorListing';
import Chat from './pages/Chat';
import ChatList from './pages/ChatList';
import ClassroomListing from './pages/ClassroomListing';
import CreateClassroom from './pages/CreateClassroom';
import ClassroomView from './pages/ClassroomView';

const ProtectedRoute = ({ children, role }) => {
  const user = JSON.parse(sessionStorage.getItem('user'));
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/dashboard" />;
  return children;
};

const NavLink = ({ to, icon, label }) => (
  <Link to={to} className="flex items-center gap-2 text-text-muted hover:text-primary transition-colors py-2">
    {icon} {label}
  </Link>
);

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('user'));
    } catch (e) {
      console.error("User data corruption:", e);
      sessionStorage.removeItem('user');
      return null;
    }
  });

  useEffect(() => {
    const handleAuthChange = () => {
      setUser(JSON.parse(sessionStorage.getItem('user')));
    };
    window.addEventListener('authChange', handleAuthChange);
    return () => window.removeEventListener('authChange', handleAuthChange);
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-surface flex flex-col">
        {/* Navbar */}
        <nav className="border-b border-white/10 bg-surface/50 backdrop-blur-xl sticky top-0 z-50">
          <div className="container mx-auto px-6 py-4 flex justify-between items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                <GraduationCap className="text-primary" size={24} />
              </div>
              <span className="text-xl font-bold tracking-tight">Campus<span className="gradient-text">Connect</span></span>
            </Link>

            <div className="hidden md:flex items-center gap-8 text-sm font-medium">
              {user && (
                <>
                  <NavLink to="/dashboard" icon={<LayoutDashboard size={18} />} label="Dashboard" />
                  <NavLink to="/knowledge" icon={<BookOpen size={18} />} label="FAQ" />
                  <NavLink to="/classrooms" icon={<GraduationCap size={18} />} label="Classrooms" />
                  <NavLink to="/messages" icon={<MessageSquare size={18} />} label="Messages" />
                  {user?.role === 'JUNIOR' && (
                    <NavLink to="/mentors" icon={<GraduationCap size={18} />} label="Find Mentors" />
                  )}
                  {user?.role === 'ADMIN' && (
                    <NavLink to="/admin" icon={<ShieldCheck size={18} />} label="Admin" />
                  )}
                </>
              )}
              {!user ? (
                <Link to="/login" className="btn btn-primary px-8">Join Now</Link>
              ) : (
                <button 
                  onClick={() => { sessionStorage.clear(); window.location.href = '/'; }}
                  className="p-2 hover:bg-white/5 rounded-full text-text-muted hover:text-white transition-colors"
                >
                  <LogOut size={20} />
                </button>
              )}
            </div>
          </div>
        </nav>
        
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<AuthPage initialMode="login" />} />
            <Route path="/register" element={<AuthPage initialMode="register" />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/ask-doubt" element={<ProtectedRoute role="JUNIOR"><AskDoubt /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminPanel /></ProtectedRoute>} />
            <Route path="/knowledge" element={<KnowledgeBase />} />
            <Route path="/doubt/:id" element={<DoubtDetails />} />
            <Route path="/mentors" element={<ProtectedRoute role="JUNIOR"><SeniorListing /></ProtectedRoute>} />
            <Route path="/messages" element={<ProtectedRoute><ChatList /></ProtectedRoute>} />
            <Route path="/chat/:roomId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
            <Route path="/classrooms" element={<ProtectedRoute><ClassroomListing /></ProtectedRoute>} />
            <Route path="/create-classroom" element={<ProtectedRoute role="SENIOR"><CreateClassroom /></ProtectedRoute>} />
            <Route path="/classroom/:id" element={<ProtectedRoute><ClassroomView /></ProtectedRoute>} />
          </Routes>
        </main>

        <footer className="py-12 border-t border-white/5 bg-surface text-center">
          <p className="text-text-muted text-sm">© 2024 CampusConnect. Bridging the gap between knowledge and curiosity.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
