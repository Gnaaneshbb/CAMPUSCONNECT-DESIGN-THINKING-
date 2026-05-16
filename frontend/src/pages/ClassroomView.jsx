import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, ChevronDown, ChevronRight, FileText, Video, Plus, 
  MessageCircle, Send, User, Download, ExternalLink, Trash,
  Layers, Info, ShieldCheck, Lock, Loader2, Star
} from 'lucide-react';
import api from '../api';
import StarRating from '../components/StarRating';

const ClassroomView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('user'));
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('content'); // 'content' or 'discussion'
  const [openModules, setOpenModules] = useState({});
  const [newModule, setNewModule] = useState({ name: '', orderIndex: 0 });
  const [newMaterial, setNewMaterial] = useState({ title: '', type: 'PDF', fileUrl: '', videoLink: '', moduleId: null });
  const [showAddModule, setShowAddModule] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [discussion, setDiscussion] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    fetchClassroomDetails();
    fetchDiscussion();
  }, [id]);

  const fetchClassroomDetails = async () => {
    try {
      const res = await api.get(`/classrooms/${id}?userId=${user.id}`);
      setData(res.data);
      // Auto-open first module if exists
      if (res.data.modules?.length > 0) {
        setOpenModules({ [res.data.modules[0].id]: true });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDiscussion = async () => {
    try {
      const res = await api.get(`/classrooms/${id}/discussions`);
      setDiscussion(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleJoin = async () => {
    try {
      await api.post(`/classrooms/${id}/join?userId=${user.id}`);
      fetchClassroomDetails();
    } catch (err) {
      alert("Failed to join");
    }
  };

  const handleRateClassroom = async (ratingData) => {
    try {
      await api.post(`/ratings/classroom/${id}?studentId=${user.id}`, ratingData);
      fetchClassroomDetails(); // Refresh average rating
    } catch (err) {
      console.error(err);
      alert(err.response?.data || "Failed to submit rating");
    }
  };

  const toggleModule = (moduleId) => {
    setOpenModules(prev => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const handleAddModule = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/classrooms/${id}/modules`, newModule);
      setNewModule({ name: '', orderIndex: 0 });
      setShowAddModule(false);
      fetchClassroomDetails();
    } catch (err) {
      alert("Failed to add module");
    }
  };

  const handleFileUpload = async (e, moduleId) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/files/upload', formData);
      const materialData = {
        title: file.name,
        type: file.type.includes('pdf') ? 'PDF' : 'NOTE',
        fileUrl: res.data,
        moduleId: moduleId
      };
      await api.post(`/classrooms/modules/${moduleId}/materials`, materialData);
      fetchClassroomDetails();
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await api.post(`/classrooms/${id}/discussions?userId=${user.id}`, { message: newMessage });
      setNewMessage('');
      fetchDiscussion();
    } catch (err) {
      alert("Failed to send message");
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" size={48} /></div>;
  if (!data) return <div className="min-h-screen flex items-center justify-center">Classroom not found</div>;

  const { classroom, isEnrolled, isCreator, modules } = data;

  return (
    <div className="min-h-screen bg-surface">
      {/* Banner / Header */}
      <div className="h-64 relative overflow-hidden">
        {classroom.coverImage ? (
          <img src={classroom.coverImage} className="w-full h-full object-cover" alt="" />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-primary/20 via-surface to-secondary/20"></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent"></div>
        
        <div className="absolute bottom-0 left-0 w-full p-8 container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-primary/20 text-primary text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded">
                  {classroom.department}
                </span>
                <span className="text-text-muted text-sm flex items-center gap-1">
                  <User size={14} /> Created by {classroom.createdBy.name}
                </span>
              </div>
              <h1 className="text-4xl font-bold">{classroom.title}</h1>
              <p className="text-text-muted mt-2 max-w-2xl">{classroom.description}</p>
            </div>

            {!isEnrolled && !isCreator && (
              <button 
                onClick={handleJoin}
                className="btn btn-primary px-8 py-3 text-lg font-bold shadow-xl shadow-primary/20"
              >
                Enroll Now
              </button>
            )}

            {(isEnrolled || isCreator) && (
              <div className="flex bg-white/5 p-1 rounded-xl backdrop-blur-md border border-white/10">
                <button 
                  onClick={() => setActiveTab('content')}
                  className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'content' ? 'bg-primary text-white shadow-lg' : 'text-text-muted hover:text-white'}`}
                >
                  Learning Content
                </button>
                <button 
                  onClick={() => setActiveTab('discussion')}
                  className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'discussion' ? 'bg-primary text-white shadow-lg' : 'text-text-muted hover:text-white'}`}
                >
                  Discussions
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto p-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-3">
          {!isEnrolled && !isCreator ? (
            <div className="glass-panel p-12 text-center flex flex-col items-center">
              <Lock size={64} className="text-text-muted/20 mb-6" />
              <h2 className="text-2xl font-bold mb-4">Content Locked</h2>
              <p className="text-text-muted mb-8 max-w-md">Enroll in this classroom to access structured modules, learning materials, and participate in discussions.</p>
              <button onClick={handleJoin} className="btn btn-primary">Join Classroom</button>
            </div>
          ) : activeTab === 'content' ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Layers className="text-primary" size={24} /> 
                  Modules & Materials
                </h2>
                {isCreator && (
                  <button 
                    onClick={() => setShowAddModule(true)}
                    className="flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    <Plus size={16} /> Add Module
                  </button>
                )}
              </div>

              {showAddModule && (
                <motion.form 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleAddModule}
                  className="glass-panel p-6 border-primary/20 mb-6"
                >
                  <div className="flex gap-4">
                    <input 
                      required
                      placeholder="Module Name (e.g. Introduction)"
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-primary/50"
                      value={newModule.name}
                      onChange={e => setNewModule({...newModule, name: e.target.value})}
                    />
                    <input 
                      type="number"
                      placeholder="Order"
                      className="w-20 bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-primary/50"
                      value={newModule.orderIndex}
                      onChange={e => setNewModule({...newModule, orderIndex: parseInt(e.target.value)})}
                    />
                    <button type="submit" className="btn btn-primary px-6">Add</button>
                    <button type="button" onClick={() => setShowAddModule(false)} className="btn btn-secondary">Cancel</button>
                  </div>
                </motion.form>
              )}

              <div className="space-y-4">
                {modules?.length > 0 ? (
                  modules.map((module) => (
                    <div key={module.id} className="glass-panel overflow-hidden border-white/5">
                      <button 
                        onClick={() => toggleModule(module.id)}
                        className="w-full p-5 flex items-center justify-between hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary font-bold">
                            {module.name.charAt(0)}
                          </div>
                          <span className="text-lg font-semibold">{module.name}</span>
                        </div>
                        {openModules[module.id] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                      </button>

                      <AnimatePresence>
                        {openModules[module.id] && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-5 pb-5 border-t border-white/5 pt-4"
                          >
                            <div className="space-y-3">
                              {module.materials?.length > 0 ? (
                                module.materials.map(mat => (
                                  <div key={mat.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl group hover:bg-white/10 transition-colors">
                                    <div className="flex items-center gap-3">
                                      {mat.type === 'VIDEO' ? <Video size={18} className="text-red-400" /> : <FileText size={18} className="text-blue-400" />}
                                      <div>
                                        <p className="text-sm font-medium">{mat.title}</p>
                                        <p className="text-[10px] text-text-muted uppercase">{mat.type}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {mat.fileUrl && (
                                        <a href={`http://localhost:8080${mat.fileUrl}`} target="_blank" rel="noreferrer" className="p-2 hover:bg-primary/20 rounded-lg text-text-muted hover:text-primary transition-all">
                                          <Download size={16} />
                                        </a>
                                      )}
                                      {mat.videoLink && (
                                        <a href={mat.videoLink} target="_blank" rel="noreferrer" className="p-2 hover:bg-primary/20 rounded-lg text-text-muted hover:text-primary transition-all">
                                          <ExternalLink size={16} />
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <p className="text-xs text-text-muted italic">No materials uploaded yet.</p>
                              )}

                              {isCreator && (
                                <div className="mt-4 pt-4 border-t border-white/5 flex gap-4">
                                  <div className="relative flex-1">
                                    <input 
                                      type="file" 
                                      onChange={(e) => handleFileUpload(e, module.id)}
                                      className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                    <button className="w-full flex items-center justify-center gap-2 py-2 border border-dashed border-white/20 rounded-lg text-xs text-text-muted hover:border-primary hover:text-primary transition-all">
                                      {uploading ? <Loader2 size={14} className="animate-spin" /> : <><Plus size={14} /> Upload PDF/Notes</>}
                                    </button>
                                  </div>
                                  <button className="flex-1 flex items-center justify-center gap-2 py-2 border border-dashed border-white/20 rounded-lg text-xs text-text-muted hover:border-primary hover:text-primary transition-all">
                                    <Video size={14} /> Add Video Link
                                  </button>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-text-muted">
                    <BookOpen size={48} className="mx-auto mb-4 opacity-20" />
                    <p>No modules available yet.</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <MessageCircle className="text-primary" size={24} /> 
                Discussion Board
              </h2>

              <div className="glass-panel p-6 flex flex-col h-[600px]">
                <div className="flex-1 overflow-y-auto space-y-4 mb-6 pr-2 custom-scrollbar">
                  {discussion.map((msg, i) => (
                    <div key={msg.id} className={`flex gap-3 ${msg.user.id === user.id ? 'flex-row-reverse' : ''}`}>
                      <div className="w-8 h-8 rounded-full bg-white/5 flex-shrink-0 flex items-center justify-center text-xs font-bold border border-white/10">
                        {msg.user.name.charAt(0)}
                      </div>
                      <div className={`max-w-[70%] p-3 rounded-2xl ${msg.user.id === user.id ? 'bg-primary text-white rounded-tr-none' : 'bg-white/5 border border-white/10 rounded-tl-none'}`}>
                        <div className="flex justify-between items-center gap-4 mb-1">
                          <span className="text-[10px] font-bold opacity-70">{msg.user.name}</span>
                          <span className="text-[9px] opacity-50">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-sm">{msg.message}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="flex gap-3">
                  <input 
                    placeholder="Ask a doubt or share something..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50"
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary p-3 rounded-xl">
                    <Send size={20} />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="glass-panel p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Info size={18} className="text-primary" /> Details
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] text-text-muted uppercase tracking-wider">Domain</p>
                <p className="text-sm font-medium">{classroom.domain}</p>
              </div>
              <div>
                <p className="text-[10px] text-text-muted uppercase tracking-wider">Enrolled Students</p>
                <p className="text-sm font-medium">{classroom.enrolledCount || 0}</p>
              </div>
              <div>
                <p className="text-[10px] text-text-muted uppercase tracking-wider">Rating</p>
                <div className="flex items-center gap-1 mt-1">
                  <Star className="text-yellow-400 fill-yellow-400" size={16} />
                  <span className="text-sm font-bold">{classroom.averageRating ? classroom.averageRating.toFixed(1) : 'New'}</span>
                  <span className="text-xs text-text-muted">({classroom.ratingCount || 0} reviews)</span>
                </div>
              </div>
              <div className="pt-4 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-green-500" />
                  <span className="text-xs text-text-muted">Senior Verified Content</span>
                </div>
              </div>
            </div>
          </div>

          {isEnrolled && !isCreator && (
            <StarRating 
              title="Rate this Classroom"
              onSubmit={handleRateClassroom}
            />
          )}

          <div className="glass-panel p-6 bg-gradient-to-br from-primary/10 to-transparent">
            <h3 className="text-lg font-bold mb-2">My Progress</h3>
            <div className="w-full bg-white/10 h-2 rounded-full mt-4">
              <div className="bg-primary h-full rounded-full" style={{ width: isEnrolled ? '15%' : '0%' }}></div>
            </div>
            <p className="text-xs text-text-muted mt-2">{isEnrolled ? "2/12 materials viewed" : "Enroll to track progress"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClassroomView;
