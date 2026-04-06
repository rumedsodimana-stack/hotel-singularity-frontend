
import React, { useState, useEffect } from 'react';
import { User, Property, Room } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Command, UsersRound, ConciergeBell, Wallet, Bell, Search, Settings, Sparkles, Wine, Menu, ArrowUpRight, ArrowDownRight, Zap, BedDouble, ChevronRight, Truck, MessageSquare, Terminal as TerminalIcon, Lightbulb, ShieldCheck, Wrench, Calendar, Box, Activity, Globe } from 'lucide-react';
import ChannelManager from './channels/ChannelManager';
import FrontDesk from './pms/FrontDesk';
import Housekeeping from './pms/Housekeeping';
import POSDashboard from './pos/POSDashboard';
import FinanceDashboard from './finance/FinanceDashboard';
import HRDashboard from './hr/HRDashboard';
import ProcurementDashboard from './procurement/ProcurementDashboard';
import CommunicationHub from './communication/CommunicationHub';
import TerminalView from './terminal/TerminalView';
import SuggestionBox from './suggestions/SuggestionBox';
import EngineeringHub from './modules/EngineeringHub'; // New
import SecurityConsole from './modules/SecurityConsole'; // New
import EventManagement from './modules/EventManagement'; // New
import { botEngine } from '../services/systemBridge';
import OracleWidget from './shared/OracleWidget';

interface OpsAppProps {
  user: User;
  property: Property;
  rooms: Room[];
}

const mockData = [
  { name: '08:00', revPar: 120, occupancy: 65 },
  { name: '10:00', revPar: 132, occupancy: 70 },
  { name: '12:00', revPar: 145, occupancy: 85 },
  { name: '14:00', revPar: 160, occupancy: 92 },
  { name: '16:00', revPar: 155, occupancy: 88 },
  { name: '18:00', revPar: 180, occupancy: 95 },
  { name: '20:00', revPar: 195, occupancy: 98 },
];

