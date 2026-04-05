
import React, { useState } from 'react';
import { Reservation, Room, User, Folio } from '../../types';
import { ROOMS, GUESTS, FOLIOS, ROOM_TYPES, CURRENT_PROPERTY } from '../../services/mockData';
import { X, Calendar, CreditCard, User as UserIcon, BedDouble, Clock, FileText, CheckCircle, MessageSquare, Tag, Printer, ChevronRight } from 'lucide-react';
import GuestProfileModal from './GuestProfileModal';
import RoomProfileModal from './RoomProfileModal';

interface ReservationProfileModalProps {
  reservation: Reservation;
  onClose: () => void;
}

const ReservationProfileModal: React.FC<ReservationProfileModalProps> = ({ reservation, onClose }) => {
  const [activeTab, setActiveTab] = useState<'Overview' | 'Folio' | 'Timeline'>('Overview');
  
  // Drill-down states
  const [drillGuest, setDrillGuest] = useState<User | null>(null);
  const [drillRoom, setDrillRoom] = useState<Room | null>(null);

  // Hydrate Data
  const guest = GUESTS.find(g => g.principal === reservation.guestId);
  const room = ROOMS.find(r => r.id === reservation.roomId);
  const roomType = ROOM_TYPES.find(t => t.id === reservation.roomTypeId);
  const folio = FOLIOS.find(f => f.id === reservation.folioId);

  // Derived Financials
  const totalCharges = folio?.charges.reduce((acc, c) => acc + c.amount, 0) || 0;

  const renderOverview = () => (
    <div className="space-y-6 animate-fadeIn">
       <div className="grid grid-cols-2 gap-4">
          {/* Guest Card */}
          <div 
            onClick={() => guest && setDrillGuest(guest)}
            className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:border-violet-500 transition cursor-pointer group relative overflow-hidden"
          >
             <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition text-violet-500"><ChevronRight className="w-4 h-4"/></div>
             <div className="flex justify-between items-start mb-2">
                <span className="text-xs text-zinc-500 uppercase font-bold">Primary Guest</span>
                <UserIcon className="w-4 h-4 text-zinc-600 group-hover:text-violet-500" />
             </div>
             <div className="font-medium text-zinc-200 text-lg">{guest?.fullName || 'Unknown'}</div>
             <div className="text-[10px] text-zinc-500 font-mono mt-1">ID: {guest?.principal.split('_')[1]}</div>
          </div>

          {/* Room Card */}
          <div 
            onClick={() => room && setDrillRoom(room)}
            className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:border-teal-500 transition cursor-pointer group relative overflow-hidden"
          >
             <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition text-teal-500"><ChevronRight className="w-4 h-4"/></div>
             <div className="flex justify-between items-start mb-2">
                <span className="text-xs text-zinc-500 uppercase font-bold">Allocated Room</span>
                <BedDouble className="w-4 h-4 text-zinc-600 group-hover:text-teal-500" />
             </div>
             <div className="font-medium text-zinc-200 text-lg">{room?.number || 'Unassigned'}</div>
             <div className="text-[10px] text-zinc-500 font-mono mt-1">{roomType?.name}</div>
          </div>
       </div>

       <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6">
          <h4 className="text-xs text-zinc-500 uppercase font-bold mb-4 flex items-center gap-2">
             <Calendar className="w-4 h-4" /> Stay Details
          </h4>
          <div className="grid grid-cols-3 gap-6">
             <div>
                <div className="text-xs text-zinc-500 mb-1">Check In</div>
                <div className="text-sm font-bold text-zinc-200">{new Date(reservation.checkIn).toLocaleDateString()}</div>
                <div className="text-[10px] text-zinc-600">14:00</div>
             </div>
             <div className="text-center border-x border-zinc-800">
                <div className="text-xs text-zinc-500 mb-1">Duration</div>
                <div className="text-sm font-bold text-violet-400">
                    {Math.ceil((new Date(reservation.checkOut).getTime() - new Date(reservation.checkIn).getTime()) / (1000 * 3600 * 24))} Nights
                </div>
             </div>
             <div className="text-right">
                <div className="text-xs text-zinc-500 mb-1">Check Out</div>
                <div className="text-sm font-bold text-zinc-200">{new Date(reservation.checkOut).toLocaleDateString()}</div>
                <div className="text-[10px] text-zinc-600">11:00</div>
             </div>
          </div>
       </div>

       <div className="flex gap-2">
          <button className="flex-1 py-3 bg-zinc-100 hover:bg-white text-zinc-900 rounded-xl font-bold text-sm transition shadow-lg">
             Modify Dates
          </button>
          <button className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl font-medium text-sm transition">
             Issue Key
          </button>
       </div>
    </div>
  );

  const renderFolio = () => (
      <div className="flex flex-col h-full animate-fadeIn">
          {/* Summary Header */}
          <div className="flex justify-between items-center bg-zinc-900/50 p-4 rounded-xl border border-zinc-800 mb-4">
              <div>
                  <div className="text-xs text-zinc-500 uppercase font-bold">Total Charges</div>
                  <div className="text-xl font-mono text-zinc-200">{CURRENT_PROPERTY.currency} {totalCharges.toFixed(2)}</div>
              </div>
              <div className="text-right">
                  <div className="text-xs text-zinc-500 uppercase font-bold">Balance Due</div>
                  <div className="text-xl font-mono text-rose-500">{CURRENT_PROPERTY.currency} {folio?.balance.toFixed(2)}</div>
              </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-zinc-900/30 border border-zinc-800 rounded-xl">
              <table className="w-full text-left text-sm text-zinc-400">
                  <thead className="bg-zinc-950 text-zinc-500 uppercase text-[10px] font-bold sticky top-0">
                      <tr>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3">Description</th>
                          <th className="px-4 py-3">Category</th>
                          <th className="px-4 py-3 text-right">Amount</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                      {folio?.charges.map((charge) => (
                          <tr key={charge.id} className="hover:bg-zinc-900/50">
                              <td className="px-4 py-3 font-mono text-xs">{new Date(charge.timestamp).toLocaleDateString()}</td>
                              <td className="px-4 py-3 text-zinc-200">{charge.description}</td>
                              <td className="px-4 py-3 text-xs"><span className="bg-zinc-800 px-2 py-0.5 rounded">{charge.category}</span></td>
                              <td className="px-4 py-3 text-right font-mono text-zinc-200">{charge.amount.toFixed(2)}</td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
          
          <div className="mt-4 flex justify-end gap-2">
              <button className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-bold transition flex items-center gap-2">
                  <Printer className="w-3 h-3" /> Print Folio
              </button>
              <button className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-2 shadow-lg">
                  <CreditCard className="w-3 h-3" /> Settle Bill
              </button>
          </div>
      </div>
  );

  const renderTimeline = () => (
      <div className="space-y-4 animate-fadeIn p-2">
          {/* Mock Timeline */}
          <div className="flex gap-4">
              <div className="flex flex-col items-center">
                  <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                  <div className="w-0.5 h-full bg-zinc-800"></div>
              </div>
              <div className="pb-6">
                  <div className="text-xs text-zinc-500 mb-1">{new Date(reservation.checkIn).toLocaleDateString()} 14:05</div>
                  <div className="text-sm font-bold text-zinc-200">Checked In</div>
                  <div className="text-xs text-zinc-400">Front Desk Agent (Sara J.) scanned passport.</div>
              </div>
          </div>
          <div className="flex gap-4">
              <div className="flex flex-col items-center">
                  <div className="w-2 h-2 bg-violet-500 rounded-full"></div>
                  <div className="w-0.5 h-full bg-zinc-800"></div>
              </div>
              <div className="pb-6">
                  <div className="text-xs text-zinc-500 mb-1">{new Date(reservation.checkIn).toLocaleDateString()} 19:30</div>
                  <div className="text-sm font-bold text-zinc-200">Room Service Order</div>
                  <div className="text-xs text-zinc-400">Club Sandwich, Diet Coke. Bill to Room.</div>
              </div>
          </div>
          <div className="flex gap-4">
              <div className="flex flex-col items-center">
                  <div className="w-2 h-2 bg-zinc-600 rounded-full"></div>
              </div>
              <div>
                  <div className="text-xs text-zinc-500 mb-1">Today</div>
                  <div className="text-sm font-bold text-zinc-200">Reservation Viewed</div>
                  <div className="text-xs text-zinc-400">System Audit Log</div>
              </div>
          </div>
      </div>
  );

  return (
    <>
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn" onClick={onClose}>
      <div 
        className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-2xl shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative z-10 px-8 pt-8 pb-4 flex justify-between items-start border-b border-zinc-800 bg-zinc-950">
            <div>
                <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-light text-zinc-100">Reservation</h2>
                    <span className="font-mono text-violet-400 text-lg">#{reservation.id.split('_')[1]}</span>
                </div>
                <div className="flex gap-3 mt-2">
                    <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold border bg-opacity-10 ${
                        reservation.status === 'Checked In' ? 'text-violet-400 border-violet-500 bg-violet-500' : 'text-teal-400 border-teal-500 bg-teal-500'
                    }`}>
                        {reservation.status}
                    </span>
                    <span className="text-xs text-zinc-500 flex items-center gap-1">
                        <Tag className="w-3 h-3" /> Rate: {CURRENT_PROPERTY.currency} {reservation.rateApplied}
                    </span>
                </div>
            </div>
            <button onClick={onClose} className="p-2 bg-zinc-900/50 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition border border-zinc-800">
                <X className="w-5 h-5" />
            </button>
        </div>

        {/* Tabs */}
        <div className="flex px-8 border-b border-zinc-800 bg-zinc-900/30">
            {['Overview', 'Folio', 'Timeline'].map(tab => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`px-6 py-4 text-sm font-medium transition relative ${
                        activeTab === tab ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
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
            {activeTab === 'Folio' && renderFolio()}
            {activeTab === 'Timeline' && renderTimeline()}
        </div>
      </div>
    </div>

    {/* Drill Down Modals - Stacked */}
    {drillGuest && (
        <div className="z-[80] relative">
            <GuestProfileModal guest={drillGuest} onClose={() => setDrillGuest(null)} />
        </div>
    )}
    {drillRoom && (
        <div className="z-[80] relative">
            <RoomProfileModal room={drillRoom} onClose={() => setDrillRoom(null)} />
        </div>
    )}
    </>
  );
};

export default ReservationProfileModal;
