import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, MessageCircle, User as UserIcon, Star, GraduationCap } from 'lucide-react';
import api from '../api';

const SeniorListing = () => {
  const [seniors, setSeniors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const [currentUser] = useState(JSON.parse(sessionStorage.getItem('user')) || {});
  const navigate = useNavigate();

  useEffect(() => {
    fetchSeniors();
  }, []);

  const fetchSeniors = async () => {
    try {
      const res = await api.get('/auth/seniors');
      setSeniors(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startChat = async (seniorId) => {
    try {
      const res = await api.post(`/chat/room?juniorId=${currentUser.id}&seniorId=${seniorId}`);
      navigate(`/chat/${res.data.id}`);
    } catch (err) {
      console.error(err);
      alert("Could not start chat");
    }
  };

  const filteredSeniors = seniors.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.domain.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDept === 'All' || s.department === filterDept;
    return matchesSearch && matchesDept;
  });

  const departments = ['All', ...new Set(seniors.map(s => s.department))];

  return (
    <div className="min-h-screen bg-surface p-6">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-4xl font-bold">Find a <span className="gradient-text">Mentor</span></h1>
            <p className="text-text-muted mt-2">Connect with experienced seniors from your department.</p>
          </motion.div>

          <div className="flex gap-4 w-full md:w-auto">
            <div className="relative flex-grow md:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
              <input 
                type="text" 
                placeholder="Search by name or domain..." 
                className="input-field pl-12"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
              <select 
                className="input-field pl-12 pr-10 appearance-none bg-surface"
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
              >
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse"></div>)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredSeniors.map((senior, i) => (
              <motion.div
                key={senior.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-panel p-8 relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <GraduationCap size={80} />
                </div>

                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center text-primary text-2xl font-bold">
                    {senior.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{senior.name}</h3>
                    <p className="text-text-muted text-sm">{senior.year} Year • {senior.department}</p>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-2 text-sm">
                    <Star size={16} className="text-yellow-500" />
                    <span className="font-medium text-primary">{senior.domain}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-text-muted">
                    <div className={`w-2 h-2 rounded-full ${senior.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    {senior.available ? 'Online' : 'Offline'}
                  </div>
                </div>

                <button 
                  onClick={() => startChat(senior.id)}
                  className="btn btn-primary w-full py-4 flex items-center justify-center gap-3"
                >
                  <MessageCircle size={20} /> Start Private Chat
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filteredSeniors.length === 0 && (
          <div className="text-center py-40">
            <UserIcon size={64} className="mx-auto text-white/10 mb-6" />
            <p className="text-text-muted text-xl">No mentors found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SeniorListing;
