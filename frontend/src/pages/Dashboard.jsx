import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Award, CheckCircle, Clock, Plus, LogOut, Search, BookOpen } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
  const [user, setUser] = useState(JSON.parse(sessionStorage.getItem('user')) || {});
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
    fetchDoubts();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get(`/auth/profile/${user.id}`);
      setUser(res.data);
      sessionStorage.setItem('user', JSON.stringify(res.data));
      window.dispatchEvent(new Event('authChange'));
    } catch (err) {
      console.error("Failed to sync profile:", err);
    }
  };

  const fetchDoubts = async () => {
    try {
      const endpoint = user.role === 'JUNIOR' ? `/doubts/student/${user.id}` : `/doubts/mentor/${user.id}`;
      const res = await api.get(endpoint);
      setDoubts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-surface p-6">
      <div className="container mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-10 animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold">Welcome, <span className="gradient-text">{user.name}</span></h1>
            <p className="text-text-muted mt-1">{user.role} • {user.department}</p>
          </div>
          <div className="flex gap-4">
            {user.role === 'JUNIOR' && (
              <button 
                onClick={() => navigate('/ask-doubt')}
                className="btn btn-primary"
              >
                <Plus size={20} /> Ask Doubt
              </button>
            )}
            <button onClick={handleLogout} className="btn btn-secondary">
              <LogOut size={20} /> Logout
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <StatCard 
            icon={<MessageSquare className="text-primary" />} 
            label={user.role === 'JUNIOR' ? "Doubts Asked" : "Assigned Doubts"} 
            value={doubts.length} 
            delay={0.1}
          />
          <StatCard 
            icon={<CheckCircle className="text-green-500" />} 
            label="Resolved" 
            value={doubts.filter(d => d.status === 'RESOLVED').length} 
            delay={0.2}
          />
          <StatCard 
            icon={<Award className="text-yellow-500" />} 
            label="Points" 
            value={user.points || 0} 
            delay={0.3}
          />
        </div>

        {/* Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main List */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Clock className="text-primary" /> Recent Activity
            </h2>
            
            {loading ? (
              <div className="animate-pulse space-y-4">
                {[1, 2, 3].map(i => <div key={i} className="h-32 bg-white/5 rounded-2xl"></div>)}
              </div>
            ) : doubts.length > 0 ? (
              doubts.map((doubt, i) => (
                <DoubtCard key={doubt.id} doubt={doubt} delay={i * 0.1} onClick={() => navigate(`/doubt/${doubt.id}`)} />
              ))
            ) : (
              <div className="glass-panel text-center py-20">
                <p className="text-text-muted">No doubts found. Start your journey by asking one!</p>
              </div>
            )}
          </div>

          {/* Sidebar / Recommendations */}
          <div className="space-y-6">
            <div className="glass-panel p-6">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Search size={20} className="text-primary" /> FAQ Suggestion
              </h3>
              <p className="text-sm text-text-muted mb-4">Common questions from {user.department}:</p>
              <ul className="space-y-3">
                <li className="text-sm hover:text-primary cursor-pointer border-b border-white/5 pb-2">How to start with DSA in 2nd year?</li>
                <li className="text-sm hover:text-primary cursor-pointer border-b border-white/5 pb-2">Best labs for AI/ML projects?</li>
                <li className="text-sm hover:text-primary cursor-pointer">Placement guidelines for {user.department}.</li>
              </ul>
            </div>

            <div className="glass-panel p-6 bg-gradient-to-br from-secondary/10 to-transparent">
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <BookOpen size={20} className="text-secondary" /> Learning Modules
              </h3>
              <p className="text-sm text-text-muted mb-4">Access structured courses and materials shared by seniors.</p>
              <button 
                onClick={() => navigate('/classrooms')}
                className="btn btn-secondary w-full"
              >
                Browse Classrooms
              </button>
            </div>

            {user.role === 'SENIOR' && (
              <div className="glass-panel p-6 bg-gradient-to-br from-primary/10 to-transparent">
                <h3 className="text-xl font-bold mb-2">Mentor Level</h3>
                <div className="w-full bg-white/10 h-2 rounded-full mt-4">
                  <div className="bg-primary h-full rounded-full" style={{ width: '45%' }}></div>
                </div>
                <p className="text-xs text-text-muted mt-2">55 more points to Silver Mentor</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass-panel p-6 flex items-center gap-4"
  >
    <div className="p-4 bg-white/5 rounded-2xl">{icon}</div>
    <div>
      <p className="text-sm text-text-muted">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </motion.div>
);

const DoubtCard = ({ doubt, delay, onClick }) => (
  <motion.div 
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay }}
    onClick={onClick}
    className="glass-panel p-6 hover:border-primary/50 transition-colors cursor-pointer group"
  >
    <div className="flex justify-between items-start mb-2">
      <span className={`text-xs px-2 py-1 rounded-md font-medium ${
        doubt.status === 'RESOLVED' ? 'bg-green-500/20 text-green-400' : 
        doubt.status === 'ASSIGNED' ? 'bg-primary/20 text-primary' : 'bg-yellow-500/20 text-yellow-400'
      }`}>
        {doubt.status}
      </span>
      <span className="text-xs text-text-muted">{new Date(doubt.createdAt).toLocaleDateString()}</span>
    </div>
    <h3 className="text-xl font-semibold group-hover:text-primary transition-colors">{doubt.title}</h3>
    <p className="text-text-muted mt-2 line-clamp-2">{doubt.description}</p>
    <div className="mt-4 flex items-center gap-4">
      <span className="text-xs bg-white/5 px-3 py-1 rounded-full">{doubt.category}</span>
      {doubt.anonymous && <span className="text-xs italic text-text-muted">Posted Anonymously</span>}
    </div>
  </motion.div>
);

export default Dashboard;
