import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, AlertTriangle, BarChart3, ShieldAlert, Trash2 } from 'lucide-react';
import api from '../api';

const AdminPanel = () => {
  const [analytics, setAnalytics] = useState({ totalUsers: 0, totalDoubts: 0, totalSeniors: 0 });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [anaRes, usersRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users')
      ]);
      setAnalytics(anaRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.delete(`/admin/users/${id}`);
        setUsers(users.filter(u => u.id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-surface p-6">
      <div className="container mx-auto">
        <h1 className="text-4xl font-bold mb-8 flex items-center gap-3">
          <ShieldAlert className="text-primary" size={40} /> Admin <span className="gradient-text">Moderation</span>
        </h1>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <AnalyticCard icon={<Users />} label="Total Users" value={analytics.totalUsers} color="text-primary" />
          <AnalyticCard icon={<AlertTriangle />} label="Total Doubts" value={analytics.totalDoubts} color="text-yellow-500" />
          <AnalyticCard icon={<BarChart3 />} label="Senior Mentors" value={analytics.totalSeniors} color="text-green-500" />
        </div>

        {/* User Management Table */}
        <div className="glass-panel overflow-hidden">
          <div className="p-6 border-b border-white/5">
            <h2 className="text-xl font-bold">User Management</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/5 text-text-muted text-sm uppercase">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Points</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-medium">{user.name}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-md ${
                        user.role === 'ADMIN' ? 'bg-red-500/20 text-red-400' : 
                        user.role === 'SENIOR' ? 'bg-green-500/20 text-green-400' : 'bg-primary/20 text-primary'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-text-muted">{user.department}</td>
                    <td className="px-6 py-4 font-bold">{user.points || 0}</td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => deleteUser(user.id)}
                        className="text-red-500 hover:text-red-400 p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const AnalyticCard = ({ icon, label, value, color }) => (
  <div className="glass-panel p-8 flex items-center gap-6">
    <div className={`p-4 bg-white/5 rounded-2xl ${color}`}>{icon}</div>
    <div>
      <p className="text-sm text-text-muted">{label}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  </div>
);

export default AdminPanel;
