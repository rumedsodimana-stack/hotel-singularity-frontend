import React, { useState } from 'react';
import { Globe, CheckCircle2, XCircle, Zap, BedDouble, UtensilsCrossed, Sparkles, Dumbbell, Waves, Umbrella, CalendarDays, Activity, Car, ParkingCircle, RefreshCw, TrendingUp } from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Channel {
  id: string;
  name: string;
  logo: string;         // emoji or short label
  color: string;        // tailwind text color
  bgColor: string;      // tailwind bg color
  borderColor: string;  // tailwind border color
  native?: boolean;     // TravelBook native = always on
}

interface FacilityRow {
  id: string;
  icon: React.ReactNode;
  label: string;
  category: string;
  channelStates: Record<string, boolean>;
}

// ─── Channel Definitions ──────────────────────────────────────────────────────

const CHANNELS: Channel[] = [
  {
    id: 'travelbook',
    name: 'TravelBook',
    logo: 'TB',
    color: 'text-teal-300',
    bgColor: 'bg-teal-500/10',
    borderColor: 'border-teal-500/40',
    native: true,
  },
  { id: 'booking', name: 'Booking.com', logo: '🔵', color: 'text-blue-400', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/30' },
  { id: 'expedia', name: 'Expedia', logo: '🟡', color: 'text-yellow-400', bgColor: 'bg-yellow-500/10', borderColor: 'border-yellow-500/30' },
  { id: 'airbnb', name: 'Airbnb', logo: '🩷', color: 'text-rose-400', bgColor: 'bg-rose-500/10', borderColor: 'border-rose-500/30' },
  { id: 'hotels', name: 'Hotels.com', logo: '🔴', color: 'text-red-400', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/30' },
  { id: 'agoda', name: 'Agoda', logo: '🟣', color: 'text-purple-400', bgColor: 'bg-purple-500/10', borderColor: 'border-purple-500/30' },
  { id: 'direct', name: 'Direct', logo: '⚡', color: 'text-amber-400', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/30' },
];

// ─── Facility Definitions ─────────────────────────────────────────────────────

const INITIAL_FACILITIES: FacilityRow[] = [
  { id: 'rooms',      icon: <BedDouble size={16}/>,        label: 'Rooms',       category: 'Accommodation', channelStates: { travelbook: true, booking: true, expedia: true, airbnb: false, hotels: true, agoda: false, direct: true } },
  { id: 'dining',     icon: <UtensilsCrossed size={16}/>,  label: 'Dining',      category: 'Food & Beverage', channelStates: { travelbook: true, booking: false, expedia: false, airbnb: false, hotels: false, agoda: false, direct: true } },
  { id: 'spa',        icon: <Sparkles size={16}/>,         label: 'Spa',         category: 'Wellness',  channelStates: { travelbook: true, booking: true, expedia: false, airbnb: false, hotels: false, agoda: true, direct: true } },
  { id: 'gym',        icon: <Dumbbell size={16}/>,         label: 'Gym',         category: 'Wellness',  channelStates: { travelbook: true, booking: false, expedia: false, airbnb: false, hotels: false, agoda: false, direct: false } },
  { id: 'pool',       icon: <Waves size={16}/>,            label: 'Pool',        category: 'Recreation', channelStates: { travelbook: true, booking: true, expedia: true, airbnb: true, hotels: false, agoda: false, direct: true } },
  { id: 'beach',      icon: <Umbrella size={16}/>,         label: 'Beach',       category: 'Recreation', channelStates: { travelbook: true, booking: true, expedia: false, airbnb: true, hotels: false, agoda: false, direct: true } },
  { id: 'events',     icon: <CalendarDays size={16}/>,     label: 'Events',      category: 'Experiences', channelStates: { travelbook: true, booking: false, expedia: false, airbnb: false, hotels: false, agoda: false, direct: true } },
  { id: 'activities', icon: <Activity size={16}/>,         label: 'Activities',  category: 'Experiences', channelStates: { travelbook: true, booking: true, expedia: true, airbnb: true, hotels: false, agoda: false, direct: true } },
  { id: 'transfers',  icon: <Car size={16}/>,              label: 'Transfers',   category: 'Transport',   channelStates: { travelbook: true, booking: false, expedia: false, airbnb: false, hotels: false, agoda: false, direct: true } },
  { id: 'parking',    icon: <ParkingCircle size={16}/>,    label: 'Parking',     category: 'Transport',   channelStates: { travelbook: true, booking: false, expedia: false, airbnb: false, hotels: false, agoda: false, direct: true } },
];

// ─── Component ────────────────────────────────────────────────────────────────

const ChannelManager: React.FC = () => {
  const [facilities, setFacilities] = useState<FacilityRow[]>(INITIAL_FACILITIES);
  const [syncing, setSyncing] = useState<string | null>(null);

  const toggle = (facilityId: string, channelId: string) => {
    // TravelBook is always on — cannot be toggled
    if (channelId === 'travelbook') return;
    setFacilities(prev =>
      prev.map(f =>
        f.id === facilityId
          ? { ...f, channelStates: { ...f.channelStates, [channelId]: !f.channelStates[channelId] } }
          : f
      )
    );
  };

  const syncAll = () => {
    setSyncing('all');
    setTimeout(() => setSyncing(null), 1800);
  };

  const connectedCount = (channelId: string) =>
    facilities.filter(f => f.channelStates[channelId]).length;

  const totalActive = CHANNELS.slice(1).reduce(
    (sum, ch) => sum + facilities.filter(f => f.channelStates[ch.id]).length,
    0
  );

  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-light tracking-tight text-zinc-100 mb-2">Channel Manager</h2>
          <p className="text-zinc-500 text-sm font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse shadow-[0_0_8px_#14b8a6]"></span>
            TravelBook Native • {totalActive} OTA connections active
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={syncAll}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded-lg text-xs font-medium border border-zinc-800 transition flex items-center gap-2"
          >
            <RefreshCw className={`w-3 h-3 ${syncing === 'all' ? 'animate-spin' : ''}`} />
            Sync All
          </button>
          <button className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-medium shadow-lg shadow-teal-900/20 transition flex items-center gap-2">
            <Zap className="w-3 h-3" /> Push Rates
          </button>
        </div>
      </div>

      {/* Channel Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {CHANNELS.map(ch => (
          <div
            key={ch.id}
            className={`rounded-xl p-3 border ${ch.bgColor} ${ch.borderColor} flex flex-col items-center gap-1.5 relative`}
          >
            {ch.native && (
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-teal-500 text-white text-[8px] font-bold px-2 py-0.5 rounded-full tracking-wider whitespace-nowrap">NATIVE</span>
            )}
            <div className={`text-xl font-bold ${ch.native ? 'text-teal-300 font-mono text-base' : ''}`}>
              {ch.logo}
            </div>
            <div className={`text-[10px] font-semibold ${ch.color} text-center leading-tight`}>{ch.name}</div>
            <div className="text-zinc-400 text-xs font-light">
              {connectedCount(ch.id)}<span className="text-zinc-600">/{facilities.length}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Facility × Channel Grid */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl overflow-hidden">
        {/* Column Headers */}
        <div className="grid border-b border-zinc-800 bg-zinc-900/60" style={{ gridTemplateColumns: '200px repeat(7, 1fr)' }}>
          <div className="px-5 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Facility</div>
          {CHANNELS.map(ch => (
            <div key={ch.id} className="py-3 text-center">
              <div className={`text-[10px] font-bold uppercase tracking-wider ${ch.color}`}>{ch.name.split('.')[0]}</div>
            </div>
          ))}
        </div>

        {/* Rows */}
        {facilities.map((facility, idx) => (
          <div
            key={facility.id}
            className={`grid items-center border-b border-zinc-800/50 hover:bg-zinc-800/20 transition-colors ${idx === facilities.length - 1 ? 'border-b-0' : ''}`}
            style={{ gridTemplateColumns: '200px repeat(7, 1fr)' }}
          >
            {/* Facility Label */}
            <div className="px-5 py-4 flex items-center gap-3">
              <div className="text-zinc-400">{facility.icon}</div>
              <div>
                <div className="text-sm font-medium text-zinc-200">{facility.label}</div>
                <div className="text-[10px] text-zinc-600 uppercase tracking-wider">{facility.category}</div>
              </div>
            </div>

            {/* Channel Toggles */}
            {CHANNELS.map(ch => {
              const enabled = facility.channelStates[ch.id];
              const isNative = ch.native;
              return (
                <div key={ch.id} className="flex justify-center py-4">
                  {isNative ? (
                    /* TravelBook: always-on pill */
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-500/15 border border-teal-500/30">
                      <CheckCircle2 className="w-3 h-3 text-teal-400" />
                      <span className="text-[9px] text-teal-400 font-bold">ON</span>
                    </div>
                  ) : (
                    /* OTA: toggle */
                    <button
                      onClick={() => toggle(facility.id, ch.id)}
                      className={`relative w-10 h-5 rounded-full transition-all duration-300 border focus:outline-none ${
                        enabled
                          ? `${ch.bgColor} ${ch.borderColor}`
                          : 'bg-zinc-800 border-zinc-700'
                      }`}
                      title={`${enabled ? 'Disable' : 'Enable'} ${ch.name} for ${facility.label}`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full shadow transition-transform duration-300 ${
                          enabled ? `translate-x-5 bg-white` : 'translate-x-0 bg-zinc-600'
                        }`}
                      />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend / Info */}
      <div className="flex flex-wrap gap-4 text-[11px] text-zinc-500">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/30">
            <CheckCircle2 className="w-3 h-3 text-teal-400" />
            <span className="text-teal-400 font-semibold">ON</span>
          </div>
          TravelBook — native channel, always connected
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-4 rounded-full bg-blue-500/10 border border-blue-500/30 relative">
            <span className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-white shadow" />
          </div>
          OTA enabled
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-4 rounded-full bg-zinc-800 border border-zinc-700 relative">
            <span className="absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-zinc-600 shadow" />
          </div>
          OTA disabled
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <TrendingUp className="w-3 h-3 text-teal-500" />
          <span>Rate parity enforced automatically via TravelBook</span>
        </div>
      </div>
    </div>
  );
};

export default ChannelManager;
