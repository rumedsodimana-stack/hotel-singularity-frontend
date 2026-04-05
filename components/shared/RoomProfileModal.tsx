
import React, { useState } from 'react';
import { Room, RoomStatus, User, Reservation, LoyaltyTier } from '../../types';
import { RESERVATIONS, GUESTS, CLEANING_HISTORY, ROOM_MAINTENANCE_LOG, ROOM_ASSETS, FOLIOS, CURRENT_PROPERTY } from '../../services/mockData';
import { X, MapPin, User as UserIcon, Calendar, CheckCircle, AlertTriangle, Activity, Wrench, DollarSign, Clock, Lock, Thermometer, ShieldCheck, Hash, ChevronRight } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from 'recharts';
import GuestProfileModal from './GuestProfileModal';

interface RoomProfileModalProps {
  room: Room;
  onClose: () => void;
}

const RoomProfileModal: React.FC<RoomProfileModalProps> = ({ room, onClose }) => {
  const [activeTab, setActiveTab] = useState<'Overview' | 'History' | 'Maintenance' | 'Financials'>('Overview');
  
  // Drill Down State
  const [drillGuest, setDrillGuest] = useState<User | null>(null);

  // Hydrate Data
  const currentRes = RESERVATIONS.find(r => r.roomId === room.id && (r.status === 'Checked In' || r.status === 'Confirmed'));
  const currentGuest = currentRes ? GUESTS.find(g => g.principal === currentRes.guestId) : null;
  const history = RESERVATIONS.filter(r => r.roomId === room.id && r.status === 'Checked Out').sort((a,b) => new Date(b.checkOut).getTime() - new Date(a.checkOut).getTime());
  const maintenance = ROOM_MAINTENANCE_LOG.filter(m => m.roomId === room.id);
  const cleaning = CLEANING_HISTORY.filter(c => c.roomId === room.id);
  const assets = ROOM_ASSETS;

  const getStatusColor = (status: RoomStatus | string) => {
      switch (status) {
          case 'Clean/Ready': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50';
          case 'Occupied': return 'bg-violet-500/20 text-violet-400 border-violet-500/50';
          case 'Dirty/Departure': return 'bg-rose-500/20 text-rose-400 border-rose-500/50';
          case 'Maintenance': return 'bg-zinc-700/50 text-zinc-400 border-zinc-600';
          default: return 'bg-amber-500/20 text-amber-400 border-amber-500/50';
      }
  };

  const handleGuestClick = (guest: User) => {
      setDrillGuest(guest);
  };

  const renderOverview = () => (
      <div className="grid grid-cols-2 gap-6 animate-fadeIn">
          <div className="space-y-6">
              <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800">
                  <h4 className="text-xs text-zinc-500 uppercase font-bold mb-4 flex items-center justify-between">
                      <span>Current Status</span>
                      <span className="font-mono text-[10px] text-zinc-600">SYS_ID: {room.id}</span>
                  </h4>
                  <div className="flex items-center gap-4 mb-4">
                      <div className={`px-4 py-1.5 rounded-full border text-sm font-bold ${getStatusColor(room.status)}`}>
                          {room.status}
                      </div>
                      <div className="text-zinc-400 text-xs flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Last Cleaned: {cleaning[0] ? new Date(cleaning[0].date).toLocaleDateString() : 'N/A'}
                      </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 flex flex-col items-center">
                          <Thermometer className="w-5 h-5 text-amber-500 mb-1" />
                          <span className="text-xl font-mono text-zinc-200">{room.iotStatus.temp}°C</span>
                          <span className="text-[10px] text-zinc-500">Climate</span>
                      </div>
                      <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 flex flex-col items-center">
                          <Lock className={`w-5 h-5 mb-1 ${room.iotStatus.doorLocked ? 'text-emerald-500' : 'text-rose-500'}`} />
                          <span className="text-xl font-mono text-zinc-200">{room.iotStatus.doorLocked ? 'Locked' : 'Open'}</span>
                          <span className="text-[10px] text-zinc-500">Security</span>
                      </div>
                  </div>
              </div>

              {currentGuest ? (
                  <div 
                    onClick={() => handleGuestClick(currentGuest)}
                    className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800 cursor-pointer hover:border-violet-500/50 transition group relative overflow-hidden"
                  >
                      <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition text-violet-500">
                          <ChevronRight className="w-5 h-5" />
                      </div>
                      <h4 className="text-xs text-zinc-500 uppercase font-bold mb-4">Current Guest</h4>
                      <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-violet-600 flex items-center justify-center font-bold text-white text-lg shadow-lg shadow-violet-900/20 group-hover:scale-110 transition">
                              {currentGuest.fullName[0]}
                          </div>
                          <div>
                              <div className="text-lg font-medium text-zinc-200 group-hover:text-violet-400 transition">{currentGuest.fullName}</div>
                              <div className="text-xs text-zinc-500 flex items-center gap-2">
                                  {currentGuest.loyaltyTier && <span className="text-amber-500 font-bold">{currentGuest.loyaltyTier}</span>}
                                  <span>•</span>
                                  <span className="font-mono">ID: {currentGuest.principal.split('_')[1]}</span>
                              </div>
                          </div>
                      </div>
                  </div>
              ) : (
                  <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800 flex items-center justify-center h-32 text-zinc-500 italic">
                      Room is currently vacant.
                  </div>
              )}
          </div>

          <div className="space-y-6">
              <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800">
                  <h4 className="text-xs text-zinc-500 uppercase font-bold mb-4">Quick Actions</h4>
                  <div className="grid grid-cols-1 gap-3">
                      <button className="flex items-center justify-between p-3 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-xl transition text-sm text-zinc-300 group">
                          <span className="flex items-center gap-2"><Activity className="w-4 h-4 text-violet-500" /> Request Cleaning</span>
                          <span className="text-xs bg-zinc-900 px-2 py-0.5 rounded group-hover:bg-zinc-800">Auto-Assign</span>
                      </button>
                      <button className="flex items-center justify-between p-3 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-xl transition text-sm text-zinc-300 group">
                          <span className="flex items-center gap-2"><Wrench className="w-4 h-4 text-amber-500" /> Report Issue</span>
                          <span className="text-xs bg-zinc-900 px-2 py-0.5 rounded group-hover:bg-zinc-800">Eng</span>
                      </button>
                      <button className="flex items-center justify-between p-3 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-xl transition text-sm text-zinc-300 group">
                          <span className="flex items-center gap-2"><Lock className="w-4 h-4 text-teal-500" /> Digital Key Reset</span>
                          <span className="text-xs bg-zinc-900 px-2 py-0.5 rounded group-hover:bg-zinc-800">IoT</span>
                      </button>
                  </div>
              </div>
          </div>
      </div>
  );

  const renderHistory = () => (
      <div className="bg-zinc-900/50 rounded-2xl border border-zinc-800 overflow-hidden animate-fadeIn">
          <table className="w-full text-left text-sm text-zinc-400">
              <thead className="bg-zinc-950 text-zinc-500 uppercase text-[10px] font-bold">
                  <tr>
                      <th className="px-6 py-4">Guest</th>
                      <th className="px-6 py-4">Stay Dates</th>
                      <th className="px-6 py-4">Rate</th>
                      <th className="px-6 py-4">Status</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                  {history.map(res => {
                      const g = GUESTS.find(u => u.principal === res.guestId);
                      return (
                          <tr key={res.id} className="hover:bg-zinc-900/50 transition">
                              <td className="px-6 py-4">
                                {g ? (
                                    <button 
                                        onClick={() => handleGuestClick(g)}
                                        className="text-zinc-200 font-medium hover:text-violet-400 hover:underline flex flex-col items-start"
                                    >
                                        <span>{g.fullName}</span>
                                        <span className="text-[9px] text-zinc-500 font-mono no-underline">ID: {g.principal.split('_')[1]}</span>
                                    </button>
                                ) : <span className="text-zinc-500 italic">Unknown</span>}
                              </td>
                              <td className="px-6 py-4 font-mono text-xs">{new Date(res.checkIn).toLocaleDateString()} - {new Date(res.checkOut).toLocaleDateString()}</td>
                              <td className="px-6 py-4 font-mono">{CURRENT_PROPERTY.currency} {res.rateApplied}</td>
                              <td className="px-6 py-4"><span className="bg-zinc-800 text-zinc-500 px-2 py-1 rounded text-[10px] uppercase font-bold">Completed</span></td>
                          </tr>
                      );
                  })}
                  {history.length === 0 && (
                      <tr><td colSpan={4} className="px-6 py-8 text-center text-zinc-600 italic">No history records found.</td></tr>
                  )}
              </tbody>
          </table>
      </div>
  );

  const renderFinancials = () => {
      const revenueData = [
          { month: 'Jan', rev: 3200 }, { month: 'Feb', rev: 4100 }, { month: 'Mar', rev: 3800 },
          { month: 'Apr', rev: 4500 }, { month: 'May', rev: 4200 }, { month: 'Jun', rev: 5100 }
      ];

      return (
          <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-3 gap-4">
                  <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                      <div className="text-zinc-500 text-xs uppercase font-bold mb-1">YTD Revenue</div>
                      <div className="text-2xl font-light text-zinc-100">{CURRENT_PROPERTY.currency} 24,900</div>
                  </div>
                  <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                      <div className="text-zinc-500 text-xs uppercase font-bold mb-1">Avg Rate</div>
                      <div className="text-2xl font-light text-zinc-100">{CURRENT_PROPERTY.currency} {room.typeId === 'rt_std' ? '120' : '450'}</div>
                  </div>
                  <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                      <div className="text-zinc-500 text-xs uppercase font-bold mb-1">Occupancy</div>
                      <div className="text-2xl font-light text-emerald-400">88%</div>
                  </div>
              </div>

              <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800 h-64">
                  <h4 className="text-xs text-zinc-500 uppercase font-bold mb-4">Revenue Trend</h4>
                  <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={revenueData}>
                          <defs>
                              <linearGradient id="colorRevRoom" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                              </linearGradient>
                          </defs>
                          <Tooltip contentStyle={{backgroundColor: '#18181b', borderColor: '#3f3f46'}} itemStyle={{color: '#fff'}} />
                          <Area type="monotone" dataKey="rev" stroke="#10b981" fillOpacity={1} fill="url(#colorRevRoom)" />
                      </AreaChart>
                  </ResponsiveContainer>
              </div>
          </div>
      );
  };

  const renderMaintenance = () => (
      <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 gap-4">
              {maintenance.map(log => (
                  <div key={log.id} className="flex items-center justify-between bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                      <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-full ${log.status === 'Closed' ? 'bg-zinc-800 text-zinc-500' : 'bg-amber-500/10 text-amber-500'}`}>
                              <Wrench className="w-5 h-5" />
                          </div>
                          <div>
                              <div className="text-sm font-bold text-zinc-200">{log.issue}</div>
                              <div className="text-xs text-zinc-500">{new Date(log.date).toLocaleDateString()}</div>
                          </div>
                      </div>
                      <div className="text-right">
                          <div className={`text-xs font-bold uppercase px-2 py-1 rounded mb-1 ${log.status === 'Closed' ? 'bg-zinc-800 text-zinc-500' : 'bg-amber-500/10 text-amber-500'}`}>
                              {log.status}
                          </div>
                          {log.cost > 0 && <div className="text-xs text-zinc-400 font-mono">Cost: {log.cost}</div>}
                      </div>
                  </div>
              ))}
              {maintenance.length === 0 && <div className="text-zinc-600 text-sm text-center p-8">No maintenance logs recorded.</div>}
          </div>
          
          <h4 className="text-xs text-zinc-500 uppercase font-bold mt-6 mb-2">Room Assets</h4>
          <div className="grid grid-cols-2 gap-4">
              {assets.map(asset => (
                  <div key={asset.id} className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 flex justify-between items-center">
                      <span className="text-sm text-zinc-300">{asset.name}</span>
                      <span className="text-[10px] text-teal-500 bg-teal-500/10 px-2 py-0.5 rounded">{asset.status}</span>
                  </div>
              ))}
          </div>
      </div>
  );

  return (
    <>
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn" onClick={onClose}>
      <div 
        className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-3xl shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/5 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Header */}
        <div className="relative z-10 px-8 pt-8 pb-4 flex justify-between items-start border-b border-zinc-800">
            <div>
                <h2 className="text-3xl font-light text-zinc-100 flex items-center gap-3">
                    Room {room.number}
                    <span className="text-sm bg-zinc-900 border border-zinc-700 px-2 py-1 rounded text-zinc-400 font-mono tracking-wide">
                        {room.typeId.toUpperCase().replace('RT_', '')}
                    </span>
                </h2>
                <div className="flex gap-4 mt-2 text-xs text-zinc-500">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Floor {room.number[0]}</span>
                    <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Sensor Online</span>
                    <span className="flex items-center gap-1 font-mono text-zinc-600"><Hash className="w-3 h-3" /> {room.id}</span>
                </div>
            </div>
            <button onClick={onClose} className="p-2 bg-zinc-900/50 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition border border-zinc-800">
                <X className="w-5 h-5" />
            </button>
        </div>

        {/* Tabs */}
        <div className="flex px-8 border-b border-zinc-800 bg-zinc-900/30">
            {['Overview', 'History', 'Maintenance', 'Financials'].map(tab => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`px-4 py-4 text-sm font-medium transition relative ${
                        activeTab === tab ? 'text-violet-400' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                    {tab}
                    {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-violet-500"></div>}
                </button>
            ))}
        </div>

        {/* Content */}
        <div className="relative z-10 p-8 overflow-y-auto flex-1 bg-zinc-950">
            {activeTab === 'Overview' && renderOverview()}
            {activeTab === 'History' && renderHistory()}
            {activeTab === 'Maintenance' && renderMaintenance()}
            {activeTab === 'Financials' && renderFinancials()}
        </div>
      </div>
    </div>

    {/* Drill Down to Guest */}
    {drillGuest && (
        <div className="z-[70] relative">
            <GuestProfileModal 
                guest={drillGuest} 
                onClose={() => setDrillGuest(null)} 
            />
        </div>
    )}
    </>
  );
};

export default RoomProfileModal;
