
import React, { useState } from 'react';
import { ASSETS, MAINTENANCE_TASKS } from '../../services/mockData';
import { Wrench, Activity, Zap, Thermometer, Droplet, AlertTriangle, CheckCircle } from 'lucide-react';
import OracleWidget from '../shared/OracleWidget';

const EngineeringHub: React.FC = () => {
  return (
    <div className="h-full flex flex-col animate-fadeIn bg-zinc-950 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-light text-zinc-100 flex items-center gap-2">
            Engineering & Assets
          </h2>
          <p className="text-xs text-zinc-500 mt-1">IoT Energy Management (EMS) & Preventive Maintenance (PPM)</p>
        </div>
        <OracleWidget context={{ moduleId: 'Engineering', fieldId: 'EnergyPolicies' }} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Live EMS Stats */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
           <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500"><Zap className="w-5 h-5" /></div>
              <div>
                 <div className="text-sm font-bold text-zinc-200">Power Consumption</div>
                 <div className="text-xs text-zinc-500">Live Load</div>
              </div>
           </div>
           <div className="text-3xl font-light text-zinc-100 mb-2">452 <span className="text-sm text-zinc-500">kW</span></div>
           <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-amber-500 h-full w-[70%]"></div>
           </div>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
           <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-500"><Thermometer className="w-5 h-5" /></div>
              <div>
                 <div className="text-sm font-bold text-zinc-200">HVAC Efficiency</div>
                 <div className="text-xs text-zinc-500">Delta T Avg</div>
              </div>
           </div>
           <div className="text-3xl font-light text-zinc-100 mb-2">94 <span className="text-sm text-zinc-500">%</span></div>
           <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-cyan-500 h-full w-[94%]"></div>
           </div>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
           <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><Droplet className="w-5 h-5" /></div>
              <div>
                 <div className="text-sm font-bold text-zinc-200">Water Usage</div>
                 <div className="text-xs text-zinc-500">Flow Rate</div>
              </div>
           </div>
           <div className="text-3xl font-light text-zinc-100 mb-2">1.2 <span className="text-sm text-zinc-500">kL/h</span></div>
           <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-blue-500 h-full w-[40%]"></div>
           </div>
        </div>
      </div>

      <div className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col">
         <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/50">
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
               <Activity className="w-4 h-4 text-violet-500" /> Active Maintenance Tasks
            </h3>
         </div>
         <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left text-sm text-zinc-400">
               <thead className="bg-zinc-950 text-zinc-500 uppercase text-[10px] font-bold">
                  <tr>
                     <th className="px-6 py-3">Task ID</th>
                     <th className="px-6 py-3">Asset</th>
                     <th className="px-6 py-3">Issue</th>
                     <th className="px-6 py-3">Type</th>
                     <th className="px-6 py-3">Priority</th>
                     <th className="px-6 py-3">Status</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-zinc-800">
                  {MAINTENANCE_TASKS.map(task => (
                     <tr key={task.id} className="hover:bg-zinc-900/50 transition">
                        <td className="px-6 py-3 font-mono text-xs">{task.id}</td>
                        <td className="px-6 py-3 text-zinc-200 font-medium">
                           {ASSETS.find(a => a.id === task.assetId)?.name}
                        </td>
                        <td className="px-6 py-3">{task.description}</td>
                        <td className="px-6 py-3">{task.type}</td>
                        <td className="px-6 py-3">
                           <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded ${task.priority === 'High' ? 'bg-rose-500/10 text-rose-500' : 'bg-zinc-800 text-zinc-500'}`}>
                              {task.priority}
                           </span>
                        </td>
                        <td className="px-6 py-3">
                           <span className="flex items-center gap-2 text-zinc-300">
                              {task.status === 'In Progress' && <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>}
                              {task.status}
                           </span>
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

export default EngineeringHub;
