
import React, { useState, useEffect, useRef } from 'react';
import { systemBus, SystemLog, SystemPerformance } from '../../services/systemBridge';
import { Pause, Play, Trash2, Terminal, Activity, Cpu, Network } from 'lucide-react';

const TerminalView: React.FC = () => {
  const [lines, setLines] = useState<SystemLog[]>([]);
  const [metrics, setMetrics] = useState<SystemPerformance>({ cpu: 0, memory: 0, network: 0, requests: 0, uptime: 0 });
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const handleLog = (log: SystemLog) => {
        if (isPaused) return;
        setLines(prev => {
            const newLines = [...prev, log];
            if (newLines.length > 150) newLines.shift(); // Memory management
            return newLines;
        });
    };

    const handlePerf = (perf: SystemPerformance) => {
        setMetrics(perf);
    };

    systemBus.on('log', handleLog);
    systemBus.on('performance', handlePerf);
    
    return () => {
        systemBus.off('log', handleLog);
        systemBus.off('performance', handlePerf);
    };
  }, [isPaused]);

  useEffect(() => {
    if (scrollRef.current && !isPaused) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, isPaused]);

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'SUCCESS': return 'text-emerald-500';
          case 'WARNING': return 'text-amber-500';
          case 'ERROR': return 'text-rose-500 font-bold';
          default: return 'text-zinc-400';
      }
  };

  const formatUptime = (seconds: number) => {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 animate-fadeIn">
        <div className="w-full max-w-6xl h-[85vh] bg-[#0d0d0d] rounded-xl shadow-2xl border border-zinc-800 flex flex-col overflow-hidden font-mono text-sm relative">
            
            {/* Header / Toolbar */}
            <div className="bg-[#1a1a1a] h-10 flex items-center justify-between px-4 border-b border-zinc-800/50">
                <div className="flex items-center gap-4">
                    <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
                        <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
                        <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
                    </div>
                    <div className="text-zinc-500 text-xs flex items-center gap-2">
                        <Terminal className="w-3 h-3" />
                        root@singularity-os:~/core/live_stream
                    </div>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setIsPaused(!isPaused)} 
                        className={`p-1.5 rounded hover:bg-zinc-800 transition ${isPaused ? 'text-amber-500' : 'text-zinc-400'}`}
                        title={isPaused ? "Resume Stream" : "Pause Stream"}
                    >
                        {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    </button>
                    <button 
                        onClick={() => setLines([])} 
                        className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-rose-500 transition"
                        title="Clear Buffer"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Matrix / Log Stream */}
            <div 
                ref={scrollRef}
                className="flex-1 bg-black/95 p-4 overflow-y-auto space-y-1 scrollbar-hide font-mono text-xs md:text-sm"
            >
                {lines.length === 0 && (
                    <div className="text-zinc-600 italic mt-4 ml-2">Connecting to Kernel Bus...</div>
                )}
                
                {lines.map((log) => (
                    <div key={log.id} className="flex gap-3 hover:bg-zinc-900/30 p-0.5 rounded leading-tight font-mono">
                        <span className="text-zinc-600 min-w-[140px] hidden md:inline-block">
                            {log.timestamp.replace('T', ' ').substring(0, 19)}
                        </span>
                        <span className="text-violet-400 font-bold min-w-[80px] text-right md:text-left">
                            [{log.module}]
                        </span>
                        <span className="text-zinc-300 flex-1 break-all">
                            <span className="text-zinc-500 mr-2">{log.source} ➜</span>
                            <span className={log.status === 'ERROR' ? 'text-rose-400' : 'text-zinc-200'}>
                                {log.action} {log.details ? `- ${log.details}` : ''}
                            </span>
                        </span>
                        <span className="min-w-[150px] text-right flex items-center justify-end gap-3">
                            {log.cost && <span className="text-emerald-500">BHD {log.cost.toFixed(2)}</span>}
                            <span className={`${getStatusColor(log.status)} w-16 text-right`}>
                                {log.latency}ms
                            </span>
                        </span>
                    </div>
                ))}

                {/* Active Cursor Line */}
                {!isPaused && (
                    <div className="flex items-center gap-2 mt-2 pl-1 animate-pulse">
                        <span className="text-emerald-500">➜</span>
                        <span className="bg-zinc-500 w-2.5 h-5 block"></span>
                    </div>
                )}
            </div>

            {/* Live Performance Footer */}
            <div className="h-8 bg-[#1a1a1a] border-t border-zinc-800 flex items-center justify-between px-4 text-[10px] text-zinc-400">
                <div className="flex gap-6">
                    <div className="flex items-center gap-2 w-24">
                        <Cpu className="w-3 h-3 text-zinc-500" />
                        <span className={metrics.cpu > 80 ? 'text-rose-500 font-bold' : ''}>CPU: {metrics.cpu}%</span>
                    </div>
                    <div className="flex items-center gap-2 w-24">
                        <Activity className="w-3 h-3 text-zinc-500" />
                        <span className={metrics.memory > 80 ? 'text-amber-500' : ''}>MEM: {metrics.memory}%</span>
                    </div>
                    <div className="flex items-center gap-2 w-28">
                        <Network className="w-3 h-3 text-zinc-500" />
                        <span>NET: {metrics.network} Mbps</span>
                    </div>
                    <div className="hidden md:block text-zinc-600">
                        Threads: {Math.floor(metrics.requests / 2)} | Load: {metrics.requests} req/s
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>System Active</span>
                    <span className="text-zinc-600 border-l border-zinc-700 pl-2 ml-2">UP: {formatUptime(metrics.uptime)}</span>
                </div>
            </div>
        </div>
    </div>
  );
};

export default TerminalView;
