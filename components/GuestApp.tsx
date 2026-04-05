import React, { useState, useEffect, useRef } from 'react';
import { User, Room, Reservation, ReservationStatus } from '../types';
import { generateConciergeResponse } from '../services/geminiService';
import { Mic, Send, Thermometer, Lamp, Lock, Utensils, Bed, Compass, CalendarCheck, Clock, CheckCircle } from 'lucide-react';
import BookingEngine from './pms/BookingEngine';

interface GuestAppProps {
  user: User;
  room: Room | undefined;
  reservation?: Reservation;
}

const GuestApp: React.FC<GuestAppProps> = ({ user, room, reservation }) => {
  const initialTab = reservation?.status === ReservationStatus.CHECKED_IN ? 'home' : 'booking';
  
  const [activeTab, setActiveTab] = useState<'home' | 'controls' | 'concierge' | 'booking'>(initialTab);
  const [messages, setMessages] = useState<{ id: string; text: string; sender: 'user' | 'ai' }[]>([
    { id: '1', text: `Welcome to Bahrain, Mr. ${user.fullName.split(' ')[1]}. How may I make your stay exceptional?`, sender: 'ai' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showLateCheckoutModal, setShowLateCheckoutModal] = useState(false);
  const [lateCheckoutTime, setLateCheckoutTime] = useState('1:00 PM');
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reservation?.status === ReservationStatus.CHECKED_IN && activeTab === 'booking') {
      setActiveTab('home');
    }
  }, [reservation]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    
    const newMsg = { id: Date.now().toString(), text: inputText, sender: 'user' as const };
    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    setIsTyping(true);

    const aiRes = await generateConciergeResponse(inputText, {
      name: user.fullName,
      preferences: user.preferences,
      loyalty: user.loyaltyTier,
      reservationId: reservation?.id
    });

    setIsTyping(false);
    setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: aiRes.text, sender: 'ai' }]);
  };

  const handleBookRoom = (roomTypeId: string) => {
    alert(`Booking initiated for room type: ${roomTypeId}. Redirecting to payment...`);
  };

  const handleLateCheckoutRequest = () => {
    setShowLateCheckoutModal(false);
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: `Request received: Late checkout for ${lateCheckoutTime}. Our Front Desk is reviewing availability and will confirm shortly.`,
        sender: 'ai'
      }]);
      setActiveTab('concierge');
    }, 500);
  };

  const renderHome = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="relative h-64 rounded-3xl overflow-hidden shadow-2xl border border-violet-900/30">
        <img src="https://picsum.photos/800/600?grayscale" alt="Manama Skyline" className="w-full h-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
        <div className="absolute bottom-6 left-6 right-6">
          <h2 className="text-3xl font-light tracking-tight text-white mb-1">Singularity Grand</h2>
          <p className="text-zinc-300 text-sm flex items-center gap-2">
            <Compass className="w-4 h-4 text-violet-500" /> Manama, Bahrain
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-zinc-900/50 backdrop-blur-md rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-2 hover:bg-zinc-800/50 transition cursor-pointer" onClick={() => setActiveTab('controls')}>
          <div className="p-3 bg-violet-500/10 rounded-full text-violet-500">
            <Bed className="w-6 h-6" />
          </div>
          <span className="text-zinc-200 text-sm font-medium">My Room</span>
        </div>
        <div className="p-4 bg-zinc-900/50 backdrop-blur-md rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-2 hover:bg-zinc-800/50 transition cursor-pointer">
          <div className="p-3 bg-cyan-500/10 rounded-full text-cyan-500">
            <Utensils className="w-6 h-6" />
          </div>
          <span className="text-zinc-200 text-sm font-medium">Dining (Halal)</span>
        </div>
      </div>

      <div className="p-5 bg-zinc-900/50 backdrop-blur-md rounded-2xl border border-white/5">
        <h3 className="text-zinc-500 text-xs uppercase tracking-wider mb-4 font-bold">Recommended for You</h3>
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {[1, 2, 3].map(i => (
            <div key={i} className="min-w-[160px] h-32 rounded-xl bg-zinc-800 relative overflow-hidden group">
               <img src={`https://picsum.photos/200/200?random=${i}`} className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition" />
               <div className="absolute bottom-2 left-2 text-xs font-bold text-white">Experience {i}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderControls = () => {
    if (!room) return <div className="p-8 text-center text-zinc-500">Please check in to access room controls.</div>;

    return (
      <div className="space-y-6 animate-fadeIn">
        <h2 className="text-2xl font-light text-zinc-100">Room {room.number}</h2>
        
        <div className="grid grid-cols-1 gap-4">
          <div className="p-6 bg-zinc-900/50 backdrop-blur-xl rounded-2xl border border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-zinc-950 rounded-full text-violet-500 border border-zinc-800">
                <Thermometer className="w-6 h-6" />
              </div>
              <div>
                <div className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">Climate</div>
                <div className="text-2xl text-zinc-100 font-light">{user.preferences.temperature}°C</div>
              </div>
            </div>
            <div className="flex gap-2">
               <button className="w-10 h-10 rounded-full bg-zinc-950 text-zinc-400 hover:bg-violet-600 hover:text-white transition flex items-center justify-center">-</button>
               <button className="w-10 h-10 rounded-full bg-zinc-950 text-zinc-400 hover:bg-violet-600 hover:text-white transition flex items-center justify-center">+</button>
            </div>
          </div>
  
          <div className="p-6 bg-zinc-900/50 backdrop-blur-xl rounded-2xl border border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-zinc-950 rounded-full text-violet-500 border border-zinc-800">
                <Lamp className="w-6 h-6" />
              </div>
              <div>
                <div className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">Ambience</div>
                <div className="text-2xl text-zinc-100 font-light">{user.preferences.lighting}</div>
              </div>
            </div>
            <input type="range" className="w-24 accent-violet-500 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer" />
          </div>
  
          <div className="p-6 bg-zinc-900/50 backdrop-blur-xl rounded-2xl border border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-zinc-950 rounded-full text-violet-500 border border-zinc-800">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">Door</div>
                <div className="text-lg text-teal-400 font-medium">Locked</div>
              </div>
            </div>
            <button className="px-4 py-2 bg-zinc-950 rounded-lg text-xs text-violet-400 border border-violet-500/20">Unlock</button>
          </div>

          <div className="p-6 bg-zinc-900/50 backdrop-blur-xl rounded-2xl border border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-zinc-950 rounded-full text-violet-500 border border-zinc-800">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">Checkout</div>
                <div className="text-lg text-zinc-100 font-medium">11:00 AM</div>
              </div>
            </div>
            <button
              onClick={() => setShowLateCheckoutModal(true)}
              className="px-4 py-2 bg-violet-600 rounded-lg text-xs text-white hover:bg-violet-500 transition shadow-lg shadow-violet-900/20"
            >
              Request Late
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderConcierge = () => (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-fadeIn">
      <div className="flex-1 overflow-y-auto space-y-4 p-2 scrollbar-hide" ref={scrollRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
              msg.sender === 'user' 
              ? 'bg-violet-600 text-white rounded-tr-none' 
              : 'bg-zinc-800 text-zinc-200 border border-white/5 rounded-tl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isTyping && <div className="text-zinc-500 text-xs italic ml-4">Singularity AI thinking...</div>}
      </div>
      
      <div className="mt-4 p-2 bg-zinc-900/80 backdrop-blur-md rounded-full border border-white/10 flex items-center gap-2">
        <button className="p-3 rounded-full hover:bg-zinc-800 text-zinc-400 transition">
          <Mic className="w-5 h-5" />
        </button>
        <input 
          type="text" 
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Ask Concierge..." 
          className="flex-1 bg-transparent border-none outline-none text-zinc-200 placeholder-zinc-600 text-sm"
        />
        <button 
          onClick={handleSendMessage}
          className="p-3 rounded-full bg-violet-600 text-white hover:bg-violet-500 transition shadow-lg shadow-violet-900/50">
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950 pb-24 font-sans selection:bg-violet-500/30">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 px-6 py-6 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800 flex justify-between items-center">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-violet-900/20">
          {user.loyaltyTier ? user.loyaltyTier[0] : 'G'}
        </div>
        <h1 className="text-xs tracking-[0.3em] text-zinc-400 font-bold uppercase">Singularity OS</h1>
        <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
          <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse shadow-[0_0_10px_#14b8a6]"></span>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-6">
        {activeTab === 'booking' && <BookingEngine onBook={handleBookRoom} />}
        {activeTab === 'home' && renderHome()}
        {activeTab === 'controls' && renderControls()}
        {activeTab === 'concierge' && renderConcierge()}
      </div>

      {/* Late Checkout Modal */}
      {showLateCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-zinc-900 border border-zinc-700 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full blur-[40px]"></div>

              <h3 className="text-xl font-light text-zinc-100 mb-2 relative z-10">Request Late Checkout</h3>
              <p className="text-sm text-zinc-400 mb-6 relative z-10">
                  Select your desired departure time.
              </p>

              <div className="grid grid-cols-2 gap-3 mb-6 relative z-10">
                {['12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM'].map(time => (
                  <button
                    key={time}
                    onClick={() => setLateCheckoutTime(time)}
                    className={`py-3 rounded-xl border text-sm font-medium transition flex flex-col items-center justify-center gap-1 ${
                      lateCheckoutTime === time
                        ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-900/30'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-500'
                    }`}
                  >
                      {time}
                      {time === '3:00 PM' && <span className="text-[9px] uppercase bg-zinc-950/50 px-1.5 rounded text-violet-200">Fee Applies</span>}
                  </button>
                ))}
              </div>

              <div className="flex gap-3 relative z-10">
                <button
                  onClick={() => setShowLateCheckoutModal(false)}
                  className="flex-1 py-3 bg-zinc-800 text-zinc-300 rounded-xl hover:bg-zinc-700 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLateCheckoutRequest}
                  className="flex-1 py-3 bg-violet-600 text-white rounded-xl hover:bg-violet-500 transition shadow-lg shadow-violet-900/20 font-medium"
                >
                  Confirm
                </button>
              </div>
          </div>
        </div>
      )}

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-800 py-4 px-8 flex justify-between items-center z-20">
        <button onClick={() => setActiveTab('booking')} className={`flex flex-col items-center gap-1 transition ${activeTab === 'booking' ? 'text-violet-500' : 'text-zinc-600'}`}>
          <CalendarCheck className="w-6 h-6" />
          <span className="text-[10px] uppercase tracking-widest font-bold">Book</span>
        </button>
        <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center gap-1 transition ${activeTab === 'home' ? 'text-violet-500' : 'text-zinc-600'}`}>
          <Compass className="w-6 h-6" />
          <span className="text-[10px] uppercase tracking-widest font-bold">Explore</span>
        </button>
        {reservation?.status === ReservationStatus.CHECKED_IN && (
          <button onClick={() => setActiveTab('controls')} className={`flex flex-col items-center gap-1 transition ${activeTab === 'controls' ? 'text-violet-500' : 'text-zinc-600'}`}>
            <Bed className="w-6 h-6" />
            <span className="text-[10px] uppercase tracking-widest font-bold">Room</span>
          </button>
        )}
        <button onClick={() => setActiveTab('concierge')} className={`flex flex-col items-center gap-1 transition ${activeTab === 'concierge' ? 'text-violet-500' : 'text-zinc-600'}`}>
          <div className="relative">
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-violet-500 rounded-full"></span>
            <Mic className="w-6 h-6" />
          </div>
          <span className="text-[10px] uppercase tracking-widest font-bold">AI</span>
        </button>
      </div>
    </div>
  );
};

export default GuestApp;