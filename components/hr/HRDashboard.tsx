
import React, { useState, useEffect, useRef } from 'react';
import { EMPLOYEES, SHIFTS, PAYROLL_HISTORY, POS_ORDERS, CURRENT_PROPERTY, CANDIDATES, TRAINING_MODULES } from '../../services/mockData';
import { UsersRound, Clock, Wallet, Award, Calendar, AlertTriangle, Smartphone, UserCheck, Activity, RefreshCw, FileBarChart, Search, User, Printer, Download, ArrowRight, ChevronLeft, ChevronRight, Plus, Briefcase, GraduationCap, FileText, CheckCircle2, XCircle, Brain, Book } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { EmployeeProfile, Shift, Candidate, TrainingModule } from '../../types';
import StaffProfileModal from './StaffProfileModal';
import OracleWidget from '../shared/OracleWidget';

const HRDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'Overview' | 'Rostering' | 'Payroll' | 'Performance' | 'Recruitment' | 'Learning' | 'Reports'>('Overview');
  const [showMobileClockIn, setShowMobileClockIn] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<EmployeeProfile | null>(null);
  
  // Recruitment State
  const [candidates, setCandidates] = useState<Candidate[]>(CANDIDATES);
  const [draggedCandidate, setDraggedCandidate] = useState<string | null>(null);

  // Learning State
  const [modules, setModules] = useState<TrainingModule[]>(TRAINING_MODULES);

  // Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Report State
  const [reportConfig, setReportConfig] = useState({ type: 'Labor Cost', range: 'Month', format: 'PDF' });
  const [generatedReport, setGeneratedReport] = useState<any[] | null>(null);

  const [staffList, setStaffList] = useState(EMPLOYEES.map(e => ({
    ...e,
    aiPerformanceScore: e.aiPerformanceScore || e.performanceScore,
    performanceFeedback: e.performanceFeedback || []
  })));

  // Search Logic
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
    const term = val.toLowerCase();
    const matches: any[] = [];
    
    staffList.forEach(emp => {
        if (emp.fullName.toLowerCase().includes(term)) {
            matches.push({ type: 'Employee', label: emp.fullName, sub: emp.role, id: emp.principal });
        }
    });
    setSuggestions(matches.slice(0, 5));
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (id: string) => {
      const emp = staffList.find(e => e.principal === id);
      if (emp) setSelectedStaff(emp);
      setShowSuggestions(false);
      setSearchTerm('');
  };

  const handleGenerateReport = () => {
      // Mock Report
      const data = staffList.slice(0, 10).map(e => ({
          col1: e.fullName,
          col2: e.role.split('.').pop(),
          col3: '160h',
          col4: (e.hourlyRate * 160).toFixed(2),
          col5: `${e.aiPerformanceScore}%`
      }));
      setGeneratedReport(data);
  };

  const currentTotalTips = POS_ORDERS.reduce((acc, order) => acc + (order.tips || 0), 0);

  const employeesWithRisk = staffList.map(emp => {
    const shifts = SHIFTS.filter(s => s.employeeId === emp.principal);
    const longShifts = shifts.filter(s => {
      const start = new Date(s.start).getTime();
      const end = new Date(s.end).getTime();
      return (end - start) / (1000 * 60 * 60) > 9;
    });
    return { ...emp, risk: longShifts.length > 0 ? 'High' : 'Low' };
  });

  const avgAiScore = Math.round(staffList.reduce((acc, curr) => acc + (curr.aiPerformanceScore || 0), 0) / staffList.length);

  const handleSimulateAIUpdate = () => {
     setStaffList(prev => prev.map(emp => {
        const randomChange = Math.floor(Math.random() * 5) - 2;
        const newScore = Math.min(100, Math.max(0, (emp.aiPerformanceScore || 90) + randomChange));
        
        let newFeedback = [...(emp.performanceFeedback || [])];
        if (randomChange > 0 && Math.random() > 0.7) newFeedback.push("Recent positive guest interaction detected");
        if (randomChange < 0 && Math.random() > 0.7) newFeedback.push("Slight delay in task completion observed");

        return {
           ...emp,
           aiPerformanceScore: newScore,
           performanceFeedback: newFeedback.slice(-3)
        };
     }));
  };

  const onDragStart = (e: React.DragEvent, id: string) => {
      e.dataTransfer.setData('text/plain', id);
      setDraggedCandidate(id);
  };

  const onDrop = (e: React.DragEvent, stage: Candidate['stage']) => {
      e.preventDefault();
      const id = e.dataTransfer.getData('text/plain');
      setCandidates(prev => prev.map(c => c.id === id ? { ...c, stage } : c));
      setDraggedCandidate(null);
  };

  const renderOverview = () => (
    <div className="space-y-6 animate-fadeIn">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <KPICard title="Total Staff" value={staffList.length.toString()} trend="Active" icon={<UsersRound className="w-5 h-5" />} />
        <KPICard title="On Shift" value={SHIFTS.filter(s => s.status === 'ClockedIn').length.toString()} trend="92% Coverage" icon={<Clock className="w-5 h-5" />} />
        <KPICard title="Avg AI Score" value={avgAiScore.toString()} trend="Live Analysis" icon={<Award className="w-5 h-5" />} />
        <KPICard title="Burnout Risk" value={employeesWithRisk.filter(e => e.risk === 'High').length.toString()} trend="Attention Needed" positive={false} inverse icon={<AlertTriangle className="w-5 h-5" />} />
        <KPICard title="Tips Pool" value={`${CURRENT_PROPERTY.currency} ${currentTotalTips.toFixed(2)}`} trend="From POS" icon={<Wallet className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Staff Pulse / Performance */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 relative">
          {/* Oracle Trigger */}
          <div className="absolute top-4 right-4">
              <OracleWidget context={{ moduleId: 'HR', fieldId: 'PerformanceThresholds' }} size="sm" />
          </div>

          <div className="flex justify-between items-center mb-6">
            <h3 className="text-base font-medium text-zinc-100">Team Performance</h3>
            <div className="flex items-center gap-2">
                <button 
                  onClick={handleSimulateAIUpdate}
                  className="flex items-center gap-1 text-[10px] bg-violet-500/10 hover:bg-violet-500/20 text-violet-400 px-2 py-1 rounded border border-violet-500/20 transition"
                >
                    <RefreshCw className="w-3 h-3" /> Run Analysis
                </button>
            </div>
          </div>
          <div className="space-y-3">
            {employeesWithRisk.map(emp => (
              <div 
                key={emp.principal} 
                onClick={() => setSelectedStaff(emp)}
                className="flex flex-col p-3 bg-zinc-950 rounded-xl border border-zinc-800/50 hover:border-zinc-700 transition gap-2 group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                        (emp.aiPerformanceScore || 0) > 90 ? 'bg-teal-500 text-zinc-950 shadow-[0_0_8px_#14b8a6]' : 
                        (emp.aiPerformanceScore || 0) > 80 ? 'bg-amber-500 text-zinc-950' :
                        'bg-zinc-800 text-zinc-400'
                    }`}>
                        {emp.aiPerformanceScore}
                    </div>
                    <div>
                        <div className="text-sm font-medium text-zinc-200 group-hover:text-violet-400 transition">{emp.fullName}</div>
                        <div className="text-[10px] text-zinc-500">{emp.role.split('.').pop()}</div>
                    </div>
                    </div>
                    <div className="text-right">
                    {emp.risk === 'High' ? (
                        <span className="flex items-center gap-1 text-[10px] text-rose-500 font-bold bg-rose-500/10 px-2 py-1 rounded"><Activity className="w-3 h-3" /> Risk</span>
                    ) : (
                        <span className="text-[10px] text-teal-500 bg-teal-500/10 px-2 py-1 rounded">Healthy</span>
                    )}
                    </div>
                </div>
                
                {/* AI Feedback Snippet */}
                {emp.performanceFeedback && emp.performanceFeedback.length > 0 && (
                    <div className="text-[10px] text-zinc-400 italic bg-zinc-900/50 p-2 rounded border-l-2 border-violet-500/30">
                        "AI: {emp.performanceFeedback[emp.performanceFeedback.length - 1]}"
                    </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Live Roster Preview */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
           <h3 className="text-base font-medium text-zinc-100 mb-6">Shift Coverage</h3>
           <div className="space-y-3">
             {SHIFTS.map(shift => {
               const emp = staffList.find(e => e.principal === shift.employeeId);
               const start = new Date(shift.start).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
               const end = new Date(shift.end).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
               return (
                 <div key={shift.id} className="flex justify-between items-center text-sm border-b border-zinc-800 pb-2">
                   <div>
                     <span className="text-zinc-300 block">{emp?.fullName}</span>
                     <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">{shift.department}</span>
                   </div>
                   <div className="flex items-center gap-3">
                     <span className="text-zinc-400 font-mono text-xs">{start} - {end}</span>
                     <span className={`w-2 h-2 rounded-full ${shift.status === 'ClockedIn' ? 'bg-teal-500 animate-pulse' : 'bg-zinc-700'}`}></span>
                   </div>
                 </div>
               );
             })}
           </div>
           <button onClick={() => setActiveTab('Rostering')} className="w-full mt-4 py-2 text-xs font-medium text-zinc-400 hover:text-white border border-zinc-700 rounded-lg hover:bg-zinc-800 transition">
             View Schedule
           </button>
        </div>
      </div>
    </div>
  );

  const renderRostering = () => {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      return (
          <div className="h-full flex flex-col animate-fadeIn">
              <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-4">
                      <h3 className="text-xl font-light text-zinc-100">Weekly Schedule</h3>
                      <div className="flex bg-zinc-900 rounded-lg p-1">
                          <button className="p-1 hover:text-white text-zinc-500"><ChevronLeft className="w-4 h-4"/></button>
                          <span className="px-3 text-xs font-mono text-zinc-300 pt-0.5">Jan 21 - Jan 27</span>
                          <button className="p-1 hover:text-white text-zinc-500"><ChevronRight className="w-4 h-4"/></button>
                      </div>
                  </div>
                  <div className="flex gap-2">
                      <OracleWidget context={{ moduleId: 'HR', fieldId: 'RosterRules' }} />
                      <button className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-xs font-bold transition">Auto-Generate</button>
                  </div>
              </div>

              <div className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col">
                  <div className="grid grid-cols-8 border-b border-zinc-800 bg-zinc-950/50">
                      <div className="p-3 text-xs font-bold text-zinc-500 uppercase border-r border-zinc-800">Staff</div>
                      {days.map(d => (
                          <div key={d} className="p-3 text-center text-xs font-bold text-zinc-400 uppercase border-r border-zinc-800 last:border-0">{d}</div>
                      ))}
                  </div>
                  <div className="flex-1 overflow-y-auto">
                      {staffList.slice(0, 8).map(emp => (
                          <div key={emp.principal} className="grid grid-cols-8 border-b border-zinc-800 hover:bg-zinc-800/30 transition">
                              <div className="p-3 border-r border-zinc-800">
                                  <div className="text-sm font-medium text-zinc-200">{emp.fullName}</div>
                                  <div className="text-[10px] text-zinc-500">{emp.role.split('.').pop()}</div>
                              </div>
                              {days.map((d, i) => {
                                  // Mock shift logic
                                  const hasShift = (i + emp.fullName.length) % 3 !== 0;
                                  return (
                                      <div key={i} className="p-2 border-r border-zinc-800 last:border-0 relative group">
                                          {hasShift ? (
                                              <div className="h-full w-full bg-violet-500/10 border border-violet-500/20 rounded-md flex flex-col items-center justify-center cursor-pointer hover:bg-violet-500/20 transition">
                                                  <span className="text-xs font-mono text-violet-300">09:00</span>
                                                  <span className="text-[10px] text-zinc-500">17:00</span>
                                              </div>
                                          ) : (
                                              <div className="h-full w-full flex items-center justify-center opacity-0 group-hover:opacity-100">
                                                  <button className="text-zinc-600 hover:text-white"><Plus className="w-4 h-4"/></button>
                                              </div>
                                          )}
                                      </div>
                                  );
                              })}
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      );
  };

  const renderPerformance = () => (
      <div className="h-full flex gap-6 animate-fadeIn">
          <div className="w-1/3 space-y-6">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
                  <h3 className="text-sm font-bold text-zinc-100 mb-4 flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-500" /> Top Performers
                  </h3>
                  <div className="space-y-4">
                      {staffList.filter(e => (e.aiPerformanceScore || 0) > 90).slice(0,3).map((emp, i) => (
                          <div key={emp.principal} className="flex items-center gap-4">
                              <div className="text-lg font-bold text-zinc-600 w-4">#{i+1}</div>
                              <div className="flex-1">
                                  <div className="text-sm text-zinc-200 font-medium">{emp.fullName}</div>
                                  <div className="text-xs text-zinc-500">{emp.role}</div>
                              </div>
                              <div className="text-teal-400 font-mono font-bold">{emp.aiPerformanceScore}</div>
                          </div>
                      ))}
                  </div>
              </div>

              <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 relative">
                  {/* Oracle Trigger */}
                  <div className="absolute top-4 right-4">
                      <OracleWidget context={{ moduleId: 'HR', fieldId: 'TrainingModules' }} size="sm" />
                  </div>
                  <h3 className="text-sm font-bold text-zinc-100 mb-4">Training Needs</h3>
                  <div className="space-y-2">
                      <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-xs text-zinc-400">
                          <span className="text-rose-400 font-bold block mb-1">Up-Selling</span>
                          Recommended for 5 F&B Staff members based on recent check averages.
                      </div>
                      <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-xs text-zinc-400">
                          <span className="text-amber-400 font-bold block mb-1">Conflict Resolution</span>
                          Triggered by incident report #inc_002 regarding guest complaint.
                      </div>
                  </div>
              </div>
          </div>

          <div className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 overflow-y-auto">
              <h3 className="text-lg font-light text-zinc-100 mb-6">Recent Reviews</h3>
              <div className="space-y-4">
                  {staffList.slice(0, 5).map(emp => (
                      <div key={emp.principal} onClick={() => setSelectedStaff(emp)} className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl hover:border-zinc-700 transition cursor-pointer">
                          <div className="flex justify-between items-start mb-2">
                              <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-500 font-bold">{emp.fullName[0]}</div>
                                  <div>
                                      <div className="text-sm font-bold text-zinc-200">{emp.fullName}</div>
                                      <div className="text-xs text-zinc-500">{new Date().toLocaleDateString()}</div>
                                  </div>
                              </div>
                              <div className={`px-3 py-1 rounded text-xs font-bold ${
                                  (emp.aiPerformanceScore || 0) > 85 ? 'bg-teal-500/10 text-teal-500' : 'bg-amber-500/10 text-amber-500'
                              }`}>
                                  Score: {emp.aiPerformanceScore}
                              </div>
                          </div>
                          <p className="text-sm text-zinc-400 italic">
                              "{emp.performanceFeedback?.[0] || "Consistent performance observed. No major anomalies detected."}"
                          </p>
                      </div>
                  ))}
              </div>
          </div>
      </div>
  );

  const renderPayroll = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-gradient-to-r from-zinc-900 to-violet-900/10 border border-zinc-800 rounded-2xl p-6 flex justify-between items-center">
        <div>
           <h3 className="text-lg font-light text-zinc-100">Payroll</h3>
           <p className="text-xs text-zinc-500 mt-1">
             Compliance: <span className="text-violet-400 font-bold">Bahrain Labor Law</span> active.
           </p>
        </div>
        <button className="px-5 py-2.5 bg-zinc-100 hover:bg-white text-zinc-900 rounded-xl shadow-lg font-bold text-sm transition">
          Process Run
        </button>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left text-sm text-zinc-400">
          <thead className="bg-zinc-950 text-zinc-500 uppercase text-[10px] tracking-wider font-bold">
            <tr>
              <th className="px-6 py-4">Employee</th>
              <th className="px-6 py-4">Base</th>
              <th className="px-6 py-4">Overtime</th>
              <th className="px-6 py-4 text-violet-400">Tips</th>
              <th className="px-6 py-4">Net Pay</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
             {staffList.map(emp => {
               const projectedBase = 160 * emp.hourlyRate;
               const projectedOT = 5 * emp.hourlyRate * emp.overtimeRate;
               const shareOfTips = currentTotalTips / staffList.length;
               
               return (
                 <tr 
                    key={emp.principal} 
                    className="hover:bg-zinc-900 transition cursor-pointer"
                    onClick={() => setSelectedStaff(emp)}
                 >
                   <td className="px-6 py-4 font-medium text-zinc-200">{emp.fullName}</td>
                   <td className="px-6 py-4">{projectedBase.toFixed(2)}</td>
                   <td className="px-6 py-4 text-teal-500">{projectedOT.toFixed(2)}</td>
                   <td className="px-6 py-4 text-violet-400 font-bold">+{shareOfTips.toFixed(2)}</td>
                   <td className="px-6 py-4 font-bold text-zinc-100">{(projectedBase + projectedOT + shareOfTips).toFixed(2)}</td>
                   <td className="px-6 py-4"><span className="px-2 py-1 bg-zinc-800 rounded text-[10px] text-zinc-400 uppercase font-bold">Draft</span></td>
                 </tr>
               );
             })}
          </tbody>
        </table>
      </div>
    </div>
  );

  // --- NEW: RECRUITMENT ATS (Replacing missing enterprise feature) ---
  const renderRecruitment = () => {
      const stages: Candidate['stage'][] = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'];
      
      return (
          <div className="h-full flex flex-col animate-fadeIn overflow-hidden">
              <div className="flex justify-between items-center mb-6">
                  <div>
                      <h3 className="text-xl font-light text-zinc-100 flex items-center gap-2">
                          <Briefcase className="w-5 h-5 text-violet-500" /> Recruitment Pipeline
                      </h3>
                      <p className="text-xs text-zinc-500 mt-1">AI-Ranked Applicant Tracking System</p>
                  </div>
                  <div className="flex gap-2">
                      <OracleWidget context={{ moduleId: 'HR', fieldId: 'HiringWorkflows' }} />
                      <button className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-900 rounded-lg text-xs font-bold transition flex items-center gap-2">
                          <Plus className="w-4 h-4" /> Post Job
                      </button>
                  </div>
              </div>

              <div className="flex-1 flex gap-4 overflow-x-auto pb-4">
                  {stages.map(stage => (
                      <div 
                        key={stage} 
                        className="flex-1 min-w-[250px] bg-zinc-900/30 border border-zinc-800 rounded-xl flex flex-col h-full"
                        onDragOver={e => e.preventDefault()}
                        onDrop={e => onDrop(e, stage)}
                      >
                          <div className="p-4 border-b border-zinc-800 bg-zinc-950/50 rounded-t-xl flex justify-between items-center">
                              <span className="font-bold text-zinc-400 text-xs uppercase tracking-wider">{stage}</span>
                              <span className="bg-zinc-800 text-zinc-500 text-[10px] px-2 py-0.5 rounded-full">{candidates.filter(c => c.stage === stage).length}</span>
                          </div>
                          <div className="p-3 space-y-3 flex-1 overflow-y-auto">
                              {candidates.filter(c => c.stage === stage).map(c => (
                                  <div 
                                    key={c.id}
                                    draggable 
                                    onDragStart={e => onDragStart(e, c.id)}
                                    className="bg-zinc-950 border border-zinc-800 p-4 rounded-lg cursor-grab active:cursor-grabbing hover:border-violet-500/50 transition group relative"
                                  >
                                      <div className="flex justify-between items-start mb-2">
                                          <span className="font-medium text-zinc-200 text-sm">{c.name}</span>
                                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${c.matchScore > 80 ? 'bg-teal-500/10 text-teal-500' : 'bg-amber-500/10 text-amber-500'}`}>
                                              {c.matchScore}% Match
                                          </span>
                                      </div>
                                      <div className="text-xs text-zinc-500 mb-2">{c.roleApplied}</div>
                                      {c.notes && (
                                          <div className="text-[10px] text-zinc-400 bg-zinc-900 p-2 rounded border border-zinc-800 italic">
                                              "{c.notes}"
                                          </div>
                                      )}
                                      <div className="mt-3 flex justify-between items-center text-[10px] text-zinc-600">
                                          <span>{new Date(c.appliedDate).toLocaleDateString()}</span>
                                          <FileText className="w-3 h-3 hover:text-white cursor-pointer" />
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      );
  };

  // --- NEW: LEARNING MANAGEMENT (Replacing missing enterprise feature) ---
  const renderLearning = () => (
      <div className="h-full flex gap-6 animate-fadeIn">
          {/* Main Course List */}
          <div className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden">
              <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                  <div>
                      <h3 className="text-xl font-light text-zinc-100 flex items-center gap-2">
                          <GraduationCap className="w-5 h-5 text-violet-500" /> Learning Center
                      </h3>
                      <p className="text-xs text-zinc-500 mt-1">AI-Generated Curriculum & Compliance Training</p>
                  </div>
                  <OracleWidget context={{ moduleId: 'HR', fieldId: 'LMS_Curriculum' }} />
              </div>
              <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 gap-4">
                  {modules.map(mod => (
                      <div key={mod.id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition">
                          <div className="flex justify-between items-start mb-4">
                              <div className={`p-2 rounded-lg ${mod.aiGeneratedContent ? 'bg-violet-500/10 text-violet-500' : 'bg-zinc-800 text-zinc-400'}`}>
                                  {mod.aiGeneratedContent ? <Brain className="w-5 h-5" /> : <Book className="w-5 h-5" />}
                              </div>
                              <span className="text-[10px] uppercase font-bold bg-zinc-900 text-zinc-500 px-2 py-1 rounded border border-zinc-800">
                                  {mod.category}
                              </span>
                          </div>
                          <h4 className="text-sm font-bold text-zinc-200 mb-1">{mod.title}</h4>
                          <div className="text-xs text-zinc-500 mb-4">{mod.duration} min • Assigned to {mod.assignedToRoles.length} roles</div>
                          
                          <div className="flex items-center gap-2 text-xs">
                              <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                  <div className="h-full bg-teal-500 rounded-full" style={{width: `${mod.completionRate}%`}}></div>
                              </div>
                              <span className="font-mono text-zinc-400">{mod.completionRate}% Done</span>
                          </div>
                      </div>
                  ))}
                  <div className="border-2 border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center text-zinc-600 hover:border-zinc-600 hover:text-zinc-400 transition cursor-pointer p-8">
                      <Plus className="w-8 h-8 mb-2" />
                      <span className="text-xs font-bold uppercase tracking-wider">Generate New Module</span>
                  </div>
              </div>
          </div>

          {/* Compliance Stats */}
          <div className="w-80 space-y-4">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
                  <h4 className="text-xs text-zinc-500 uppercase font-bold mb-4">Mandatory Compliance</h4>
                  <div className="space-y-4">
                      <div className="flex items-center justify-between">
                          <span className="text-sm text-zinc-300">Food Safety</span>
                          <CheckCircle2 className="w-4 h-4 text-teal-500" />
                      </div>
                      <div className="flex items-center justify-between">
                          <span className="text-sm text-zinc-300">Data Privacy (PDPL)</span>
                          <CheckCircle2 className="w-4 h-4 text-teal-500" />
                      </div>
                      <div className="flex items-center justify-between">
                          <span className="text-sm text-zinc-300">Fire Safety</span>
                          <div className="flex items-center gap-2">
                              <span className="text-[10px] text-amber-500">88%</span>
                              <AlertTriangle className="w-4 h-4 text-amber-500" />
                          </div>
                      </div>
                  </div>
              </div>
              <div className="bg-gradient-to-br from-violet-900/20 to-zinc-900 border border-zinc-800 rounded-2xl p-6">
                  <h4 className="text-xs text-violet-400 uppercase font-bold mb-2 flex items-center gap-2">
                      <Brain className="w-3 h-3" /> Skill Gap Analysis
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                      AI detects a drop in "Upselling" scores across F&B staff. Recommended: Assign 'Wine Pairing 101' module.
                  </p>
                  <button className="w-full py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-xs font-bold transition">
                      Auto-Assign Training
                  </button>
              </div>
          </div>
      </div>
  );

  const renderReports = () => (
      <div className="flex flex-col h-full animate-fadeIn">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 mb-6">
              <h3 className="text-lg font-light text-zinc-100 flex items-center gap-2 mb-6">
                  <FileBarChart className="w-5 h-5 text-violet-500" /> HR & Workforce Reporting
              </h3>
              <div className="flex flex-wrap gap-4 items-end">
                  <div>
                      <label className="text-xs font-bold text-zinc-500 uppercase mb-1 block">Report Type</label>
                      <select 
                          className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-violet-500 w-48"
                          value={reportConfig.type}
                          onChange={(e) => setReportConfig({...reportConfig, type: e.target.value})}
                      >
                          <option>Labor Cost Analysis</option>
                          <option>Attendance & Overtime</option>
                          <option>Performance Reviews</option>
                          <option>Turnover Rate</option>
                      </select>
                  </div>
                  <div>
                      <label className="text-xs font-bold text-zinc-500 uppercase mb-1 block">Period</label>
                      <select 
                          className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-violet-500 w-40"
                          value={reportConfig.range}
                          onChange={(e) => setReportConfig({...reportConfig, range: e.target.value})}
                      >
                          <option>Current Pay Period</option>
                          <option>Last Month</option>
                          <option>YTD</option>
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
                                  <th className="px-6 py-3">Employee</th>
                                  <th className="px-6 py-3">Role</th>
                                  <th className="px-6 py-3">Hours</th>
                                  <th className="px-6 py-3">Cost</th>
                                  <th className="px-6 py-3">AI Score</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-800">
                              {generatedReport.map((row, i) => (
                                  <tr key={i} className="hover:bg-zinc-800/50">
                                      <td className="px-6 py-3 font-medium text-zinc-200">{row.col1}</td>
                                      <td className="px-6 py-3 text-xs">{row.col2}</td>
                                      <td className="px-6 py-3 font-mono">{row.col3}</td>
                                      <td className="px-6 py-3 font-mono">{row.col4}</td>
                                      <td className="px-6 py-3 text-teal-500 font-bold">{row.col5}</td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              </div>
          )}
      </div>
  );

  const renderClockInApp = () => (
    <div className="max-w-md mx-auto bg-black border border-zinc-800 rounded-[3rem] p-6 h-[600px] shadow-2xl relative overflow-hidden flex flex-col">
       <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-zinc-900 rounded-b-xl"></div>
       
       <div className="mt-8 mb-6 flex justify-between items-center">
         <div className="text-xs text-zinc-500 font-medium">10:42 AM</div>
         <div className="flex gap-1">
           <div className="w-3 h-3 bg-zinc-800 rounded-full"></div>
           <div className="w-3 h-3 bg-zinc-800 rounded-full"></div>
         </div>
       </div>

       <div className="flex-1 flex flex-col items-center justify-center space-y-8">
          <div className="w-40 h-40 rounded-full border-2 border-violet-500/20 flex items-center justify-center relative">
             <div className="absolute inset-0 rounded-full border-t-2 border-violet-500 animate-spin"></div>
             <UserCheck className="w-16 h-16 text-violet-500" />
          </div>
          <div className="text-center">
            <h3 className="text-2xl font-light text-white">Ahmed Hassan</h3>
            <p className="text-zinc-500 text-sm mt-1">Staff.F&B.Waiter</p>
          </div>
          
          <button className="w-full py-4 bg-zinc-100 text-zinc-900 rounded-2xl font-bold shadow-lg active:scale-95 transition hover:bg-white">
            Clock In
          </button>
          
          <div className="text-xs text-zinc-600 text-center">
            Verified: <span className="text-teal-500">Singularity Manama</span>
          </div>
       </div>
       
       <button onClick={() => setShowMobileClockIn(false)} className="mt-auto py-3 text-zinc-600 hover:text-white text-xs text-center">
         Close Secure Session
       </button>
    </div>
  );

  if (showMobileClockIn) {
    return (
      <div className="h-full flex items-center justify-center bg-black/90 backdrop-blur z-50">
        {renderClockInApp()}
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col animate-fadeIn bg-zinc-950">
       {/* Unified Header */}
       <div className="h-16 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur flex items-center justify-between px-6">
        <div>
            <h2 className="text-xl font-light text-zinc-100 flex items-center gap-2">
            HR Director
            </h2>
        </div>
        
        <div className="flex items-center gap-4">
            {/* Tabs */}
            <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
            {['Overview', 'Rostering', 'Payroll', 'Performance', 'Recruitment', 'Learning', 'Reports'].map((tab) => (
                <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-4 py-1.5 rounded-md text-xs font-medium transition flex items-center gap-2 ${activeTab === tab ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                {tab === 'Reports' && <FileBarChart className="w-3.5 h-3.5" />}
                {tab}
                </button>
            ))}
            </div>

            {/* Search */}
            <div className="relative" ref={searchRef}>
                <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-500" />
                <input 
                    type="text" 
                    placeholder="Find Staff..." 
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
                                    onClick={() => handleSuggestionClick(item.id)}
                                    className="px-4 py-3 hover:bg-zinc-800 cursor-pointer transition flex items-center gap-3 border-b border-zinc-800/50 last:border-0"
                                >
                                    <User className="w-4 h-4 text-violet-500" />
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

            <button 
            onClick={() => setShowMobileClockIn(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg border border-zinc-800 transition"
            >
            <Smartphone className="w-3 h-3" /> Staff App
            </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'Overview' && renderOverview()}
        {activeTab === 'Payroll' && renderPayroll()}
        {activeTab === 'Rostering' && renderRostering()}
        {activeTab === 'Performance' && renderPerformance()}
        {activeTab === 'Recruitment' && renderRecruitment()}
        {activeTab === 'Learning' && renderLearning()}
        {activeTab === 'Reports' && renderReports()}
      </div>

      {/* Staff Profile Modal */}
      {selectedStaff && (
        <StaffProfileModal 
            employee={selectedStaff} 
            shifts={SHIFTS.filter(s => s.employeeId === selectedStaff.principal)} 
            payrollHistory={PAYROLL_HISTORY.filter(p => p.employeeId === selectedStaff.principal)}
            onClose={() => setSelectedStaff(null)} 
        />
      )}
    </div>
  );
};

const KPICard = ({ title, value, trend, icon, positive = true, inverse = false }: any) => (
  <div className="bg-zinc-900/50 backdrop-blur border border-zinc-800 rounded-xl p-5 relative overflow-hidden group hover:border-zinc-700 transition">
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition">{icon}</div>
    <div className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mb-2">{title}</div>
    <div className="text-2xl font-light text-zinc-100 mb-1">{value}</div>
    <div className={`text-xs font-bold inline-block px-2 py-0.5 rounded ${
      (positive && !inverse) || (!positive && inverse) ? 'bg-teal-500/10 text-teal-500' : 'bg-rose-500/10 text-rose-500'
    }`}>
      {trend}
    </div>
  </div>
);

export default HRDashboard;