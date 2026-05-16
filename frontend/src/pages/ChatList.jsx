import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MessageSquare, Clock, User as UserIcon, ChevronRight } from 'lucide-react';
import api from '../api';

const ChatList = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [user] = useState(JSON.parse(sessionStorage.getItem('user')) || {});
  const navigate = useNavigate();

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await api.get(`/chat/rooms/${user.id}`);
      setRooms(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredRooms = rooms.filter(room => {
    const otherUser = user.role === 'JUNIOR' ? room.senior : room.junior;
    return otherUser.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-[#0b141a] text-[#e9edef]">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Your <span className="text-[#00a884]">Chats</span></h1>
            <p className="text-[#8696a0] mt-1">Direct conversations with your {user.role === 'JUNIOR' ? 'mentors' : 'juniors'}.</p>
          </div>
          <div className="p-3 bg-[#202c33] rounded-full text-[#00a884]">
            <MessageSquare size={24} />
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8696a0]" size={18} />
          <input 
            type="text" 
            placeholder="Search conversations..." 
            className="w-full bg-[#202c33] border-none rounded-xl px-12 py-3.5 focus:ring-1 focus:ring-[#00a884] transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-20 bg-[#202c33] rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : filteredRooms.length > 0 ? (
          <div className="space-y-1">
            {filteredRooms.map((room, i) => {
              const otherUser = user.role === 'JUNIOR' ? room.senior : room.junior;
              return (
                <motion.div
                  key={room.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => navigate(`/chat/${room.id}`)}
                  className="flex items-center gap-4 p-4 hover:bg-[#202c33] transition-colors cursor-pointer rounded-xl group border-b border-white/5"
                >
                  <div className="w-14 h-14 rounded-full bg-[#6a7175] flex items-center justify-center text-white text-xl font-bold">
                    {otherUser.name.charAt(0)}
                  </div>
                  <div className="flex-grow">
                    <div className="flex justify-between items-center mb-1">
                      <h3 className="font-semibold text-lg">{otherUser.name}</h3>
                      <span className="text-xs text-[#8696a0]">Today</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-[#8696a0] line-clamp-1">Click to open conversation</p>
                      <ChevronRight size={16} className="text-[#8696a0] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-40 bg-[#111b21] rounded-3xl border border-white/5">
            <UserIcon size={64} className="mx-auto text-white/5 mb-6" />
            <p className="text-[#8696a0] text-lg">No active conversations yet.</p>
            {user.role === 'JUNIOR' && (
              <button 
                onClick={() => navigate('/mentors')}
                className="mt-6 text-[#00a884] hover:underline font-medium"
              >
                Find a mentor to start chatting
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatList;
