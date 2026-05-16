import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layout, Image as ImageIcon, Check, ArrowLeft, Upload, Loader2 } from 'lucide-react';
import api from '../api';

const CreateClassroom = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: 'CSE',
    domain: 'Programming',
    coverImage: ''
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const user = JSON.parse(sessionStorage.getItem('user'));
  const navigate = useNavigate();

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const data = new FormData();
    data.append('file', file);

    try {
      const res = await api.post('/files/upload', data);
      setFormData({ ...formData, coverImage: res.data });
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post(`/classrooms/create?seniorId=${user.id}`, formData);
      navigate('/classrooms');
    } catch (err) {
      console.error("Failed to create classroom:", err);
      alert(err.response?.data || "Failed to create classroom");
    } finally {
      setLoading(false);
    }
  };

  const departments = ["CSE", "AI/ML", "ECE", "EEE", "MECH", "CIVIL"];
  const domains = ["Web Development", "Data Science", "Mobile App Dev", "Cybersecurity", "Cloud Computing", "Embedded Systems", "Programming"];

  return (
    <div className="min-h-screen bg-surface p-6 flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel w-full max-w-2xl p-10 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] -z-10"></div>
        
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-text-muted hover:text-primary transition-colors mb-8 text-sm"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <h1 className="text-3xl font-bold mb-2">Create a <span className="gradient-text">Learning Space</span></h1>
        <p className="text-text-muted mb-10">Set up a classroom to share your knowledge and materials with juniors.</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted">Classroom Title</label>
              <input 
                required
                type="text" 
                placeholder="e.g. Master C Programming"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary/50 outline-none transition-all"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted">Domain</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary/50 outline-none transition-all"
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
              >
                {domains.map(d => <option key={d} value={d} className="bg-surface">{d}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-text-muted">Description</label>
            <textarea 
              required
              rows="4"
              placeholder="What will students learn in this classroom?"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary/50 outline-none transition-all resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            ></textarea>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted">Department</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-primary/50 outline-none transition-all"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              >
                {departments.map(d => <option key={d} value={d} className="bg-surface">{d}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-text-muted">Cover Image (Optional)</label>
              <div className="relative">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="w-full bg-white/5 border border-dashed border-white/20 rounded-xl px-4 py-3 flex items-center justify-between transition-all group-hover:border-primary/50">
                  <span className="text-sm text-text-muted truncate max-w-[150px]">
                    {formData.coverImage ? "Image Uploaded" : "Choose Image"}
                  </span>
                  {uploading ? <Loader2 size={18} className="animate-spin text-primary" /> : formData.coverImage ? <Check size={18} className="text-green-500" /> : <Upload size={18} className="text-text-muted" />}
                </div>
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading || uploading}
            className="btn btn-primary w-full py-4 text-lg font-bold shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {loading ? <Loader2 className="animate-spin mx-auto" /> : "Launch Classroom"}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateClassroom;
