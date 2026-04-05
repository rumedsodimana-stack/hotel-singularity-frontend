
import React, { useState } from 'react';
import { VISITORS } from '../../services/mockData';
import { ShieldCheck, UserCheck, Key, Lock, Eye, Radio } from 'lucide-react';
import OracleWidget from '../shared/OracleWidget';

const SecurityConsole: React.FC = () => {
  return (
    <div className="h-full flex flex-col animate-fadeIn bg-zinc-950 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-light text-zinc-100 flex items-center gap-2">
            Security Command
          </h2>
          <p className="text-xs text-zinc-500 mt-1">Visitor Management & Access Control</p>
        </div>
        <OracleWidget context={{ moduleId: 'Security', fieldId: 'AccessRules' }} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
         {/* Visitor Management */}
         <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-zinc-800 bg-zinc-950/50 flex justify-between items-center">
               <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-500" /> Active Visitors
               </h3>
               <button className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-xs rounded text-zinc-300 transition">Check In</button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
               {VISITORS.map(visitor => (
                  <div key={visitor.id} className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg mb-2 flex justify-between items-center">
                     <div>
                        <div className="text-sm font-bold text-zinc-200">{visitor.fullName}</div>
                        <div className="text-xs text-zinc-500">{visitor.purpose} • Host: {visitor.hostEmployeeId}</div>
                     </div>
                     <div className="text-right">
                        <div className="text-xs font-mono text-zinc-400 bg-zinc-900 px-2 py-1 rounded mb-1">{visitor.badgeNumber}</div>
                        <span className={`text-[10px] uppercase font-bold ${visitor.status === 'On Site' ? 'text-emerald-500' : 'text-zinc-600'}`}>{visitor.status}</span>
                     </div>
                  </div>
               ))}
            </div>
         </div>

         {/* Access Control & Keys */}
         <div className="flex flex-col gap-6">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
               <h3 className="text-sm font-bold text-zinc-100 mb-4 flex items-center gap-2">
                  <Key className="w-4 h-4 text-violet-500" /> Key Card Encoder
               </h3>
               <div className="flex flex-col gap-3">
                  <input className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-200 outline-none" placeholder="Room Number or Staff ID" />
                  <div className="flex gap-2">
                     <select className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-400 flex-1 outline-none">
                        <option>Guest (Standard)</option>
                        <option>Staff (Master)</option>
                        <option>Vendor (Limited)</option>
                     </select>
                     <input type="number" className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-200 w-20 outline-none" placeholder="Days" />
                  </div>
                  <button className="w-full py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-bold shadow-lg transition flex items-center justify-center gap-2">
                     <Radio className="w-4 h-4" /> Encode Key
                  </button>
               </div>
            </div>

            <div className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
               <h3 className="text-sm font-bold text-zinc-100 mb-4 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-rose-500" /> Perimeter Status
               </h3>
               <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm p-2 bg-zinc-950 rounded border border-zinc-800">
                     <span className="text-zinc-400">Main Entrance</span>
                     <span className="text-emerald-500 flex items-center gap-1"><Lock className="w-3 h-3" /> Secure</span>
                  </div>
                  <div className="flex justify-between items-center text-sm p-2 bg-zinc-950 rounded border border-zinc-800">
                     <span className="text-zinc-400">Loading Dock</span>
                     <span className="text-emerald-500 flex items-center gap-1"><Lock className="w-3 h-3" /> Secure</span>
                  </div>
                  <div className="flex justify-between items-center text-sm p-2 bg-zinc-950 rounded border border-zinc-800">
                     <span className="text-zinc-400">Server Room</span>
                     <span className="text-emerald-500 flex items-center gap-1"><Lock className="w-3 h-3" /> Secure</span>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default SecurityConsole;
