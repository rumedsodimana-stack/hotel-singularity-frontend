
import React, { useState, useEffect, useRef } from 'react';
import { ROOMS, RESERVATIONS, ROOM_TYPES, GUESTS, FOLIOS, CURRENT_PROPERTY, YIELD_RULES } from '../../services/mockData';
import { RoomStatus, ReservationStatus, User, Reservation, Folio, FolioCharge, LoyaltyTier, Room, YieldRule } from '../../types';
import { 
  Grid, List, LogIn, LogOut, MoreVertical, X, User as UserIcon, Gift, 
  Thermometer, Lock, Fan, Sun, Activity, ShieldCheck, Wrench, BarChart3, 
  BedDouble, Hash, FileBarChart, Search, Calendar, Download, Printer, Filter,
  Users, Briefcase, ArrowRight, ChevronRight, Receipt, TrendingUp, Zap, Map, BookUser
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import GuestProfileModal from '../shared/GuestProfileModal';
import RoomProfileModal from '../shared/RoomProfileModal';
import ReservationProfileModal from '../shared/ReservationProfileModal';
import { botEngine } from '../../services/systemBridge';
import OracleWidget from '../shared/OracleWidget';

const FrontDesk: React.FC = () => {
  const [view, setView] = useState<'grid' | 'floorplan' | 'list' | 'guests' | 'reports'>('grid');
  
  // Modal States
  const [selectedGuest, setSelectedGuest] = useState<User | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  
  // Revenue Management State
  const [showYield, setShowYield] = useState(false);
  const [yieldRules, setYieldRules] = useState<YieldRule[]>(YIELD_RULES);

  // Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Report State
  const [reportConfig, setReportConfig] = useState({ type: 'Arrivals', range: 'Today', format: 'PDF' });
  const [generatedReport, setGeneratedReport] = useState<any[] | null>(null);

  // Check-In Wizard State
  const [checkInWizard, setCheckInWizard] = useState<{ isOpen: boolean; step: number; reservation: Reservation | null }>({
      isOpen: false,
      step: 1,
      reservation: null
  });

  // --- SEARCH LOGIC ---
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    if (val.length < 1) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
    }
    
    const matches: any[] = [];
    const term = val.toLowerCase();
    
    // Search Rooms
    ROOMS.forEach(r => {
        if (r.number.includes(term)) matches.push({ type: 'Room', label: `Room ${r.number}`, sub: r.status, id: r.id, data: r });
    });

    // Search Guests
    GUESTS.forEach(g => {
        if (g.fullName.toLowerCase().includes(term)) matches.push({ type: 'Guest', label: g.fullName, sub: g.role, id: g.principal, data: g });
    });

    // Search Reservations
    RESERVATIONS.forEach(r => {
        if (r.id.toLowerCase().includes(term)) matches.push({ type: 'Reservation', label: `Res #${r.id.split('_')[1]}`, sub: `Room ${ROOMS.find(rom=>rom.id===r.roomId)?.number || '?'}`, id: r.id, data: r });
    });

    setSuggestions(matches.slice(0, 6)); // Limit to 6
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (item: any) => {
      setSearchTerm('');
      setShowSuggestions(false);
      
      if (item.type === 'Room') {
          handleRoomClick(item.data);
      } else if (item.type === 'Guest') {
          handleGuestClick(item.data.principal);
      } else if (item.type === 'Reservation') {
          handleReservationClick(item.data);
      }
  };

  const handleGenerateReport = () => {
      // Simulate report generation based on config
      const data = RESERVATIONS.filter(r => {
          if (reportConfig.type === 'Arrivals') return r.status === ReservationStatus.CONFIRMED;
          if (reportConfig.type === 'Departures') return r.status === ReservationStatus.CHECKED_IN;
          return true; // Occupancy
      }).map(r => ({
          col1: r.id.split('_')[1],
          col2: GUESTS.find(g => g.principal === r.guestId)?.fullName || 'Unknown',
          col3: ROOMS.find(rm => rm.id === r.roomId)?.number || 'Unassigned',
          col4: new Date(r.checkIn).toLocaleDateString(),
          col5: r.status
      }));
      setGeneratedReport(data);
      botEngine.logActivity('PMS', 'Report_Gen', `Generated ${reportConfig.type}`, 'FrontDesk_Mgr');
  };

  // --- STATS CALCULATION ---
  const today = '2026-01-21'; 
  const arrivalsCount = RESERVATIONS.filter(r => r.status === ReservationStatus.CONFIRMED).length;
  const departuresCount = RESERVATIONS.filter(r => r.status === ReservationStatus.CHECKED_IN && r.checkOut <= today).length;
  const inHouseCount = RESERVATIONS.filter(r => r.status === ReservationStatus.CHECKED_IN).length;
  const occupancy = Math.round((inHouseCount / ROOMS.length) * 100);

  // --- HANDLERS ---
  const handleGuestClick = (guestId: string) => {
    const guest = GUESTS.find(g => g.principal === guestId);
    if (guest) {
      setSelectedGuest(guest);
      botEngine.logActivity('PMS', 'Guest_Profile_View', `Guest: ${guest.fullName}`, 'FrontDesk_Agent');
    }
  };

  const handleRoomClick = (room: Room) => {
      setSelectedRoom(room);
      botEngine.logActivity('PMS', 'Room_View', `Room: ${room.number}`, 'FrontDesk_Agent');
  };

  const handleReservationClick = (res: Reservation) => {
      setSelectedReservation(res);
      botEngine.logActivity('PMS', 'Res_View', `Res ID: ${res.id}`, 'FrontDesk_Agent');
  };

  const openCheckInWizard = (e: React.MouseEvent, res: Reservation) => {
      e.stopPropagation();
      setCheckInWizard({ isOpen: true, step: 1, reservation: res });
  };

  const closeCheckInWizard = () => {
      setCheckInWizard({ isOpen: false, step: 1, reservation: null });
  };

  const getStatusColor = (status: RoomStatus | ReservationStatus | string) => {
    if (Object.values(RoomStatus).includes(status as RoomStatus)) {
        switch (status) {
        case RoomStatus.CLEAN_READY: return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500';
        case RoomStatus.OCCUPIED: return 'bg-violet-500/10 border-violet-500/30 text-violet-500';
        case RoomStatus.DIRTY_DEPARTURE: return 'bg-rose-500/10 border-rose-500/30 text-rose-500';
        case RoomStatus.DIRTY_STAYOVER: return 'bg-amber-500/10 border-amber-500/30 text-amber-500';
        case RoomStatus.MAINTENANCE: return 'bg-zinc-800 border-zinc-700 text-zinc-500';
        case RoomStatus.MINIBAR_PENDING: return 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400';
        default: return 'bg-zinc-900 border-zinc-800 text-zinc-500';
        }
    } else {
         switch (status) {
           case ReservationStatus.CHECKED_IN: return 'bg-violet-500/10 text-violet-400';
           case ReservationStatus.CONFIRMED: return 'bg-teal-500/10 text-teal-400';
           case ReservationStatus.CHECKED_OUT: return 'bg-zinc-800 text-zinc-500';
           case ReservationStatus.CANCELLED: return 'bg-rose-500/10 text-rose-500';
           default: return 'bg-zinc-800 text-zinc-500';
         }
    }
  };

  const filteredReservations = RESERVATIONS.filter(r => {
      const guest = GUESTS.find(g => g.principal === r.guestId);
      const search = searchTerm.toLowerCase();
      const room = ROOMS.find(rom => rom.id === r.roomId);
      
      return (
          guest?.fullName.toLowerCase().includes(search) ||
          r.id.toLowerCase().includes(search) ||
          (room && room.number.includes(search))
      );
  });

  const filteredRooms = ROOMS.filter(r => {
      const search = searchTerm.toLowerCase();
      const activeRes = RESERVATIONS.find(res => res.roomId === r.id && res.status === ReservationStatus.CHECKED_IN);
      const guest = activeRes ? GUESTS.find(g => g.principal === activeRes.guestId) : null;
      
      return (
          r.number.includes(search) ||
          (guest && guest.fullName.toLowerCase().includes(search))
      );
  });

  const renderFloorPlan = () => {
      const floors: {[key: string]: Room[]} = {};
      filteredRooms.forEach(r => {
          const floor = r.number.charAt(0);
          if (!floors[floor]) floors[floor] = [];
          floors[floor].push(r);
      });

      return (
          <div className="p-6 space-y-8 animate-fadeIn">
              {Object.keys(floors).sort().map(floor => (
                  <div key={floor} className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 relative">
                      <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                          <Map className="w-4 h-4" /> Floor {floor}
                      </h3>
                      <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-4">
                          {floors[floor].map(room => (
                              <div 
                                  key={room.id} 
                                  onClick={() => handleRoomClick(room)}
                                  className={`aspect-square rounded-xl border flex flex-col items-center justify-center cursor-pointer transition hover:scale-105 group relative ${getStatusColor(room.status)} bg-opacity-10`}
                              >
                                  <span className="text-lg font-bold opacity-80">{room.number}</span>
                                  <span className="text-[9px] uppercase font-bold mt-1 opacity-60">
                                      {room.status.split('/')[0]}
                                  </span>
                                  {/* Deep link to guest if occupied */}
                                  {room.currentGuestId && (
                                      <div 
                                        className="absolute -bottom-2 -right-2 w-6 h-6 bg-zinc-900 border border-zinc-700 rounded-full flex items-center justify-center shadow-lg hover:bg-violet-600 hover:border-violet-500 transition z-10"
                                        onClick={(e) => { e.stopPropagation(); handleGuestClick(room.currentGuestId!); }}
                                        title="View Guest Profile"
                                      >
                                          <UserIcon className="w-3 h-3 text-zinc-400 group-hover:text-white" />
                                      </div>
                                  )}
                              </div>
                          ))}
                      </div>
                  </div>
              ))}
          </div>
      );
  };

  const renderGuestDirectory = () => (
      <div className="p-6 animate-fadeIn h-full flex flex-col">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden flex-1 flex flex-col">
              <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/50">
                  <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                      <BookUser className="w-4 h-4 text-violet-500" /> Guest Directory
                  </h3>
                  <div className="text-xs text-zinc-500">{GUESTS.length} Records</div>
              </div>
              <div className="overflow-y-auto flex-1">
                  <table className="w-full text-left text-sm text-zinc-400">
                      <thead className="bg-zinc-950 text-zinc-500 uppercase text-[10px] font-bold tracking-wider sticky top-0 z-10">
                          <tr>
                              <th className="px-6 py-3">System Code</th>
                              <th className="px-6 py-3">Guest Name</th>
                              <th className="px-6 py-3">Tier</th>
                              <th className="px-6 py-3">Preferences</th>
                              <th className="px-6 py-3">Sentiment</th>
                              <th className="px-6 py-3 text-right">Actions</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800">
                          {GUESTS.filter(g => g.fullName.toLowerCase().includes(searchTerm.toLowerCase())).map(guest => (
                              <tr key={guest.principal} className="hover:bg-zinc-800/30 transition group">
                                  <td className="px-6 py-3 font-mono text-xs text-zinc-600 group-hover:text-zinc-400">
                                      {guest.principal.slice(0, 12)}...
                                  </td>
                                  <td className="px-6 py-3">
                                      <button 
                                          onClick={() => handleGuestClick(guest.principal)}
                                          className="font-medium text-zinc-200 hover:text-violet-400 hover:underline transition flex items-center gap-2"
                                      >
                                          {guest.fullName}
                                      </button>
                                  </td>
                                  <td className="px-6 py-3">
                                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                                          guest.loyaltyTier === 'Diamond' ? 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10' :
                                          guest.loyaltyTier === 'Platinum' ? 'text-zinc-300 border-zinc-400/30 bg-zinc-400/10' :
                                          'text-amber-500 border-amber-500/30 bg-amber-500/10'
                                      }`}>{guest.loyaltyTier}</span>
                                  </td>
                                  <td className="px-6 py-3">
                                      <div className="flex gap-1 flex-wrap">
                                          {guest.preferences.halal && <span className="text-[9px] bg-zinc-800 px-1.5 rounded text-zinc-400">Halal</span>}
                                          {guest.preferences.language && <span className="text-[9px] bg-zinc-800 px-1.5 rounded text-zinc-400">{guest.preferences.language}</span>}
                                      </div>
                                  </td>
                                  <td className="px-6 py-3">
                                      <div className="w-16 h-1 bg-zinc-800 rounded-full overflow-hidden">
                                          <div 
                                              className="h-full bg-violet-500" 
                                              style={{width: `${((guest.valenceHistory[0]?.score || 5) / 10) * 100}%`}}
                                          ></div>
                                      </div>
                                  </td>
                                  <td className="px-6 py-3 text-right">
                                      <button 
                                          onClick={() => handleGuestClick(guest.principal)}
                                          className="text-zinc-500 hover:text-white transition"
                                      >
                                          <MoreVertical className="w-4 h-4" />
                                      </button>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </div>
      </div>
  );

  // ... (Keep renderYieldManagement, renderReports as is)
  const renderYieldManagement = () => (
      <div className="absolute top-16 left-0 right-0 z-30 bg-zinc-950/95 backdrop-blur-xl border-b border-zinc-800 p-6 animate-slideDown shadow-2xl">
          <div className="flex justify-between items-start mb-6">
              <div>
                  <h3 className="text-xl font-light text-zinc-100 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-emerald-500" /> Revenue Intelligence
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1">AI-Driven Dynamic Pricing & Yield Management</p>
              </div>
              <div className="flex gap-4">
                  <OracleWidget context={{ moduleId: 'PMS', fieldId: 'YieldStrategies' }} />
                  <button onClick={() => setShowYield(false)} className="p-1 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white">
                      <X className="w-5 h-5" />
                  </button>
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                  <h4 className="text-xs font-bold text-zinc-500 uppercase">Active Strategies</h4>
                  <div className="space-y-2">
                      {yieldRules.map(rule => (
                          <div key={rule.id} className="flex items-center justify-between bg-zinc-900 border border-zinc-800 p-3 rounded-xl">
                              <div className="flex items-center gap-3">
                                  <div className={`w-2 h-2 rounded-full ${rule.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'}`}></div>
                                  <div>
                                      <div className="text-sm font-bold text-zinc-200">{rule.name}</div>
                                      <div className="text-[10px] text-zinc-500 font-mono">{rule.condition} ➜ {rule.action}</div>
                                  </div>
                              </div>
                              <div className="flex items-center gap-3">
                                  <div className="text-right">
                                      <div className="text-[10px] text-zinc-500 uppercase font-bold">Confidence</div>
                                      <div className="text-sm font-mono text-violet-400">{rule.aiConfidence}%</div>
                                  </div>
                                  <button onClick={() => setYieldRules(yieldRules.map(r => r.id === rule.id ? {...r, isActive: !r.isActive} : r))} className={`w-8 h-5 rounded-full relative transition ${rule.isActive ? 'bg-emerald-600' : 'bg-zinc-700'}`}>
                                      <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${rule.isActive ? 'left-4' : 'left-1'}`}></div>
                                  </button>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>

              <div>
                  <h4 className="text-xs font-bold text-zinc-500 uppercase mb-4">Demand Forecast</h4>
                  <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 h-40 flex items-end gap-2 relative overflow-hidden">
                      {/* Fake histogram */}
                      {[40, 55, 78, 92, 85, 60, 45].map((val, i) => (
                          <div key={i} className="flex-1 bg-violet-600/20 hover:bg-violet-600/40 transition rounded-t-sm relative group">
                              <div className="absolute bottom-0 w-full bg-violet-600 rounded-t-sm" style={{height: `${val}%`}}></div>
                              <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-white bg-zinc-800 px-1 rounded opacity-0 group-hover:opacity-100 transition">{val}%</div>
                          </div>
                      ))}
                      <div className="absolute bottom-2 left-2 text-[10px] text-zinc-500">7-Day Occupancy Trend</div>
                  </div>
                  <div className="flex gap-2 mt-4">
                      <button className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold rounded-lg transition">Override Rates</button>
                      <button className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition shadow-lg shadow-emerald-900/20">Apply AI Pricing</button>
                  </div>
              </div>
          </div>
      </div>
  );

  const renderReports = () => (
      <div className="h-full flex flex-col animate-fadeIn p-6">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 mb-6">
              <h3 className="text-lg font-light text-zinc-100 flex items-center gap-2 mb-6">
                  <FileBarChart className="w-5 h-5 text-violet-500" /> Operations Reporting
              </h3>
              <div className="flex flex-wrap gap-4 items-end">
                  {/* ... Inputs ... */}
                  <button 
                      onClick={handleGenerateReport}
                      className="px-6 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-sm font-bold transition shadow-lg shadow-violet-900/20"
                  >
                      Generate
                  </button>
              </div>
          </div>
          {generatedReport && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex-1 flex flex-col animate-slideUp">
                  <div className="overflow-auto flex-1">
                      <table className="w-full text-left text-sm text-zinc-400">
                          <tbody className="divide-y divide-zinc-800">
                              {generatedReport.map((row, i) => (
                                  <tr key={i} className="hover:bg-zinc-800/50">
                                      <td className="px-6 py-3 font-mono">{row.col1}</td>
                                      <td className="px-6 py-3 text-zinc-200">{row.col2}</td>
                                      <td className="px-6 py-3">{row.col3}</td>
                                      <td className="px-6 py-3">{row.col4}</td>
                                      <td className="px-6 py-3"><span className="bg-zinc-800 px-2 py-1 rounded text-[10px] uppercase font-bold">{row.col5}</span></td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              </div>
          )}
      </div>
  );

  return (
    <div className="h-full flex flex-col animate-fadeIn bg-zinc-950 relative">
      {/* Yield Management Overlay */}
      {showYield && renderYieldManagement()}

      {/* Standardized Header */}
      <div className="h-16 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur flex items-center justify-between px-6 z-10">
          <div>
            <h2 className="text-xl font-light text-zinc-100 flex items-center gap-2">
                Front Desk <span className="text-zinc-600 text-sm font-normal">| Operations</span>
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Unified Sub-menu Tabs */}
             <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                  <button onClick={() => setView('grid')} className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-medium transition ${view === 'grid' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>
                    <Grid className="w-3.5 h-3.5" /> Grid
                  </button>
                  <button onClick={() => setView('floorplan')} className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-medium transition ${view === 'floorplan' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>
                    <Map className="w-3.5 h-3.5" /> Floor Plan
                  </button>
                  <button onClick={() => setView('list')} className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-medium transition ${view === 'list' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>
                    <List className="w-3.5 h-3.5" /> List
                  </button>
                  <button onClick={() => setView('guests')} className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-medium transition ${view === 'guests' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>
                    <BookUser className="w-3.5 h-3.5" /> Guests
                  </button>
                  <button onClick={() => setView('reports')} className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-medium transition ${view === 'reports' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>
                    <FileBarChart className="w-3.5 h-3.5" /> Reports
                  </button>
             </div>

             {/* Standard Search */}
             <div className="relative" ref={searchRef}>
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                <input 
                  type="text" 
                  placeholder="Search rooms, guests..." 
                  className="w-64 bg-zinc-900 border border-zinc-800 rounded-lg py-2 pl-10 pr-4 text-sm text-zinc-300 focus:border-violet-500/50 outline-none transition-all focus:w-72 shadow-inner"
                  value={searchTerm}
                  onChange={e => handleSearchChange(e.target.value)}
                  onFocus={() => { if(searchTerm) setShowSuggestions(true); }}
                />
                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute top-full right-0 mt-2 w-72 bg-zinc-900/95 backdrop-blur-xl border border-zinc-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-slideUp">
                        <div className="px-3 py-2 text-[10px] uppercase font-bold text-zinc-500 bg-zinc-950/50">Suggestions</div>
                        <ul>
                            {suggestions.map((item, idx) => (
                                <li 
                                  key={`${item.type}-${item.id}-${idx}`}
                                  onClick={() => handleSuggestionClick(item)}
                                  className="px-4 py-3 hover:bg-violet-600 hover:text-white cursor-pointer transition flex items-center gap-3 group border-b border-zinc-800/50 last:border-0"
                                >
                                    <div className={`p-2 rounded-lg bg-zinc-800 group-hover:bg-white/20 transition`}>
                                        {item.type === 'Room' && <BedDouble className="w-4 h-4 text-teal-500 group-hover:text-white" />}
                                        {item.type === 'Guest' && <UserIcon className="w-4 h-4 text-violet-500 group-hover:text-white" />}
                                        {item.type === 'Reservation' && <Hash className="w-4 h-4 text-amber-500 group-hover:text-white" />}
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-zinc-200 group-hover:text-white">{item.label}</div>
                                        <div className="text-[10px] text-zinc-500 group-hover:text-white/70">{item.sub}</div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
             </div>
             
             {/* Yield Trigger */}
             <button 
                onClick={() => setShowYield(!showYield)}
                className={`p-2 rounded-lg border transition ${showYield ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'}`}
                title="Revenue Management"
             >
                 <TrendingUp className="w-4 h-4" />
             </button>
          </div>
      </div>

      {/* Quick Stats Bar */}
      {view !== 'reports' && (
        <div className="px-6 py-4 flex gap-6 overflow-x-auto bg-zinc-950 border-b border-zinc-800">
            {/* ... Stats Cards ... */}
            <div className="flex items-center gap-3 px-4 py-2 bg-teal-500/5 border border-teal-500/10 rounded-xl">
                <div className="p-2 bg-teal-500/10 rounded-lg text-teal-500"><LogIn className="w-4 h-4" /></div>
                <div>
                    <div className="text-[10px] text-zinc-500 uppercase font-bold">Arrivals</div>
                    <div className="text-lg font-mono text-zinc-200 leading-none">{arrivalsCount}</div>
                </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-rose-500/5 border border-rose-500/10 rounded-xl">
                <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500"><LogOut className="w-4 h-4" /></div>
                <div>
                    <div className="text-[10px] text-zinc-500 uppercase font-bold">Departures</div>
                    <div className="text-lg font-mono text-zinc-200 leading-none">{departuresCount}</div>
                </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-violet-500/5 border border-violet-500/10 rounded-xl">
                <div className="p-2 bg-violet-500/10 rounded-lg text-violet-500"><Users className="w-4 h-4" /></div>
                <div>
                    <div className="text-[10px] text-zinc-500 uppercase font-bold">In-House</div>
                    <div className="text-lg font-mono text-zinc-200 leading-none">{inHouseCount}</div>
                </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-amber-500/5 border border-amber-500/10 rounded-xl">
                <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500"><Briefcase className="w-4 h-4" /></div>
                <div>
                    <div className="text-[10px] text-zinc-500 uppercase font-bold">Occupancy</div>
                    <div className="text-lg font-mono text-zinc-200 leading-none">{occupancy}%</div>
                </div>
            </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {view === 'reports' ? renderReports() : view === 'floorplan' ? renderFloorPlan() : view === 'guests' ? renderGuestDirectory() : (
            <div className="p-6">
                {view === 'grid' ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    {filteredRooms.map((room) => {
                    // Find active or incoming reservation for this room
                    const res = RESERVATIONS.find(r => r.roomId === room.id && (r.status === ReservationStatus.CHECKED_IN || r.status === ReservationStatus.CONFIRMED));
                    const type = ROOM_TYPES.find(t => t.id === room.typeId);
                    const guest = res ? GUESTS.find(g => g.principal === res.guestId) : null;
                    const isArrival = res?.status === ReservationStatus.CONFIRMED;
                    
                    // Amenities Logic
                    const isVip = guest?.loyaltyTier === LoyaltyTier.PLATINUM || guest?.loyaltyTier === LoyaltyTier.DIAMOND || guest?.loyaltyTier === LoyaltyTier.GOLD;
                    const amenitiesPlaced = isArrival && isVip && room.status === RoomStatus.CLEAN_READY;

                    return (
                        <div 
                            key={room.id} 
                            onClick={() => handleRoomClick(room)}
                            className={`relative p-4 rounded-xl border flex flex-col justify-between h-40 hover:border-opacity-100 transition duration-300 group overflow-hidden bg-zinc-900/30 cursor-pointer ${getStatusColor(room.status)}`}
                        >
                        {isArrival && <div className="absolute top-0 right-0 bg-teal-500 text-black text-[9px] font-bold px-2 py-1 rounded-bl-lg z-10">ARRIVAL</div>}
                        
                        {amenitiesPlaced && (
                            <div className="absolute top-0 right-0 mt-6 mr-0 bg-cyan-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-l-md z-10 flex items-center gap-1 shadow-md animate-fadeIn">
                                <Gift className="w-2.5 h-2.5" /> AMENITIES
                            </div>
                        )}
                        
                        <div className="flex justify-between items-start z-10 relative">
                            <span className="text-2xl font-light text-zinc-100">{room.number}</span>
                            <div className="flex flex-col items-end">
                            <span className="text-[9px] uppercase font-bold tracking-wider opacity-70">{room.status.split('/')[0]}</span>
                            {/* IoT Mini Indicators */}
                            <div className="flex gap-1 mt-1">
                                <Thermometer className={`w-3 h-3 ${room.iotStatus.temp > 24 ? 'text-rose-500' : 'text-zinc-600'}`} />
                                <Lock className={`w-3 h-3 ${room.iotStatus.doorLocked ? 'text-emerald-500' : 'text-rose-500'}`} />
                            </div>
                            </div>
                        </div>
                        
                        <div className="z-10 relative">
                            <div className="text-xs opacity-50 truncate mb-2">{type?.name}</div>
                            {guest ? (
                            <div 
                                onClick={(e) => { e.stopPropagation(); handleGuestClick(guest.principal); }}
                                className="cursor-pointer bg-zinc-950/50 hover:bg-zinc-950 p-2 rounded-lg border border-white/5 transition flex items-center gap-2 group/guest"
                            >
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${isArrival ? 'bg-teal-500 text-black' : 'bg-violet-500 text-white'}`}>
                                    {guest.fullName[0]}
                                </div>
                                <div className="overflow-hidden">
                                    <div className="text-[10px] font-bold truncate group-hover/guest:text-violet-400">{guest.fullName}</div>
                                    <div className="text-[9px] opacity-60 truncate">{isArrival ? 'Check-In Pending' : 'In-House'}</div>
                                </div>
                            </div>
                            ) : (
                            <div className="h-10 flex items-center justify-center border border-dashed border-zinc-700 rounded-lg text-[10px] text-zinc-600">
                                Vacant
                            </div>
                            )}
                        </div>
                        </div>
                    );
                    })}
                </div>
                ) : (
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-sm text-zinc-400">
                    <thead className="bg-zinc-950 text-zinc-500 uppercase text-[10px] font-bold tracking-wider">
                        <tr>
                        <th className="px-6 py-4">Res ID</th>
                        <th className="px-6 py-4">Guest</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Room Type</th>
                        <th className="px-6 py-4">Allocated</th>
                        <th className="px-6 py-4">Dates</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                        {filteredReservations.map((res) => {
                        const type = ROOM_TYPES.find(t => t.id === res.roomTypeId);
                        const guest = GUESTS.find(g => g.principal === res.guestId);
                        const room = ROOMS.find(r => r.id === res.roomId);
                        
                        // Logic for List View Amenities Icon
                        const isArrival = res.status === ReservationStatus.CONFIRMED;
                        const isVip = guest?.loyaltyTier === LoyaltyTier.PLATINUM || guest?.loyaltyTier === LoyaltyTier.DIAMOND || guest?.loyaltyTier === LoyaltyTier.GOLD;
                        const amenitiesPlaced = isArrival && isVip && room?.status === RoomStatus.CLEAN_READY;

                        return (
                            <tr key={res.id} className="hover:bg-zinc-900 transition cursor-pointer">
                                <td 
                                    className="px-6 py-4 font-mono text-xs text-zinc-500 hover:text-violet-400 cursor-pointer"
                                    onClick={() => handleReservationClick(res)}
                                >
                                    #{res.id.split('_')[1]}
                                </td>
                            <td className="px-6 py-4">
                                {guest ? (
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleGuestClick(guest.principal); }}
                                        className="font-medium text-zinc-200 hover:text-violet-400 hover:underline transition flex items-center gap-2"
                                    >
                                    {guest.fullName}
                                    {guest.loyaltyTier === 'Platinum' && <span className="text-[9px] bg-violet-500/20 text-violet-400 px-1.5 rounded border border-violet-500/30">PLAT</span>}
                                    </button>
                                ) : (
                                    <span className="text-zinc-500 italic">Unknown Guest</span>
                                )}
                            </td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold ${getStatusColor(res.status)}`}>
                                {res.status}
                                </span>
                            </td>
                            <td className="px-6 py-4">{type?.name}</td>
                            <td className="px-6 py-4 font-mono text-zinc-300">
                                {room ? (
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleRoomClick(room); }}
                                        className="hover:text-white hover:underline transition flex items-center gap-2"
                                    >
                                        {room.number}
                                        {amenitiesPlaced && <span className="text-cyan-500" title="Amenities Placed"><Gift className="w-3 h-3"/></span>}
                                    </button>
                                ) : '-'}
                            </td>
                            <td className="px-6 py-4 text-xs font-mono">{new Date(res.checkIn).toLocaleDateString()} → {new Date(res.checkOut).toLocaleDateString()}</td>
                            <td className="px-6 py-4 text-right flex justify-end gap-2">
                                {res.status === ReservationStatus.CONFIRMED && (
                                <button 
                                    onClick={(e) => openCheckInWizard(e, res)}
                                    className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded text-xs font-bold transition shadow-lg"
                                >
                                    Check In
                                </button>
                                )}
                                <button className="p-1.5 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white">
                                    <MoreVertical className="w-4 h-4" />
                                </button>
                            </td>
                            </tr>
                        );
                        })}
                    </tbody>
                    </table>
                </div>
                )}
            </div>
        )}
      </div>

      {/* MODALS */}
      {selectedGuest && (
        <div className="z-50 relative"><GuestProfileModal guest={selectedGuest} onClose={() => setSelectedGuest(null)} /></div>
      )}

      {selectedRoom && (
          <div className="z-50 relative"><RoomProfileModal room={selectedRoom} onClose={() => setSelectedRoom(null)} /></div>
      )}

      {/* New Comprehensive Reservation Modal */}
      {selectedReservation && !checkInWizard.isOpen && (
          <div className="z-50 relative">
              <ReservationProfileModal 
                  reservation={selectedReservation} 
                  onClose={() => setSelectedReservation(null)} 
              />
          </div>
      )}
    </div>
  );
};

export default FrontDesk;
