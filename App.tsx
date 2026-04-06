import React, { useState } from 'react';
import { User, RoleType, Room, ReservationStatus } from './types';
import { MOCK_GUEST, MOCK_STAFF, CURRENT_PROPERTY, ROOMS, RESERVATIONS } from './services/mockData';
import GuestApp from './components/GuestApp';
import OpsApp from './components/OpsApp';
import { Command, ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  const handleLogin = (role: RoleType) => {
    if (role === RoleType.GUEST) {
      setUser(MOCK_GUEST);
    } else {
      // Map MOCK_STAFF (EmployeeProfile) to User type structure
      setUser({
        principal: MOCK_STAFF.principal,
        role: MOCK_STAFF.role,
        fullName: MOCK_STAFF.fullName,
        hotelId: CURRENT_PROPERTY.id,
        preferences: {},
        valenceHistory: []
      });
    }
  };

  const handleLogout = () => setUser(null);

  const getUserReservation = (userId: string) => {
    return RESERVATIONS.find(r => 
      r.guestId === userId && 
      (r.status === ReservationStatus.CHECKED_IN || r.status === ReservationStatus.CONFIRMED)
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-violet-600/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-cyan-600/10 rounded-full blur-[100px]"></div>
        
        <div className="z-10 text-center space-y-8 p-8 backdrop-blur-sm">
          <div className="flex flex-col items-center space-y-4">
            <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl shadow-teal-900/20">
              <Command className="w-12 h-12 text-teal-400" />
            </div>
            <div>
              <h1 className="text-5xl md:text-7xl font-light text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-zinc-400 tracking-tighter">
                TRAVELBOOK
              </h1>
              <p className="text-teal-500 text-xs tracking-[0.6em] uppercase font-medium mt-2">Hotel OS — Partner Edition</p>
            </div>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 shadow-2xl backdrop-blur-xl max-w-md mx-auto w-full">
            <h2 className="text-zinc-300 mb-6 font-light text-sm uppercase tracking-widest">Identify Access Level</h2>
            
            <div className="space-y-4">
              <button 
                onClick={() => handleLogin(RoleType.GUEST)}
                className="w-full group relative overflow-hidden rounded-xl bg-zinc-950 p-4 transition-all hover:bg-zinc-900 border border-white/5 hover:border-violet-500/50"
              >
                <div className="relative z-10 flex items-center justify-center gap-2">
                   <span className="text-zinc-300 group-hover:text-violet-400 transition font-medium">Guest Portal</span>
                </div>
              </button>

              <button 
                onClick={() => handleLogin(RoleType.DIRECTOR_OPS)}
                className="w-full group relative overflow-hidden rounded-xl bg-zinc-800 p-4 transition-all hover:bg-zinc-700 border border-white/5 hover:border-cyan-500/50"
              >
                <div className="relative z-10 flex items-center justify-center gap-2">
                   <span className="text-zinc-300 group-hover:text-cyan-400 transition font-medium">Staff Terminal</span>
                </div>
              </button>
            </div>
            
            <div className="mt-6 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-teal-500/5 border border-teal-500/20">
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
              <span className="text-[10px] text-teal-400 font-semibold tracking-widest uppercase">TravelBook Partner</span>
            </div>
            <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-zinc-600">
              <ShieldCheck className="w-3 h-3" />
              Secured by Internet Computer Protocol
            </div>
          </div>
        </div>
      </div>
    );
  }

  const userReservation = user.role === RoleType.GUEST ? getUserReservation(user.principal) : undefined;
  const userRoom = userReservation?.roomId ? ROOMS.find(r => r.id === userReservation.roomId) : undefined;

  return (
    <>
      {user.role === RoleType.GUEST ? (
        <GuestApp 
          user={user} 
          room={userRoom}
          reservation={userReservation}
        />
      ) : (
        <OpsApp 
          user={user} 
          property={CURRENT_PROPERTY} 
          rooms={ROOMS} 
        />
      )}

      <button 
        onClick={handleLogout}
        className="fixed top-6 right-6 z-50 px-4 py-1.5 bg-zinc-900/80 backdrop-blur border border-zinc-800 text-zinc-500 text-xs rounded-full hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/20 transition"
      >
        Sign Out
      </button>
    </>
  );
};

export default App;