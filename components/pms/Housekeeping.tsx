
import React, { useState, useEffect, useRef } from 'react';
import { ROOMS, GUESTS, RESERVATIONS, HK_INVENTORY, CLEANING_HISTORY } from '../../services/mockData';
import { RoomStatus, ReservationStatus, Room, LoyaltyTier } from '../../types';
import { 
  AlertCircle, Map, List, Package, Box, Search, FileBarChart, Printer, Download, BedDouble, Gift
} from 'lucide-react';
import { botEngine } from '../../services/systemBridge';
import RoomProfileModal from '../shared/RoomProfileModal';
import GuestProfileModal from '../shared/GuestProfileModal';
import OracleWidget from '../shared/OracleWidget';

const Housekeeping: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'Tasks' | 'FloorPlan' | 'Inventory' | 'Reports'>('Tasks');
  const [rooms, setRooms] = useState<Room[]>(ROOMS);
  const [selectedRoomDetail, setSelectedRoomDetail] = useState<Room | null>(null);
  const [selectedGuest, setSelectedGuest] = useState<any | null>(null);
  
  // Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Report State
  const [reportConfig, setReportConfig] = useState({ type: 'Efficiency', range: 'Today', format: 'PDF' });
  const [generatedReport, setGeneratedReport] = useState<any[] | null>(null);

  // Derived Stats
  const cleanCount = rooms.filter(r => r.status === RoomStatus.CLEAN_READY).length;
  const progress = Math.round((cleanCount / rooms.length) * 100);
  const lowStockCount = HK_INVENTORY.filter(i => i.stock < (i.par * 0.3)).length;

  const getPriority = (room: Room) => {
      const res = RESERVATIONS.find(r => r.roomId === room.id && (r.status === ReservationStatus.CHECKED_IN || r.status === ReservationStatus.CONFIRMED));
      const guest = res ? GUESTS.find(g => g.principal === res.guestId) : null;
      
      if (room.status === RoomStatus.DIRTY_DEPARTURE) return { level: 'Critical', score: 3 };
      if (guest?.loyaltyTier === LoyaltyTier.PLATINUM || guest?.loyaltyTier === LoyaltyTier.DIAMOND) return { level: 'VIP', score: 2 };
      if (room.status === RoomStatus.DIRTY_STAYOVER) return { level: 'High', score: 1 };
      if (room.status === RoomStatus.MINIBAR_PENDING) return { level: 'Service', score: 1.5 };
      return { level: 'Standard', score: 0 };
  };

  const sortedRooms = [...rooms].sort((a, b) => getPriority(b).score - getPriority(a).score);

  // Search Filtering
  const filteredRooms = sortedRooms.filter(r => {
      const search = searchTerm.toLowerCase();
      const res = RESERVATIONS.find(res => res.roomId === r.id && res.status === ReservationStatus.CHECKED_IN);
      const guest = res ? GUESTS.find(g => g.principal === res.guestId) : null;
      return (
          r.number.includes(search) || 
          (guest && guest.fullName.toLowerCase().includes(search))
      );
  });

  const getStatusColor = (status: RoomStatus | string) => {
      switch (status) {
          case RoomStatus.CLEAN_READY: return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
          case RoomStatus.DIRTY_DEPARTURE: return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
          case RoomStatus.DIRTY_STAYOVER: return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
          case RoomStatus.MINIBAR_PENDING: return 'bg-violet-500/10 text-violet-500 border-violet-500/20';
          case RoomStatus.MAINTENANCE: return 'bg-zinc-800 text-zinc-500 border-zinc-700';
          default: return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      }
  };

  const handleGenerateReport = () => {
      // Mock Report Generation
      const data = CLEANING_HISTORY.map(h => ({
          col1: `Room ${h.roomId}`,
          col2: new Date(h.date).toLocaleDateString(),
          col3: h.type,
          col4: `${h.duration} mins`,
          col5: `Score: ${h.score}/5`
      }));
      setGeneratedReport(data);
      botEngine.logActivity('HK', 'Report_Gen', `Type: ${reportConfig.type}`);
  };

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
    ROOMS.forEach(r => {
        if (r.number.includes(term)) matches.push({ type: 'Room', label: `Room ${r.number}`, sub: r.status, id: r.id, data: r });
    });
    setSuggestions(matches.slice(0, 5));
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (item: any) => {
      setSearchTerm('');
      setShowSuggestions(false);
      if (item.type === 'Room') {
          setSelectedRoomDetail(item.data);
      }
  };

  // --- RENDERERS ---
  const renderTasks = () => (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRooms.map(room => {
              const res = RESERVATIONS.find(r => r.roomId === room.id && (r.status === ReservationStatus.CHECKED_IN || r.status === ReservationStatus.CHECKED_OUT || r.status === ReservationStatus.CONFIRMED));
              const guest = res ? GUESTS.find(g => g.principal === res.guestId) : null;
              const priority = getPriority(room);
              const isArrival = res?.status === ReservationStatus.CONFIRMED;
              const isVip = guest?.loyaltyTier === LoyaltyTier.PLATINUM || guest?.loyaltyTier === LoyaltyTier.DIAMOND || guest?.loyaltyTier === LoyaltyTier.GOLD;
              const amenitiesPlaced = isArrival && isVip && room.status === RoomStatus.CLEAN_READY;

              return (
                  <div 
                    key={room.id} 
                    onClick={() => setSelectedRoomDetail(room)}
                    className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 hover:border-zinc-600 transition group relative overflow-hidden cursor-pointer"
                  >
                      {/* Oracle Trigger on Individual Card Context */}
                      <div className="absolute top-2 left-2 z-20 opacity-0 group-hover:opacity-100 transition">
                          <OracleWidget context={{ moduleId: 'Housekeeping', fieldId: `Room_${room.number}`, dependencies: ['FrontDesk'] }} size="sm" />
                      </div>

                      {/* Tags */}
                      <div className="absolute top-0 right-0 flex flex-col items-end">
                          {priority.level === 'VIP' && <div className="bg-violet-600 text-white text-[9px] font-bold px-2 py-1 rounded-bl-lg mb-[1px] shadow-lg shadow-violet-900/50">VIP GUEST</div>}
                          {priority.level === 'Critical' && <div className="bg-rose-600 text-white text-[9px] font-bold px-2 py-1 rounded-bl-lg mb-[1px] shadow-lg shadow-rose-900/50">RUSH</div>}
                          {amenitiesPlaced && <div className="bg-cyan-600 text-white text-[9px] font-bold px-2 py-1 rounded-bl-lg flex items-center gap-1 shadow-lg shadow-cyan-900/50"><Gift className="w-3 h-3"/> AMENITIES</div>}
                      </div>

                      <div className="flex justify-between items-start mb-4 mt-2">
                          <div>
                              <div className="flex items-center gap-2">
                                  <span className="text-2xl font-light text-zinc-100">{room.number}</span>
                                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase border ${getStatusColor(room.status)}`}>
                                      {room.status.split('/')[0]}
                                  </span>
                              </div>
                              <div className="text-xs text-zinc-500 mt-1">Floor {room.number[0]}</div>
                          </div>
                      </div>

                      {guest ? (
                          <div 
                            className="mb-4 bg-zinc-950 rounded-lg p-3 border border-zinc-800/50 cursor-pointer hover:bg-zinc-900 hover:border-violet-500/50 transition group/guest"
                            onClick={(e) => { e.stopPropagation(); setSelectedGuest(guest); }}
                          >
                              <div className="flex items-center justify-between mb-1">
                                  <span className="text-sm text-zinc-300 font-medium group-hover/guest:text-violet-400">{guest.fullName}</span>
                                  <span className="text-[10px] text-zinc-500">
                                      {res?.status === ReservationStatus.CONFIRMED ? `Arr: ${new Date(res.checkIn).toLocaleDateString()}` : `Dep: ${new Date(res.checkOut).toLocaleDateString()}`}
                                  </span>
                              </div>
                          </div>
                      ) : (
                          <div className="mb-4 h-[54px] flex items-center text-zinc-600 text-xs italic">
                              Vacant Room
                          </div>
                      )}
                  </div>
              );
          })}
      </div>
  );

  const renderFloorPlan = () => {
      const floors: {[key: string]: Room[]} = {};
      filteredRooms.forEach(r => {
          const floor = r.number.charAt(0);
          if (!floors[floor]) floors[floor] = [];
          floors[floor].push(r);
      });

      return (
          <div className="space-y-8">
              {Object.keys(floors).sort().map(floor => (
                  <div key={floor} className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 relative">
                      {/* Oracle Trigger: Floor Config */}
                      <div className="absolute top-4 right-4">
                          <OracleWidget context={{ moduleId: 'Housekeeping', fieldId: `Floor_${floor}_Plan` }} size="sm" />
                      </div>

                      <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                          <Map className="w-4 h-4" /> Level {floor}
                      </h3>
                      <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                          {floors[floor].map(room => (
                              <div 
                                  key={room.id} 
                                  onClick={() => setSelectedRoomDetail(room)}
                                  className={`aspect-square rounded-xl border flex flex-col items-center justify-center cursor-pointer transition hover:scale-105 ${getStatusColor(room.status)} bg-opacity-10`}
                              >
                                  <span className="text-lg font-bold opacity-80">{room.number}</span>
                                  <span className="text-[9px] uppercase font-bold mt-1 opacity-60">
                                      {room.status.split('/')[0]}
                                  </span>
                              </div>
                          ))}
                      </div>
                  </div>
              ))}
          </div>
      );
  };

  const renderInventory = () => (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative">
          {/* Oracle Trigger: Inventory Thresholds */}
          <div className="absolute -top-10 right-0">
              <OracleWidget context={{ moduleId: 'Housekeeping', fieldId: 'InventoryThresholds' }} size="sm" />
          </div>

          {['Linen', 'Amenity', 'Chemical', 'Paper'].map(category => (
              <div key={category} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
                  <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Box className="w-4 h-4 text-zinc-500" /> {category}
                  </h3>
                  <div className="space-y-4">
                      {HK_INVENTORY.filter(i => i.category === category).map(item => {
                          const percentage = Math.min(100, (item.stock / item.par) * 100);
                          const isLow = percentage < 30;
                          return (
                              <div key={item.id}>
                                  <div className="flex justify-between text-xs mb-1">
                                      <span className="text-zinc-300">{item.name}</span>
                                      <span className={`font-mono ${isLow ? 'text-rose-500 font-bold' : 'text-zinc-500'}`}>
                                          {item.stock} / {item.par} {item.unit}
                                      </span>
                                  </div>
                                  <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                                      <div 
                                          className={`h-full rounded-full ${isLow ? 'bg-rose-500' : 'bg-teal-500'}`} 
                                          style={{width: `${percentage}%`}}
                                      ></div>
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              </div>
          ))}
      </div>
  );

  const renderReports = () => (
      <div className="flex flex-col h-full animate-fadeIn">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 mb-6">
              <h3 className="text-lg font-light text-zinc-100 flex items-center gap-2 mb-6">
                  <FileBarChart className="w-5 h-5 text-violet-500" /> Housekeeping Analytics
              </h3>
              <div className="flex flex-wrap gap-4 items-end">
                  <div>
                      <label className="text-xs font-bold text-zinc-500 uppercase mb-1 block">Report Type</label>
                      <select 
                          className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-violet-500 w-48"
                          value={reportConfig.type}
                          onChange={(e) => setReportConfig({...reportConfig, type: e.target.value})}
                      >
                          <option>Efficiency Logs</option>
                          <option>Room Status History</option>
                          <option>Inventory Usage</option>
                          <option>Maintenance Requests</option>
                      </select>
                  </div>
                  <div>
                      <label className="text-xs font-bold text-zinc-500 uppercase mb-1 block">Date Range</label>
                      <select 
                          className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-violet-500 w-40"
                          value={reportConfig.range}
                          onChange={(e) => setReportConfig({...reportConfig, range: e.target.value})}
                      >
                          <option>Today</option>
                          <option>This Week</option>
                          <option>This Month</option>
                      </select>
                  </div>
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
                  <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/50">
                      <div className="flex items-center gap-2">
                          <FileBarChart className="w-4 h-4 text-zinc-400" />
                          <span className="text-sm font-bold text-zinc-200">{reportConfig.type}</span>
                          <span className="text-xs text-zinc-500">({reportConfig.range})</span>
                      </div>
                      <div className="flex gap-2">
                          <button className="p-2 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition"><Printer className="w-4 h-4" /></button>
                          <button className="p-2 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition"><Download className="w-4 h-4" /></button>
                      </div>
                  </div>
                  <div className="overflow-auto flex-1">
                      <table className="w-full text-left text-sm text-zinc-400">
                          <thead className="bg-zinc-950 text-zinc-500 uppercase text-[10px] font-bold">
                              <tr>
                                  <th className="px-6 py-3">Room / Item</th>
                                  <th className="px-6 py-3">Date</th>
                                  <th className="px-6 py-3">Type</th>
                                  <th className="px-6 py-3">Metric</th>
                                  <th className="px-6 py-3">Detail</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-800">
                              {generatedReport.map((row, i) => (
                                  <tr key={i} className="hover:bg-zinc-800/50">
                                      <td className="px-6 py-3 font-medium text-zinc-200">{row.col1}</td>
                                      <td className="px-6 py-3 font-mono">{row.col2}</td>
                                      <td className="px-6 py-3">{row.col3}</td>
                                      <td className="px-6 py-3">{row.col4}</td>
                                      <td className="px-6 py-3">{row.col5}</td>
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
      {/* Standardized Header */}
      <div className="h-16 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur flex items-center justify-between px-6 z-10">
        <div>
            <h2 className="text-xl font-light text-zinc-100 flex items-center gap-2">
                Housekeeping <span className="text-zinc-600 text-sm font-normal">| Operations Center</span>
            </h2>
        </div>
        
        <div className="flex items-center gap-4">
            {/* Tabs */}
            <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                {['Tasks', 'FloorPlan', 'Inventory', 'Reports'].map(tab => (
                    <button 
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-medium transition ${activeTab === tab ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                        {tab === 'Tasks' && <List className="w-3.5 h-3.5" />}
                        {tab === 'FloorPlan' && <Map className="w-3.5 h-3.5" />}
                        {tab === 'Inventory' && <Package className="w-3.5 h-3.5" />}
                        {tab === 'Reports' && <FileBarChart className="w-3.5 h-3.5" />}
                        {tab}
                    </button>
                ))}
            </div>

            {/* Search Bar */}
            <div className="relative" ref={searchRef}>
                <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-500" />
                <input 
                    type="text" 
                    placeholder="Find Room..." 
                    className="w-48 bg-zinc-900 border border-zinc-800 rounded-lg py-2 pl-9 pr-4 text-xs text-zinc-300 focus:border-violet-500/50 outline-none transition-all focus:w-64 shadow-inner"
                    value={searchTerm}
                    onChange={e => handleSearchChange(e.target.value)}
                    onFocus={() => { if(searchTerm) setShowSuggestions(true); }}
                />
                {/* Suggestions */}
                {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute top-full right-0 mt-2 w-64 bg-zinc-900/95 backdrop-blur-xl border border-zinc-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-slideUp">
                        <ul>
                            {suggestions.map((item, idx) => (
                                <li 
                                key={`sug-${idx}`}
                                onClick={() => handleSuggestionClick(item)}
                                className="px-4 py-3 hover:bg-violet-600 hover:text-white cursor-pointer transition flex items-center gap-3 border-b border-zinc-800/50 last:border-0"
                                >
                                    <BedDouble className="w-4 h-4 text-teal-500" />
                                    <div>
                                        <div className="text-sm font-medium text-zinc-200">{item.label}</div>
                                        <div className="text-[9px] text-zinc-500 uppercase">{item.sub}</div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* Progress Bar & Main Content */}
      {activeTab !== 'Reports' && (
        <div className="px-6 py-2 bg-zinc-950 border-b border-zinc-800 flex justify-end items-center gap-4">
                {lowStockCount > 0 && (
                    <div className="hidden md:flex items-center gap-1 text-[10px] text-rose-500 bg-rose-500/10 px-2 py-1 rounded border border-rose-500/20 font-bold animate-pulse">
                        <AlertCircle className="w-3 h-3" /> {lowStockCount} Low Stock
                    </div>
                )}
                <div className="text-right hidden md:block">
                    <div className="text-xs text-zinc-500 uppercase font-bold">Progress</div>
                </div>
                <div className="w-24 h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800 relative group">
                    <div className="absolute top-0 left-1 bg-gradient-to-r from-violet-600 to-teal-500 h-full" style={{width: `${progress}%`}}></div>
                    <div className="absolute -top-4 right-0 text-[10px] text-zinc-400 opacity-0 group-hover:opacity-100 transition">{progress}%</div>
                </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'Tasks' && renderTasks()}
          {activeTab === 'FloorPlan' && renderFloorPlan()}
          {activeTab === 'Inventory' && renderInventory()}
          {activeTab === 'Reports' && renderReports()}
      </div>

      {/* Use Shared Room Profile Modal */}
      {selectedRoomDetail && (
          <RoomProfileModal 
              room={selectedRoomDetail} 
              onClose={() => setSelectedRoomDetail(null)} 
          />
      )}

      {selectedGuest && (
          <GuestProfileModal
              guest={selectedGuest}
              onClose={() => setSelectedGuest(null)}
          />
      )}
    </div>
  );
};

export default Housekeeping;
