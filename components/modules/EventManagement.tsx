
import React, { useState } from 'react';
import { EVENTS, CURRENT_PROPERTY } from '../../services/mockData';
import { BanquetEvent } from '../../types';
import { Calendar, Users, MapPin, DollarSign, FileText, CheckCircle, Clock } from 'lucide-react';
import OracleWidget from '../shared/OracleWidget';
import EventProfileModal from '../shared/EventProfileModal';

const EventManagement: React.FC = () => {
  const [events, setEvents] = useState(EVENTS);
  const [selectedEvent, setSelectedEvent] = useState<BanquetEvent | null>(null);

  return (
    <div className="h-full flex flex-col animate-fadeIn bg-zinc-950 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-light text-zinc-100 flex items-center gap-2">
            Event Management (BEO)
          </h2>
          <p className="text-xs text-zinc-500 mt-1">Banquet Event Orders & Sales Catering</p>
        </div>
        <OracleWidget context={{ moduleId: 'Events', fieldId: 'PricingStrategy' }} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {events.map(event => (
          <div 
            key={event.id} 
            onClick={() => setSelectedEvent(event)}
            className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition relative overflow-hidden group cursor-pointer"
          >
            <div className="absolute top-0 right-0 w-2 h-full bg-violet-600"></div>
            
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-zinc-100">{event.name}</h3>
                <p className="text-sm text-zinc-400">{event.clientName}</p>
                <div className="text-[10px] text-zinc-600 font-mono mt-1">BEO ID: {event.id.toUpperCase()}</div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${event.status === 'Definite' ? 'bg-teal-500/10 text-teal-500' : 'bg-amber-500/10 text-amber-500'}`}>
                {event.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="flex items-center gap-3 text-sm text-zinc-300">
                <Calendar className="w-4 h-4 text-zinc-500" />
                {new Date(event.startDate).toLocaleDateString()}
              </div>
              <div className="flex items-center gap-3 text-sm text-zinc-300">
                <Clock className="w-4 h-4 text-zinc-500" />
                {new Date(event.startDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </div>
              <div className="flex items-center gap-3 text-sm text-zinc-300">
                <MapPin className="w-4 h-4 text-zinc-500" />
                {event.venueId}
              </div>
              <div className="flex items-center gap-3 text-sm text-zinc-300">
                <Users className="w-4 h-4 text-zinc-500" />
                {event.pax} Pax
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
              <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold">
                <DollarSign className="w-4 h-4" />
                {event.totalValue.toLocaleString()} {CURRENT_PROPERTY.currency}
              </div>
              <button className="flex items-center gap-2 text-xs bg-zinc-950 hover:bg-zinc-800 px-3 py-2 rounded-lg border border-zinc-800 transition text-zinc-300">
                <FileText className="w-3 h-3" /> View Digital BEO
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedEvent && (
          <EventProfileModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
};

export default EventManagement;
