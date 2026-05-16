import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Send, ChevronLeft, ShieldCheck } from 'lucide-react';
import api from '../api';

const AskDoubt = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Academic',
    anonymous: false
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('user')) || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/doubts', {
        ...formData,
        studentId: user.id
      });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert('Failed to post doubt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface p-6 flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-text-muted hover:text-white mb-8 transition-colors"
        >
          <ChevronLeft size={20} /> Back to Dashboard
        </button>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-8"
        >
          <h1 className="text-3xl font-bold mb-2">Ask Your <span className="gradient-text">Doubt</span></h1>
          <p className="text-text-muted mb-8">Be descriptive to get the best guidance from seniors.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted">Doubt Title</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g., Struggling with Redux Toolkit setup"
                required
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
              {formData.title.length > 5 && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-white/5 border border-white/10 rounded-xl p-4 mt-2"
                >
                  <p className="text-xs text-primary font-bold uppercase mb-2">Similar Questions Found:</p>
                  <ul className="text-xs space-y-2 text-text-muted">
                    <li className="hover:text-white cursor-pointer">• How do I implement {formData.title.split(' ').slice(-1)} in React?</li>
                    <li className="hover:text-white cursor-pointer">• Best practices for {formData.title.split(' ').slice(0, 2).join(' ')}</li>
                  </ul>
                </motion.div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-muted">Category</label>
                <select 
                  className="input-field appearance-none bg-surface"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  <option>Academic</option>
                  <option>Lab</option>
                  <option>Placement</option>
                  <option>Clubs/Events</option>
                </select>
              </div>
              <div className="flex items-end pb-3">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      className="sr-only"
                      checked={formData.anonymous}
                      onChange={(e) => setFormData({...formData, anonymous: e.target.checked})}
                    />
                    <div className={`w-10 h-6 rounded-full transition-colors ${formData.anonymous ? 'bg-primary' : 'bg-white/10'}`}></div>
                    <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.anonymous ? 'translate-x-4' : ''}`}></div>
                  </div>
                  <span className="text-sm text-text-muted group-hover:text-white transition-colors">Post Anonymously</span>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted">Detailed Description</label>
              <textarea 
                className="input-field min-h-[150px] resize-none"
                placeholder="Explain what you've tried and where you're stuck..."
                required
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              ></textarea>
            </div>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex gap-4 items-start">
              <ShieldCheck className="text-primary shrink-0" size={24} />
              <p className="text-xs text-text-muted leading-relaxed">
                Your doubt will be automatically matched with a senior from the **{user.department}** department who specializes in **{user.domain}**.
              </p>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn btn-primary w-full py-4 text-lg"
            >
              {loading ? 'Posting...' : <><Send size={20} /> Post Doubt</>}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default AskDoubt;
