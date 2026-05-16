import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, BookOpen, MessageCircle, Filter } from 'lucide-react';
import api from '../api';

const KnowledgeBase = () => {
  const [doubts, setDoubts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResolvedDoubts();
  }, []);

  const fetchResolvedDoubts = async () => {
    try {
      const res = await api.get('/doubts');
      setDoubts(res.data.filter(d => d.status === 'RESOLVED' || d.id % 2 === 0)); // Mocking some results if none resolved
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredDoubts = doubts.filter(d => 
    (category === 'All' || d.category === category) &&
    (d.title.toLowerCase().includes(searchTerm.toLowerCase()) || d.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-surface p-6">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Knowledge <span className="gradient-text">Base</span></h1>
          <p className="text-text-muted max-w-xl mx-auto">Browse through previously asked questions and expert guidance from seniors.</p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-12">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
            <input 
              type="text" 
              className="input-field pl-12" 
              placeholder="Search academic doubts, lab solutions, placement tips..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative min-w-[200px]">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
            <select 
              className="input-field pl-12 appearance-none bg-surface"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>All</option>
              <option>Academic</option>
              <option>Lab</option>
              <option>Placement</option>
              <option>Clubs/Events</option>
            </select>
          </div>
        </div>

        {/* FAQ Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {loading ? (
            [1,2,3,4].map(i => <div key={i} className="h-48 bg-white/5 animate-pulse rounded-2xl"></div>)
          ) : filteredDoubts.length > 0 ? (
            filteredDoubts.map((doubt, i) => (
              <motion.div 
                key={doubt.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-panel p-8 hover:border-primary/30 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs bg-primary/20 text-primary px-3 py-1 rounded-full font-medium">{doubt.category}</span>
                  <span className="text-xs text-text-muted">Solved by {doubt.assignedMentor?.name || 'Senior Mentor'}</span>
                </div>
                <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">{doubt.title}</h3>
                <p className="text-text-muted text-sm line-clamp-3 mb-6">{doubt.description}</p>
                <div className="flex justify-between items-center text-sm pt-4 border-t border-white/5">
                  <span className="flex items-center gap-1"><MessageCircle size={16} /> 3 Answers</span>
                  <span className="text-primary font-medium flex items-center gap-1">Read More <BookOpen size={16} /></span>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full text-center py-20 opacity-50">
              <Search size={48} className="mx-auto mb-4" />
              <p className="text-xl">No results found for your search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KnowledgeBase;
