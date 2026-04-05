
import React, { useState, useEffect, useRef } from 'react';
import { SystemAnomaly, systemBus } from '../../services/systemBridge';
import { 
  AlertCircle, CheckCircle, X, Terminal, 
  Play, Pause, RefreshCw, Zap, ServerCrash, ShieldAlert
} from 'lucide-react';

const SuggestionBox: React.FC = () => {
  const [anomalies, setAnomalies] = useState<SystemAnomaly[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [logFeed, setLogFeed] = useState<string[]>([]);

  useEffect(() => {
    // Listener for Anomalies (Errors/Improvements)
    const handleAnomaly = (anomaly: SystemAnomaly) => {
        if (!isMonitoring) return;
        setAnomalies(prev => [anomaly, ...prev]);
        setLogFeed(prev => [`[ALERT] ${anomaly.module}: ${anomaly.content}`, ...prev.slice(0, 9)]);
    };

    // Listener for General Logs (just for the feed banner)
    const handleLog = (log: any) => {
        if (!isMonitoring) return;
        setLogFeed(prev => [`${log.module} > ${log.action}`, ...prev.slice(0, 9)]);
    };

    systemBus.on('anomaly', handleAnomaly);
    systemBus.on('log', handleLog);

    return () => {
        systemBus.off('anomaly', handleAnomaly);
        systemBus.off('log', handleLog);
    };
  }, [isMonitoring]);

  const handleResolve = (id: string) => {
      setAnomalies(prev => prev.filter(a => a.id !== id));
  };

  const getPriorityStyles = (p: string) => {
      switch(p) {
          case 'Critical': return 'border-rose-500 bg-rose-500/10 text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.2)] animate-pulse';
          case 'High': return 'border-rose-500/50 bg-rose-500/5 text-rose-400';
          case 'Medium': return 'border-amber-500/50 bg-amber-500/5 text-amber-400';
          default: return 'border-zinc-700 bg-zinc-800 text-zinc-400';
      }
  };

  return (
    <div className="h-full flex flex-col bg-zinc-950 animate-fadeIn">
      {/* Header */}
      <div className="h-16 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur flex items-center justify-between px-6 z-10">
        <div>
          <h2 className="text-xl font-light text-zinc-100 flex items-center gap-2">
            System Diagnostics <span className="text-zinc-600 text-sm font-normal">| Live System Feed</span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 mr-2 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isMonitoring ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                {isMonitoring ? 'Watchdog Active' : 'Monitoring Paused'}
            </span>
            <button 
                onClick={() => setIsMonitoring(!isMonitoring)}
                className={`p-2 rounded-lg border transition ${isMonitoring ? 'bg-zinc-900 border-zinc-800 text-zinc-400' : 'bg-emerald-600 border-emerald-500 text-white'}`}
            >
                {isMonitoring ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
        </div>
      </div>

      {/* Live Activity Stream Banner */}
      <div className="bg-black border-b border-zinc-800 h-32 p-4 font-mono text-xs overflow-hidden relative">
          <div className="absolute top-2 right-2 text-zinc-600 flex items-center gap-1">
              <Terminal className="w-3 h-3" /> System Kernel Stream
          </div>
          <div className="space-y-1 opacity-90">
              {logFeed.map((log, i) => (
                  <div key={i} className={`truncate ${log.includes('[ALERT]') ? 'text-rose-500 font-bold' : 'text-zinc-500'}`}>
                      <span className="text-zinc-700 mr-2">root@sys:</span> {log}
                  </div>
              ))}
          </div>
          <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-black to-transparent"></div>
      </div>

      {/* Main Content: Error Cards */}
      <div className="flex-1 p-6 overflow-y-auto">
          {anomalies.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-zinc-600 opacity-50">
                  <ShieldAlert className="w-16 h-16 mb-4" />
                  <p>System Nominal. No active errors detected.</p>
              </div>
          ) : (
              <div className="max-w-5xl mx-auto space-y-4">
                  {anomalies.map(anomaly => (
                      <div 
                        key={anomaly.id} 
                        className={`bg-zinc-900/80 border rounded-xl p-5 transition flex gap-4 ${getPriorityStyles(anomaly.priority)}`}
                      >
                          {/* Icon */}
                          <div className="flex flex-col items-center gap-2 min-w-[60px] pt-1">
                              {anomaly.priority === 'Critical' || anomaly.priority === 'High' ? (
                                  <ServerCrash className="w-8 h-8" />
                              ) : (
                                  <AlertCircle className="w-8 h-8" />
                              )}
                          </div>

                          {/* Content */}
                          <div className="flex-1">
                              <div className="flex justify-between items-start mb-2">
                                  <div className="flex items-center gap-2">
                                      <span className="font-bold text-sm uppercase tracking-wider">{anomaly.module} ERROR</span>
                                      <span className="text-xs opacity-70">• {new Date(anomaly.timestamp).toLocaleTimeString()}</span>
                                  </div>
                                  <div className="text-[10px] uppercase font-bold border px-2 py-0.5 rounded opacity-80 border-current">
                                      {anomaly.priority}
                                  </div>
                              </div>
                              
                              <h3 className="text-lg font-bold mb-1">{anomaly.content}</h3>
                              <p className="text-xs opacity-80 font-mono bg-black/20 p-2 rounded mb-2">
                                  {anomaly.technicalDetails || "No stack trace available."}
                              </p>

                              <div className="text-[10px] opacity-60 flex items-center gap-1">
                                  Detected by: <strong>{anomaly.source}</strong>
                              </div>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-col justify-center gap-2 border-l border-white/10 pl-4">
                              <button 
                                  onClick={() => handleResolve(anomaly.id)}
                                  className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold transition whitespace-nowrap"
                              >
                                  <RefreshCw className="w-3 h-3" /> Execute Protocol
                              </button>
                              <button 
                                  onClick={() => handleResolve(anomaly.id)}
                                  className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-lg text-xs font-bold transition whitespace-nowrap opacity-60 hover:opacity-100"
                              >
                                  <X className="w-3 h-3" /> Dismiss
                              </button>
                          </div>
                      </div>
                  ))}
              </div>
          )}
      </div>
    </div>
  );
};

export default SuggestionBox;
