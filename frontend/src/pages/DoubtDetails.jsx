import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, User, Calendar, CheckCircle2, ArrowLeft, MessageSquare } from 'lucide-react';
import api from '../api';
import StarRating from '../components/StarRating';

const DoubtDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user] = useState(JSON.parse(sessionStorage.getItem('user')) || {});
  const [doubt, setDoubt] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [newAnswer, setNewAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDoubtDetails();
  }, [id]);

  const fetchDoubtDetails = async () => {
    try {
      // In a real app, you'd have a specific endpoint for single doubt
      // For now, we'll fetch all and filter or use a generic endpoint if available
      const res = await api.get(`/doubts`);
      const found = res.data.find(d => d.id === parseInt(id));
      setDoubt(found);
      
      const ansRes = await api.get(`/answers/doubt/${id}`);
      setAnswers(ansRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!newAnswer.trim()) return;

    setSubmitting(true);
    try {
      await api.post('/answers', {
        doubtId: doubt.id,
        mentorId: user.id,
        answerText: newAnswer
      });
      setNewAnswer('');
      fetchDoubtDetails(); // Refresh to show new answer and updated status
    } catch (err) {
      console.error(err);
      alert("Failed to post answer");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRateAnswer = async (answerId, ratingData) => {
    try {
      await api.post(`/ratings/answer/${answerId}`, ratingData);
      // Optional: Fetch doubt details to update UI if we were showing average rating
    } catch (err) {
      console.error("Failed to rate answer:", err);
      alert("Failed to submit rating.");
    }
  };

  if (loading) return <div className="min-h-screen bg-surface flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div>;
  if (!doubt) return <div className="min-h-screen bg-surface p-10 text-center text-white">Doubt not found.</div>;

  return (
    <div className="min-h-screen bg-surface pb-20">
      <div className="container mx-auto px-6 pt-10">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-text-muted hover:text-white transition-colors mb-8"
        >
          <ArrowLeft size={20} /> Back to Dashboard
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Doubt Column */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-8"
            >
              <div className="flex justify-between items-start mb-6">
                <span className={`px-4 py-1 rounded-full text-xs font-bold ${
                  doubt.status === 'RESOLVED' ? 'bg-green-500/20 text-green-400' : 'bg-primary/20 text-primary'
                }`}>
                  {doubt.status}
                </span>
                <div className="flex items-center gap-2 text-text-muted text-sm">
                  <Calendar size={16} />
                  {new Date(doubt.createdAt).toLocaleDateString()}
                </div>
              </div>

              <h1 className="text-4xl font-bold mb-6">{doubt.title}</h1>
              <div className="p-6 bg-white/5 rounded-2xl mb-8 leading-relaxed text-lg border border-white/5">
                {doubt.description}
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                    {doubt.anonymous ? '?' : doubt.student.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium">{doubt.anonymous ? 'Anonymous Student' : doubt.student.name}</p>
                    <p className="text-xs text-text-muted">{doubt.category} • {doubt.student.department}</p>
                  </div>
                </div>

                {/* Chat Button */}
                {doubt.mentor && (user.id === doubt.student.id || user.id === doubt.mentor.id) && (
                  <button 
                    onClick={async () => {
                      try {
                        const res = await api.post(`/chat/room?juniorId=${doubt.student.id}&seniorId=${doubt.mentor.id}`);
                        navigate(`/chat/${res.data.id}`);
                      } catch (err) {
                        console.error(err);
                        alert("Could not open chat");
                      }
                    }}
                    className="btn btn-secondary gap-2"
                  >
                    <MessageSquare size={18} /> Chat with {user.id === doubt.student.id ? 'Mentor' : 'Student'}
                  </button>
                )}
              </div>
            </motion.div>

            {/* Answer Section */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <MessageSquare className="text-primary" /> 
                {answers.length} {answers.length === 1 ? 'Response' : 'Responses'}
              </h2>
              
              <AnimatePresence>
                {answers.map((ans, i) => (
                  <motion.div 
                    key={ans.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-panel p-6 border-l-4 border-l-green-500"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 font-bold">
                        {ans.mentor.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{ans.mentor.name} <span className="text-xs font-normal text-text-muted ml-2">Senior Mentor</span></p>
                        <p className="text-[10px] text-text-muted">{new Date(ans.createdAt).toLocaleString()}</p>
                      </div>
                      <CheckCircle2 size={18} className="text-green-500 ml-auto" />
                    </div>
                    <p className="text-white leading-relaxed">{ans.answerText}</p>
                    {user.id === doubt.student.id && (
                      <StarRating 
                        title={`Rate ${ans.mentor.name}'s Answer`} 
                        onSubmit={(data) => handleRateAnswer(ans.id, data)}
                      />
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>

              {doubt.status !== 'RESOLVED' && user.role === 'SENIOR' && (
                <motion.form 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={handleSubmitAnswer}
                  className="glass-panel p-6"
                >
                  <label className="block text-sm font-medium mb-3">Your Guidance</label>
                  <textarea 
                    className="input-field min-h-[150px] mb-4"
                    placeholder="Provide a detailed solution or guidance..."
                    value={newAnswer}
                    onChange={(e) => setNewAnswer(e.target.value)}
                  ></textarea>
                  <button 
                    type="submit" 
                    disabled={submitting}
                    className="btn btn-primary w-full py-4 text-lg"
                  >
                    {submitting ? 'Posting...' : <><Send size={20} /> Submit Answer & Earn 10 Points</>}
                  </button>
                </motion.form>
              )}
            </div>
          </div>

          {/* Side Info */}
          <div className="space-y-6">
            <div className="glass-panel p-6">
              <h3 className="font-bold mb-4">About this Doubt</h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-muted">Domain</span>
                  <span className="font-medium text-primary">{doubt.student.domain}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Urgency</span>
                  <span className="font-medium">Normal</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Year</span>
                  <span className="font-medium">{doubt.student.year} Year</span>
                </div>
              </div>
            </div>

            {doubt.status === 'RESOLVED' && (
              <div className="glass-panel p-6 bg-green-500/10 border-green-500/20 text-center">
                <CheckCircle2 size={48} className="mx-auto text-green-500 mb-4" />
                <h3 className="font-bold text-green-400">Resolved</h3>
                <p className="text-sm text-text-muted mt-2">This query has been successfully answered by a mentor.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoubtDetails;
