import React, { useState } from 'react';
import { ROOM_TYPES, CURRENT_PROPERTY } from '../../services/mockData';
import { RoomType } from '../../types';
import { Calendar, Users, Star, ArrowRight, Check } from 'lucide-react';

interface BookingEngineProps {
  onBook: (roomTypeId: string) => void;
}

const BookingEngine: React.FC<BookingEngineProps> = ({ onBook }) => {
  const [dates, setDates] = useState({ checkIn: '2026-01-21', checkOut: '2026-01-23' });
  const [guests, setGuests] = useState(2);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  return (
    <div className="space-y-8 animate-fadeIn pb-24">
      {/* Search Header */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-amber-900/30 rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-600/10 rounded-full blur-[80px]"></div>
        <h2 className="text-3xl font-serif text-slate-100 mb-2 relative z-10">Find Your Sanctuary</h2>
        <p className="text-slate-400 text-sm mb-6 relative z-10">Experience the singularity of luxury at {CURRENT_PROPERTY.name}.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
          <div className="space-y-1">
            <label className="text-xs text-amber-500 uppercase tracking-wider font-bold">Dates</label>
            <div className="flex items-center bg-slate-950/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-200">
              <Calendar className="w-4 h-4 mr-3 text-slate-500" />
              <input 
                type="date" 
                value={dates.checkIn}
                onChange={(e) => setDates({ ...dates, checkIn: e.target.value })}
                className="bg-transparent border-none outline-none text-sm w-full"
              />
            </div>
          </div>
          <div className="space-y-1">
             <label className="text-xs text-amber-500 uppercase tracking-wider font-bold">Guests</label>
             <div className="flex items-center bg-slate-950/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-200">
              <Users className="w-4 h-4 mr-3 text-slate-500" />
              <select 
                value={guests} 
                onChange={(e) => setGuests(Number(e.target.value))}
                className="bg-transparent border-none outline-none text-sm w-full appearance-none"
              >
                {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} Guests</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-end">
             <button className="w-full bg-amber-600 hover:bg-amber-500 text-white font-medium py-3 rounded-xl transition shadow-lg shadow-amber-900/20">
               Search Availability
             </button>
          </div>
        </div>
      </div>

      {/* Room Results */}
      <div className="space-y-6">
        <h3 className="text-slate-400 text-xs uppercase tracking-wider">Available Rooms</h3>
        <div className="grid grid-cols-1 gap-6">
          {ROOM_TYPES.map((room) => (
            <div 
              key={room.id} 
              className={`group relative bg-slate-900/40 backdrop-blur-md border ${selectedType === room.id ? 'border-amber-500' : 'border-white/5'} rounded-2xl overflow-hidden transition-all hover:border-amber-500/30`}
              onClick={() => setSelectedType(room.id)}
            >
              <div className="flex flex-col md:flex-row h-full">
                <div className="md:w-1/3 h-48 md:h-auto relative overflow-hidden">
                  <img src={room.image} alt={room.name} className="w-full h-full object-cover transition duration-700 group-hover:scale-110" />
                  <div className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur px-2 py-1 rounded-md text-[10px] text-amber-500 border border-amber-500/20 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-500" /> AI Match 98%
                  </div>
                </div>
                <div className="p-6 md:w-2/3 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-xl font-serif text-slate-100 group-hover:text-amber-400 transition">{room.name}</h4>
                      <div className="text-right">
                        <div className="text-2xl text-emerald-400 font-light">{CURRENT_PROPERTY.currency} {room.baseRate}</div>
                        <div className="text-[10px] text-slate-500">per night</div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-400 mb-4 leading-relaxed">{room.description}</p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {room.amenities.map(am => (
                        <span key={am} className="text-[10px] uppercase bg-slate-800 text-slate-300 px-2 py-1 rounded border border-white/5">{am}</span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onBook(room.id); }}
                      className="px-6 py-2 bg-slate-100 text-slate-900 rounded-lg text-sm font-medium hover:bg-amber-500 hover:text-white transition flex items-center gap-2"
                    >
                      Book Now <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BookingEngine;