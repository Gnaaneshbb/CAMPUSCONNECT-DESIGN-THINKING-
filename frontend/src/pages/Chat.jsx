import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { Send, ArrowLeft, MoreVertical, Paperclip, Smile, Search, Phone, Video, User, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import StarRating from '../components/StarRating';

const Chat = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [user] = useState(JSON.parse(sessionStorage.getItem('user')) || {});
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [room, setRoom] = useState(null);
  const [stompClient, setStompClient] = useState(null);
  const [connected, setConnected] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const scrollRef = useRef(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchRoomAndHistory();
    connectWebSocket();
    return () => disconnectWebSocket();
  }, [roomId]);

  useEffect(() => {
    if (!loading) {
      scrollToBottom();
    }
  }, [messages, loading]);

  const fetchRoomAndHistory = async () => {
    try {
      const [roomsRes, historyRes] = await Promise.all([
        api.get(`/chat/rooms/${user.id}`),
        api.get(`/chat/history/${roomId}`)
      ]);
      
      const currentRoom = roomsRes.data.find(r => r.id === parseInt(roomId));
      setRoom(currentRoom);
      
      setMessages(prev => {
        // Merge history with any messages already received via WebSocket
        const merged = [...historyRes.data];
        prev.forEach(msg => {
          if (!merged.find(m => m.id === msg.id)) {
            merged.push(msg);
          }
        });
        return merged.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      });
    } catch (err) {
      console.error("Chat Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const connectWebSocket = () => {
    const socket = new SockJS('http://localhost:8080/ws');
    const client = Stomp.over(socket);
    client.debug = null; // Disable logging

    client.connect({}, () => {
      setConnected(true);
      client.subscribe(`/topic/room/${roomId}`, (msg) => {
        const receivedMessage = JSON.parse(msg.body);
        setMessages((prev) => {
          // Prevent duplicates if the message we sent is echoed back
          if (prev.find(m => m.id === receivedMessage.id)) return prev;
          return [...prev, receivedMessage];
        });
      });
    }, (err) => {
      console.error('WebSocket Error:', err);
    });

    setStompClient(client);
  };

  const disconnectWebSocket = () => {
    if (stompClient) stompClient.disconnect();
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !stompClient) return;

    const chatMessage = {
      chatRoom: { id: parseInt(roomId) },
      sender: { id: user.id },
      messageText: newMessage,
      timestamp: new Date().toISOString()
    };

    stompClient.send("/app/chat.send", {}, JSON.stringify(chatMessage));
    setNewMessage('');
  };

  const scrollToBottom = () => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const fileMessage = {
        chatRoom: { id: parseInt(roomId) },
        sender: { id: user.id },
        messageText: `Shared a file: ${file.name}`,
        fileUrl: res.data,
        timestamp: new Date().toISOString()
      };

      stompClient.send("/app/chat.send", {}, JSON.stringify(fileMessage));
    } catch (err) {
      console.error(err);
      alert("File upload failed");
    }
  };

  const handleRateMentor = async (ratingData) => {
    try {
      await api.post(`/ratings/user/${otherUser.id}?studentId=${user.id}`, ratingData);
      setTimeout(() => setShowRatingModal(false), 2000);
    } catch (err) {
      console.error("Failed to rate mentor:", err);
      alert("Failed to submit rating.");
    }
  };

  const otherUser = room ? (user.role === 'JUNIOR' ? room.senior : room.junior) : null;

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-[#0b141a] text-[#e9edef] overflow-hidden">
      {/* Chat Header */}
      <div className="bg-[#202c33] px-4 py-3 flex items-center justify-between shadow-md z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-[#3b4a54] rounded-full transition-colors md:hidden">
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-3 cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-[#6a7175] flex items-center justify-center text-white font-bold text-lg">
              {otherUser ? otherUser.name.charAt(0) : '?'}
            </div>
            <div>
              <h3 className="font-medium text-[16px]">{otherUser ? otherUser.name : 'Loading...'}</h3>
              <p className="text-[12px] text-[#8696a0]">{connected ? 'online' : 'connecting...'}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-6 text-[#aebac1]">
          {user.role === 'JUNIOR' && (
            <Star 
              size={20} 
              className="cursor-pointer hover:text-yellow-400" 
              onClick={() => setShowRatingModal(true)}
              title="Rate Mentor"
            />
          )}
          <Video size={20} className="cursor-not-allowed opacity-50" />
          <Phone size={20} className="cursor-not-allowed opacity-50" />
          <Search size={20} className="cursor-pointer hover:text-white" />
          <MoreVertical size={20} className="cursor-pointer hover:text-white" />
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-grow overflow-y-auto px-6 py-4 space-y-2 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-fixed opacity-90">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#00a884]"></div>
            <p className="text-[#8696a0] text-sm animate-pulse">Loading messages...</p>
          </div>
        ) : (
          <>
            <AnimatePresence>
              {messages.map((msg, i) => {
                const isMe = msg.sender.id === user.id;
                return (
                  <motion.div 
                    key={msg.id || i}
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[65%] px-3 py-2 rounded-lg shadow-sm relative group ${
                      isMe ? 'bg-[#005c4b] rounded-tr-none' : 'bg-[#202c33] rounded-tl-none'
                    }`}>
                      <p className="text-[14.2px] leading-relaxed mb-1 pr-12 whitespace-pre-wrap">{msg.messageText}</p>
                      {msg.fileUrl && (
                        <a 
                          href={`http://localhost:8080${msg.fileUrl}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="block mt-2 p-2 bg-black/20 rounded border border-white/10 text-xs text-primary hover:underline"
                        >
                          📎 Download Attachment
                        </a>
                      )}
                      <span className="text-[11px] text-[#8696a0] absolute bottom-1 right-2 flex items-center gap-1">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {isMe && <span className="text-[#53bdeb] text-[16px]">✓✓</span>}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <div ref={scrollRef} />
          </>
        )}
      </div>

      {/* Message Input */}
      <div className="bg-[#202c33] px-4 py-3 flex items-center gap-4">
        <div className="flex items-center gap-4 text-[#aebac1]">
          <Smile size={24} className="cursor-pointer hover:text-white" />
          <input 
            type="file" 
            id="fileInput" 
            className="hidden" 
            onChange={handleFileUpload}
          />
          <label htmlFor="fileInput">
            <Paperclip size={24} className="cursor-pointer hover:text-white" />
          </label>
        </div>
        <form onSubmit={sendMessage} className="flex-grow flex items-center gap-4">
          <input 
            type="text" 
            placeholder="Type a message" 
            className="flex-grow bg-[#2a3942] rounded-lg px-4 py-2.5 text-sm focus:outline-none placeholder-[#8696a0]"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <button 
            type="submit"
            className="p-2.5 bg-primary rounded-full text-white shadow-lg active:scale-95 transition-transform"
          >
            <Send size={20} />
          </button>
        </form>
      </div>

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative text-black">
            <button 
              onClick={() => setShowRatingModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-black"
            >
              ✕
            </button>
            <h2 className="text-xl font-bold mb-2">Rate {otherUser?.name}</h2>
            <p className="text-sm text-gray-600 mb-4">Did this mentor help you? Give them a rating to award points!</p>
            <StarRating 
              title="Your Rating" 
              onSubmit={handleRateMentor}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
