import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Plus, BookOpen, GraduationCap } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api';
import ClassroomCard from '../components/ClassroomCard';

const ClassroomListing = () => {
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(JSON.parse(sessionStorage.getItem('user')) || {});
  const [filters, setFilters] = useState({ department: '', domain: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchClassrooms();
  }, [filters]);

  const fetchClassrooms = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.department) params.append('department', filters.department);
      if (filters.domain) params.append('domain', filters.domain);
      
      const res = await api.get(`/classrooms?${params.toString()}`);
      setClassrooms(res.data);
    } catch (err) {
      console.error("Failed to fetch classrooms:", err);
    } finally {
      setLoading(false);
    }
  };

  const departments = ["CSE", "AI/ML", "ECE", "EEE", "MECH", "CIVIL"];
  const domains = ["Web Development", "Data Science", "Mobile App Dev", "Cybersecurity", "Cloud Computing", "Embedded Systems", "Programming"];

  return (
    <div className="min-h-screen bg-surface p-6">
      <div className="container mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-4xl font-bold flex items-center gap-3">
              <GraduationCap className="text-primary" size={36} />
              Classroom <span className="gradient-text">Explorer</span>
            </h1>
            <p className="text-text-muted mt-2">Discover subject-based learning spaces curated by seniors.</p>
          </motion.div>

          {user.role === 'SENIOR' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/create-classroom')}
              className="btn btn-primary flex items-center gap-2 shadow-lg shadow-primary/20"
            >
              <Plus size={20} /> Create Classroom
            </motion.button>
          )}
        </div>

        {/* Filters and Search */}
        <div className="glass-panel p-4 mb-10 flex flex-wrap gap-4 items-center justify-between border-white/5">
          <div className="flex flex-wrap gap-3 flex-1">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
              <input 
                type="text" 
                placeholder="Search classrooms..." 
                className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 focus:border-primary/50 outline-none transition-all"
              />
            </div>

            <select 
              value={filters.department}
              onChange={(e) => setFilters({ ...filters, department: e.target.value })}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-primary/50 outline-none cursor-pointer"
            >
              <option value="">All Departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>

            <select 
              value={filters.domain}
              onChange={(e) => setFilters({ ...filters, domain: e.target.value })}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-primary/50 outline-none cursor-pointer"
            >
              <option value="">All Domains</option>
              {domains.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {(filters.department || filters.domain) && (
            <button 
              onClick={() => setFilters({ department: '', domain: '' })}
              className="text-xs text-primary hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Classroom Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="glass-panel h-80 animate-pulse bg-white/5"></div>
            ))}
          </div>
        ) : classrooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {classrooms.map((classroom, index) => (
              <ClassroomCard 
                key={classroom.id} 
                classroom={classroom} 
                delay={index * 0.1}
                onClick={() => navigate(`/classroom/${classroom.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel text-center py-20 flex flex-col items-center border-white/5">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
              <BookOpen size={40} className="text-text-muted/40" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No classrooms found</h2>
            <p className="text-text-muted">Be the first to create a learning space for this category!</p>
            {user.role === 'SENIOR' && (
              <button 
                onClick={() => navigate('/create-classroom')}
                className="btn btn-primary mt-6"
              >
                Get Started
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassroomListing;