const OpsApp: React.FC<OpsAppProps> = ({ user, property, rooms }) => {
  const [activeModule, setActiveModule] = useState<'dashboard' | 'front_desk' | 'housekeeping' | 'pos' | 'finance' | 'hr' | 'procurement' | 'connect' | 'terminal' | 'suggestions' | 'engineering' | 'security' | 'events' | 'spa' | 'transport' | 'channels'>('dashboard');
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  // Initialize System Bots
  useEffect(() => {
      botEngine.start();
      return () => botEngine.stop();
  }, []);

  const renderContent = () => {
    switch(activeModule) {
      case 'front_desk': return <FrontDesk />;
      case 'housekeeping': return <Housekeeping />;
      case 'pos': return <POSDashboard />;
      case 'finance': return <FinanceDashboard />;
      case 'hr': return <HRDashboard />;
      case 'procurement': return <ProcurementDashboard />;
      case 'connect': return <CommunicationHub />;
      case 'terminal': return <TerminalView />;
      case 'suggestions': return <SuggestionBox />;
      // New Enterprise Modules
      case 'engineering': return <EngineeringHub />;
      case 'security': return <SecurityConsole />;
      case 'events': return <EventManagement />;
      case 'channels': return <ChannelManager />;
      default: return renderDashboard();
    }
  };

  const renderDashboard = () => (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 animate-fadeIn scrollbar-hide">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-light tracking-tight text-zinc-100 mb-2">Morning Briefing</h2>
          <p className="text-zinc-500 text-sm font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse shadow-[0_0_8px_#14b8a6]"></span>
            TravelBook Hotel OS • 24 Modules Integrated
          </p>
        </div>
        <div className="flex gap-2">
            <button className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded-lg text-xs font-medium border border-zinc-800 transition">Export Data</button>
            <button className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-xs font-medium shadow-lg shadow-violet-900/20 transition flex items-center gap-2">
              <Zap className="w-3 h-3" /> Actions
            </button>
        </div>
      </div>

      {/* Feature Matrix / Capability Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 mb-6">
          {[
              'BEO / Sales', 'PPM / Eng', 'EMS / IoT', 'Visitor Mgmt', 
              'Lost & Found', 'Valet', 'Spa Bookings', 'HACCP', 
              'Sentiment', 'Itinerary', 'Key Encoding', 'Fixed Assets',
              'Contracts', 'Parcel Track', 'Carbon Calc', 'Channel Mgr',
              'Turndown', 'Uniforms', 'Minibar', 'Logbook'
          ].map((feat, i) => (
              <div key={i} className="bg-zinc-900/30 border border-zinc-800/50 rounded p-2 text-center">
                  <div className="text-[9px] text-zinc-500 uppercase font-bold tracking-wider">{feat}</div>
                  <div className="text-emerald-500 text-xs flex justify-center items-center gap-1 mt-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> Active
                  </div>
              </div>
          ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Occupancy" value="92%" trend="+4.5%" positive icon={<UsersRound className="w-4 h-4 text-zinc-400" />} />
        <StatCard title="ADR" value="BHD 145.00" trend="+12%" positive icon={<Wallet className="w-4 h-4 text-zinc-400" />} />
        <StatCard title="RevPAR" value="BHD 133.40" trend="+8.2%" positive icon={<Sparkles className="w-4 h-4 text-zinc-400" />} />
        <StatCard title="Alerts" value="14" trend="-2 Pending" positive={false} inverse icon={<Bell className="w-4 h-4 text-violet-500" />} />
      </div>

      {/* Charts & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-zinc-900/40 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 relative group hover:border-zinc-700 transition duration-500">
          <div className="flex justify-between items-center mb-6 relative z-10">
            <div>
                <h3 className="text-base font-medium text-zinc-200">Revenue Velocity</h3>
                <p className="text-xs text-zinc-500">Real-time RevPAR vs Occupancy</p>
            </div>
            <select className="bg-zinc-950 border border-zinc-800 text-xs rounded-lg px-3 py-1.5 text-zinc-400 focus:outline-none focus:border-violet-500/50">
              <option>Today</option>
              <option>This Week</option>
              <option>This Month</option>
            </select>
          </div>
          <div className="h-[300px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="name" stroke="#71717a" tick={{fontSize: 10}} axisLine={false} tickLine={false} dy={10} />
                <YAxis stroke="#71717a" tick={{fontSize: 10}} axisLine={false} tickLine={false} dx={-10} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '8px', color: '#f4f4f5', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)'}} 
                  itemStyle={{color: '#a78bfa'}}
                  cursor={{stroke: '#3f3f46', strokeWidth: 1}}
                />
                <Line type="monotone" dataKey="revPar" stroke="#8b5cf6" strokeWidth={2} dot={false} activeDot={{r: 6, strokeWidth: 0, fill: '#fff'}} />
                <Line type="monotone" dataKey="occupancy" stroke="#06b6d4" strokeWidth={2} dot={false} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insight Panel */}
        <div className="bg-gradient-to-b from-zinc-900/60 to-zinc-950/60 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 flex flex-col relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-[50px] group-hover:bg-violet-500/20 transition duration-700"></div>
          
          <div className="flex items-center gap-2 mb-6 relative z-10">
            <div className="p-2 bg-violet-500/10 rounded-lg text-violet-500 border border-violet-500/20">
                <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="text-base font-medium text-zinc-200">TravelBook AI</h3>
          </div>

          <div className="flex-1 space-y-4 relative z-10">
            <div className="p-4 bg-zinc-900/50 border border-zinc-700/50 rounded-xl hover:bg-zinc-800/50 transition cursor-pointer group/item">
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider bg-violet-500/10 px-2 py-0.5 rounded">Anomaly</span>
                <span className="text-[10px] text-zinc-500">2m ago</span>
              </div>
              <p className="text-sm text-zinc-300 leading-snug group-hover/item:text-zinc-100 transition">Room 102 HVAC consumption +40% above baseline. Maintenance ticket created.</p>
            </div>

            <div className="p-4 bg-zinc-900/50 border border-zinc-700/50 rounded-xl hover:bg-zinc-800/50 transition cursor-pointer group/item">
              <div className="flex justify-between items-start mb-2">
                 <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider bg-cyan-500/10 px-2 py-0.5 rounded">Opportunity</span>
                 <span className="text-[10px] text-zinc-500">15m ago</span>
              </div>
              <p className="text-sm text-zinc-300 leading-snug group-hover/item:text-zinc-100 transition">High demand for "Saffron Rice" at Rooftop. Recommend restocking prep inventory.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
  
  return (
    <div className="min-h-screen bg-zinc-950 flex text-zinc-200 font-sans selection:bg-violet-500/30 overflow-hidden relative">
      {/* Sidebar */}
      <aside className={`${sidebarExpanded ? 'w-64' : 'w-20'} h-screen bg-zinc-950 border-r border-zinc-800 flex flex-col transition-all duration-300 z-20`}>
        <div className="h-20 flex items-center justify-between px-6 border-b border-zinc-800/50">
           <div className="flex items-center">
               <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-teal-900/20">TB</div>
               {sidebarExpanded && <span className="ml-3 font-light text-lg text-zinc-100 tracking-wide animate-fadeIn">TravelBook</span>}
           </div>

           {/* Oracle Trigger: Module Config */}
           {sidebarExpanded && (
               <OracleWidget context={{ moduleId: 'Global', fieldId: 'SidebarConfig' }} />
           )}
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto scrollbar-hide">
          <NavItem icon={<Command size={18}/>} label="Dashboard" expanded={sidebarExpanded} active={activeModule === 'dashboard'} onClick={() => setActiveModule('dashboard')} />
          <NavItem icon={<MessageSquare size={18}/>} label="Connect" expanded={sidebarExpanded} active={activeModule === 'connect'} onClick={() => setActiveModule('connect')} />
          
          <div className="pt-4 pb-2 px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{sidebarExpanded ? 'Operations' : 'OPS'}</div>
          <NavItem icon={<ConciergeBell size={18}/>} label="Front Desk" expanded={sidebarExpanded} active={activeModule === 'front_desk'} onClick={() => setActiveModule('front_desk')} />
          <NavItem icon={<BedDouble size={18}/>} label="Housekeeping" expanded={sidebarExpanded} active={activeModule === 'housekeeping'} onClick={() => setActiveModule('housekeeping')} />
          <NavItem icon={<Wine size={18}/>} label="F&B POS" expanded={sidebarExpanded} active={activeModule === 'pos'} onClick={() => setActiveModule('pos')} />
          <NavItem icon={<Calendar size={18}/>} label="Events & Sales" expanded={sidebarExpanded} active={activeModule === 'events'} onClick={() => setActiveModule('events')} />
          <NavItem icon={<Globe size={18}/>} label="Channels" expanded={sidebarExpanded} active={activeModule === 'channels'} onClick={() => setActiveModule('channels')} teal />

          <div className="pt-4 pb-2 px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{sidebarExpanded ? 'Back Office' : 'BO'}</div>
          <NavItem icon={<Wallet size={18}/>} label="Finance" expanded={sidebarExpanded} active={activeModule === 'finance'} onClick={() => setActiveModule('finance')} />
          <NavItem icon={<UsersRound size={18}/>} label="HR & Talent" expanded={sidebarExpanded} active={activeModule === 'hr'} onClick={() => setActiveModule('hr')} />
          <NavItem icon={<Truck size={18}/>} label="Procurement" expanded={sidebarExpanded} active={activeModule === 'procurement'} onClick={() => setActiveModule('procurement')} />

          <div className="pt-4 pb-2 px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{sidebarExpanded ? 'Assets & Risk' : 'A&R'}</div>
          <NavItem icon={<Wrench size={18}/>} label="Engineering" expanded={sidebarExpanded} active={activeModule === 'engineering'} onClick={() => setActiveModule('engineering')} />
          <NavItem icon={<ShieldCheck size={18}/>} label="Security" expanded={sidebarExpanded} active={activeModule === 'security'} onClick={() => setActiveModule('security')} />

          <div className="pt-4 pb-2 px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{sidebarExpanded ? 'Core' : 'SYS'}</div>
          <NavItem icon={<TerminalIcon size={18}/>} label="Terminal" expanded={sidebarExpanded} active={activeModule === 'terminal'} onClick={() => setActiveModule('terminal')} />
          <NavItem icon={<Lightbulb size={18}/>} label="Diagnostics" expanded={sidebarExpanded} active={activeModule === 'suggestions'} onClick={() => setActiveModule('suggestions')} />
        </nav>

        {sidebarExpanded && (
          <div className="px-4 pb-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-teal-500/5 border border-teal-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse flex-shrink-0"></span>
              <span className="text-[9px] text-teal-400 font-bold tracking-widest uppercase">TravelBook Partner</span>
            </div>
          </div>
        )}
        <div className="p-4 border-t border-zinc-800/50">
           <button onClick={() => setSidebarExpanded(!sidebarExpanded)} className="w-full flex items-center justify-center p-2 text-zinc-500 hover:text-white transition">
              <Menu size={18} />
           </button>
        </div>

        <div className={`p-4 ${sidebarExpanded ? '' : 'items-center flex flex-col'}`}>
           <div className="flex items-center gap-3 p-2 rounded-xl bg-zinc-900 border border-zinc-800/50 hover:border-zinc-700 transition cursor-pointer">
             <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-zinc-700 to-zinc-600 border border-zinc-500 flex items-center justify-center text-xs font-bold text-zinc-300">
               {user.fullName[0]}
             </div>
             {sidebarExpanded && (
               <div className="overflow-hidden">
                 <div className="text-sm font-medium text-zinc-200 truncate">{user.fullName}</div>
                 <div className="text-[10px] text-zinc-500 truncate">{user.role.split('.').pop()}</div>
               </div>
             )}
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-10 bg-zinc-950">
        {/* Header */}
        <header className="h-20 flex items-center justify-between px-8 bg-zinc-950/80 backdrop-blur-sm border-b border-zinc-900">
          <div className="flex items-center gap-2">
             <div className="text-zinc-500"><Command className="w-4 h-4" /></div>
             <ChevronRight className="w-3 h-3 text-zinc-700" />
             <h1 className="text-sm font-medium text-zinc-200 uppercase tracking-wider">
                {activeModule.replace(/_/g, ' ')}
             </h1>
             {/* Oracle Trigger: Screen Config */}
             <OracleWidget context={{ moduleId: activeModule, fieldId: 'ScreenSettings' }} className="ml-2" />
          </div>

          <div className="flex items-center gap-4">
            <div className="relative group">
              <Search className="absolute left-3 top-2.5 text-zinc-600 w-4 h-4 group-focus-within:text-violet-500 transition" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-zinc-900 border border-zinc-800 rounded-full py-2 pl-10 pr-4 text-xs focus:outline-none focus:border-violet-500/50 text-zinc-300 w-64 transition-all focus:w-80 placeholder-zinc-600" 
              />
            </div>
            <button className="relative p-2 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 hover:text-white hover:border-zinc-600 transition">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-2 w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></span>
            </button>
            <button className="p-2 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 hover:text-white hover:border-zinc-600 transition">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Content Container */}
        <div className="flex-1 p-6 overflow-hidden">
          <div className="h-full w-full bg-zinc-900/20 rounded-3xl border border-zinc-800/50 shadow-inner overflow-hidden flex flex-col relative">
             {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active = false, expanded = true, onClick, teal = false }: { icon: React.ReactNode, label: string, active?: boolean, expanded?: boolean, onClick?: () => void, teal?: boolean }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative ${
      active
      ? teal ? 'bg-teal-500/10 text-teal-400' : 'bg-zinc-800/50 text-violet-400'
      : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
    }`}
  >
    {active && <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full ${teal ? 'bg-teal-400 shadow-[0_0_8px_#2dd4bf]' : 'bg-violet-500 shadow-[0_0_8px_#8b5cf6]'}`}></div>}
    <div className={`relative z-10 transition-transform duration-300 ${active ? 'scale-105' : 'group-hover:scale-105'}`}>{icon}</div>
    {expanded && <span className="text-sm font-medium tracking-wide whitespace-nowrap opacity-0 animate-fadeIn" style={{animationFillMode: 'forwards', animationDelay: '50ms'}}>{label}</span>}
  </button>
);

const StatCard = ({ title, value, trend, positive, inverse, icon }: { title: string, value: string, trend: string, positive: boolean, inverse?: boolean, icon: React.ReactNode }) => (
  <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition duration-300 group relative overflow-hidden">
    <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-zinc-950 rounded-lg border border-zinc-800 group-hover:border-zinc-600 transition">{icon}</div>
        <div className={`flex items-center text-[10px] font-bold px-2 py-1 rounded-full ${
            (positive && !inverse) || (!positive && inverse) ? 'bg-teal-500/10 text-teal-500' : 'bg-rose-500/10 text-rose-500'
        }`}>
            {(positive && !inverse) || (!positive && inverse) ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
            {trend}
        </div>
    </div>
    <div className="relative z-10">
        <div className="text-3xl font-light text-zinc-100 tracking-tight mb-1">{value}</div>
        <div className="text-zinc-500 text-xs uppercase font-medium tracking-wider">{title}</div>
    </div>
  </div>
);

export default OpsApp;
