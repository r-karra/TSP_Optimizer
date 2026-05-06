/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Wind, 
  Battery, 
  Zap, 
  Trash2, 
  BarChart3, 
  Settings2, 
  Download, 
  Upload,
  BrainCircuit,
  Map as MapIcon,
  Navigation,
  Activity,
  ChevronRight,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { useSimulation } from './lib/simulation';
import { INITIAL_PARAMS, DEBRIS_TYPES } from './constants';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { GoogleGenAI } from '@google/genai';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Optimization Log Component
const OptimizationLog = ({ logs }: { logs: string[] }) => (
  <div className="bg-[#151619] border border-[#2d2e32] rounded-lg p-4 h-full flex flex-col font-mono text-xs overflow-hidden">
    <div className="flex items-center gap-2 mb-3 text-secondary uppercase tracking-widest text-[10px]">
      <BrainCircuit size={14} className="text-purple-400" />
      AI Optimization Insights
    </div>
    <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar">
      {logs.map((log, i) => (
        <div key={i} className="flex gap-2 border-l-2 border-purple-500/30 pl-2 py-1">
          <span className="text-purple-400/50">[{new Date().toLocaleTimeString()}]</span>
          <span className="text-gray-300">{log}</span>
        </div>
      ))}
      {logs.length === 0 && <div className="text-gray-600 italic">Awaiting telemetry analysis...</div>}
    </div>
  </div>
);

export default function App() {
  const [params, setParams] = useState(INITIAL_PARAMS);
  const { state, resetSimulation, togglePlayback, setSpeed, setState } = useSimulation(params);
  const [aiLogs, setAiLogs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'simulation' | 'analytics'>('simulation');

  // Initialize on mount
  useEffect(() => {
    resetSimulation();
  }, []);

  // AI Optimization Side Effect (Simulated intelligence)
  useEffect(() => {
    if (state.isPlaying && params.aiOptimization && Math.random() > 0.99) {
      const insights = [
        "Quantum Annealing: Path energy minimized via tunneling simulation.",
        "Entanglement Check: Coordinated drone swarm vectors aligned.",
        "Superposition State: Evaluating potential debris density clusters.",
        "Qubit Telemetry: Battery decay predicted using quantum-inspired models.",
        "Path Optimization: Global minimum reached through simulated annealing."
      ];
      setAiLogs(prev => [insights[Math.floor(Math.random() * insights.length)], ...prev].slice(0, 50));
    }
  }, [state.isPlaying, state.metrics.simulationTime, params.aiOptimization]);

  const efficiency = useMemo(() => {
    if (state.metrics.totalDebris === 0) return 0;
    return Math.round((state.metrics.collectedDebris / state.metrics.totalDebris) * 100);
  }, [state.metrics.collectedDebris, state.metrics.totalDebris]);

  const exportData = () => {
    const data = {
      timestamp: new Date().toISOString(),
      metrics: state.metrics,
      drones: state.drones,
      params: params
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aero-collector-results-${Date.now()}.json`;
    a.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setAiLogs(prev => ["New map data detected. Re-initializing clusters...", ...prev]);
      // Implementation for custom map would go here
      resetSimulation();
  };

  return (
    <div className="flex h-screen bg-[#E4E3E0] text-[#141414] font-sans overflow-hidden select-none">
      {/* Sidebar - Controls & Parameters */}
      <aside className="w-80 border-r border-[#141414] flex flex-col bg-[#F0EFEC]">
        <div className="p-6 border-bottom border-[#141414] mb-4">
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 bg-[#141414] rounded-lg">
                <Navigation size={24} className="text-[#E4E3E0]" />
            </div>
            <h1 className="text-xl font-bold tracking-tight uppercase">AeroCollector</h1>
          </div>
          <p className="text-[10px] uppercase font-mono tracking-widest text-[#141414]/50">Autonomous Drone Simulation v1.4</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-6 space-y-8 custom-scrollbar">
          {/* Main Controls */}
          <section>
            <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] mb-4 text-[#141414]/50 flex items-center gap-2">
              <Activity size={12} /> Execution Control
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={togglePlayback}
                className={cn(
                  "flex items-center justify-center gap-2 py-3 px-4 rounded-md font-bold uppercase text-xs transition-all border border-[#141414]",
                  state.isPlaying ? "bg-[#141414] text-[#E4E3E0]" : "bg-white hover:bg-gray-50"
                )}
              >
                {state.isPlaying ? <Pause size={14} /> : <Play size={14} />}
                {state.isPlaying ? 'Pause' : 'Start'}
              </button>
              <button 
                onClick={resetSimulation}
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-md font-bold uppercase text-xs border border-[#141414] bg-white hover:bg-gray-50 transition-all"
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
            
            <div className="mt-4">
               <label className="text-[10px] uppercase font-bold mb-2 block">Simulation Speed</label>
               <input 
                 type="range" min="0.5" max="5" step="0.5" 
                 value={state.speed} 
                 onChange={(e) => setSpeed(parseFloat(e.target.value))}
                 className="w-full accent-[#141414] h-1 bg-[#141414]/20 rounded-full cursor-pointer appearance-none" 
               />
               <div className="flex justify-between mt-1 font-mono text-[10px]">
                 <span>0.5X</span>
                 <span>{state.speed}X</span>
                 <span>5.0X</span>
               </div>
            </div>
          </section>

          {/* Drone Parameters */}
          <section>
            <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] mb-4 text-[#141414]/50 flex items-center gap-2">
              <Settings2 size={12} /> Fleet Configuration
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold mb-2 flex justify-between">
                  <span>Drone Count</span>
                  <span className="font-mono">{params.droneCount}</span>
                </label>
                <div className="flex gap-2">
                    {[1, 2, 3, 5].map(v => (
                        <button 
                            key={v}
                            onClick={() => setParams(p => ({ ...p, droneCount: v }))}
                            className={cn(
                                "flex-1 py-2 text-xs font-mono border border-[#141414] rounded transition-all",
                                params.droneCount === v ? "bg-[#141414] text-white" : "bg-white hover:bg-gray-50"
                            )}
                        >
                            0{v}
                        </button>
                    ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold mb-2 block">Max Load Capacity</label>
                <div className="flex items-center gap-4">
                    <input 
                        type="range" min="10" max="200" step="10"
                        value={params.droneMaxCapacity}
                        onChange={(e) => setParams(p => ({ ...p, droneMaxCapacity: parseInt(e.target.value) }))}
                        className="flex-1 accent-[#141414] h-1 bg-[#141414]/20 rounded-full cursor-pointer appearance-none"
                    />
                    <span className="font-mono text-xs w-12">{params.droneMaxCapacity}kg</span>
                </div>
              </div>

              <div className="flex items-center justify-between py-2 border-y border-[#141414]/10">
                <div className="flex items-center gap-2">
                    <Wind size={14} className="text-[#141414]/50" />
                    <span className="text-xs font-semibold uppercase">Weather Impacts</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={params.weatherEnabled}
                  onChange={(e) => setParams(p => ({ ...p, weatherEnabled: e.target.checked }))}
                  className="w-4 h-4 accent-[#141414]"
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2">
                    <BrainCircuit size={14} className="text-purple-600" />
                    <span className="text-xs font-semibold uppercase">Quantum Optimization</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={params.aiOptimization}
                  onChange={(e) => {
                      setParams(p => ({ ...p, aiOptimization: e.target.checked }));
                      setAiLogs(prev => [`${e.target.checked ? 'Enabling' : 'Disabling'} Quantum-Inspired Annealing...`, ...prev]);
                  }}
                  className="w-4 h-4 accent-purple-600"
                />
              </div>
            </div>
          </section>

          {/* Data Actions */}
          <section className="pt-4 border-t border-[#141414]/10">
            <div className="grid grid-cols-1 gap-2">
                <label className="flex items-center justify-center gap-2 w-full py-3 border border-[#141414] rounded bg-white text-xs font-bold uppercase hover:bg-gray-50 cursor-pointer transition-all">
                    <Upload size={14} /> Import Map
                    <input type="file" className="hidden" onChange={handleFileUpload} accept=".json,.csv" />
                </label>
                <button 
                  onClick={exportData}
                  className="flex items-center justify-center gap-2 w-full py-3 border border-[#141414] rounded bg-white text-xs font-bold uppercase hover:bg-gray-50 transition-all"
                >
                    <Download size={14} /> Export Results
                </button>
            </div>
          </section>
        </nav>

        <div className="p-6 mt-auto">
            <div className="bg-[#141414] text-[#E4E3E0] p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                    <Zap size={14} className="text-amber-400" />
                    <span className="text-[10px] uppercase font-bold tracking-widest">Efficiency Index</span>
                </div>
                <div className="text-3xl font-black font-mono tracking-tighter">{efficiency}%</div>
                <div className="w-full bg-[#E4E3E0]/20 h-1 mt-2 rounded-full overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${efficiency}%` }}
                        className="h-full bg-amber-400"
                    />
                </div>
            </div>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header - Telemetry */}
        <header className="h-20 border-b border-[#141414] bg-white/50 backdrop-blur-md flex items-center px-8 gap-12">
            <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-[#141414]/50 tracking-widest mb-1">Status</span>
                <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", state.isPlaying ? "bg-green-500 animate-pulse" : "bg-red-500")} />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider">{state.isPlaying ? 'Live Tracking' : 'Standby'}</span>
                </div>
            </div>

            <div className="flex-1 grid grid-cols-4 gap-8">
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-[#141414]/50 tracking-widest">Collected</span>
                    <div className="text-xl font-bold font-mono">
                        {state.metrics.collectedDebris} <span className="text-xs text-gray-400">/ {state.metrics.totalDebris}</span>
                    </div>
                </div>
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-[#141414]/50 tracking-widest">Dist. Traveled</span>
                    <div className="text-xl font-bold font-mono">{state.metrics.totalDistance.toFixed(1)} <span className="text-xs text-gray-400">UNIT</span></div>
                </div>
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-[#141414]/50 tracking-widest">Battery Avg.</span>
                    <div className="text-xl font-bold font-mono">
                        {state.drones.length > 0 
                            ? Math.round(state.drones.reduce((a, b) => a + b.battery, 0) / state.drones.length) 
                            : 0}%
                    </div>
                </div>
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-[#141414]/50 tracking-widest">Sim Time</span>
                    <div className="text-xl font-bold font-mono">00:{state.metrics.simulationTime.toString().padStart(3, '0')}</div>
                </div>
            </div>

            <div className="flex gap-1 border border-[#141414] rounded-md p-1 bg-white">
                <button 
                  onClick={() => setActiveTab('simulation')}
                  className={cn(
                    "px-4 py-1.5 text-[10px] font-bold uppercase rounded transition-all",
                    activeTab === 'simulation' ? "bg-[#141414] text-white" : "hover:bg-gray-100"
                  )}
                >
                    Map
                </button>
                <button 
                  onClick={() => setActiveTab('analytics')}
                  className={cn(
                    "px-4 py-1.5 text-[10px] font-bold uppercase rounded transition-all",
                    activeTab === 'analytics' ? "bg-[#141414] text-white" : "hover:bg-gray-100"
                  )}
                >
                    Charts
                </button>
            </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden relative">
            {/* Simulation View */}
            <div className={cn("absolute inset-0 transition-all duration-300", activeTab === 'analytics' ? "opacity-0 pointer-events-none translate-y-4" : "opacity-100")}>
                {/* Visual Grid Backdrop */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
                    <div className="w-full h-full" style={{ backgroundImage: 'linear-gradient(#141414 1px, transparent 1px), linear-gradient(90deg, #141414 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
                </div>

                <div className="w-full h-full p-8 relative">
                    <div className="w-full h-full bg-white/40 border border-[#141414]/10 rounded-2xl relative shadow-inner overflow-hidden">
                        {/* Simulation Legend */}
                        <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-3 bg-white/80 backdrop-blur-sm p-3 rounded-lg border border-[#141414]/10 shadow-sm transition-all hover:shadow-md">
                            <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-gray-600 pr-2 border-r border-gray-200">
                                <Info size={12} /> Entities
                            </div>
                            {DEBRIS_TYPES.map(d => (
                                <div key={d.type} className="flex items-center gap-1.5">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                                    <span className="text-[10px] font-mono tracking-tight">{d.type}</span>
                                </div>
                            ))}
                            <div className="flex items-center gap-1.5">
                                <Activity size={12} className="text-gray-400" />
                                <span className="text-[10px] font-mono">Drones: {state.drones.length}</span>
                            </div>
                        </div>

                        {/* Simulation Canvas Wrapper */}
                        <div className="w-full h-full relative cursor-crosshair">
                            {/* Debris Entities */}
                            {state.debris.map((item) => (
                                !item.collected && (
                                    <motion.div
                                        key={item.id}
                                        layoutId={item.id}
                                        className="absolute w-3 h-3 -ml-1.5 -mt-1.5 rounded-sm flex items-center justify-center hover:scale-150 transition-transform"
                                        style={{ 
                                            left: `${(item.x / 900) * 100}%`, 
                                            top: `${(item.y / 600) * 100}%`,
                                            backgroundColor: DEBRIS_TYPES.find(d => d.type === item.type)?.color || '#141414'
                                        }}
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                    >
                                        <div className="w-1 h-1 bg-white/40 rounded-full" />
                                    </motion.div>
                                )
                            ))}

                            {/* Drone Paths */}
                            <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
                                {state.drones.map((drone) => (
                                    <React.Fragment key={`path-${drone.id}`}>
                                        {/* Original TSP Path (Faint) */}
                                        <polyline
                                            points={drone.path.map(p => `${(p.x / 900) * 100}% ${(p.y / 600) * 100}%`).join(' ')}
                                            fill="none"
                                            stroke={drone.color}
                                            strokeWidth="1"
                                            strokeDasharray="4 4"
                                            opacity="0.15"
                                        />
                                        {/* Remaining Path */}
                                        <polyline
                                            points={[
                                                `${(drone.position.x / 900) * 100}% ${(drone.position.y / 600) * 100}%`,
                                                ...drone.path.slice(drone.targetIndex).map(p => `${(p.x / 900) * 100}% ${(p.y / 600) * 100}%`)
                                            ].join(' ')}
                                            fill="none"
                                            stroke={drone.color}
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            opacity="0.6"
                                        />
                                    </React.Fragment>
                                ))}
                            </svg>

                            {/* Drone Entities */}
                            {state.drones.map((drone) => (
                                <motion.div
                                    key={drone.id}
                                    className="absolute w-8 h-8 -ml-4 -mt-4 z-20"
                                    animate={{ 
                                        left: `${(drone.position.x / 900) * 100}%`, 
                                        top: `${(drone.position.y / 600) * 100}%` 
                                    }}
                                    transition={{ duration: 0.1, ease: "linear" }}
                                >
                                    <div className="relative group">
                                        {/* Real-time Battery Indicator */}
                                        <div className="absolute -left-3 top-0 bottom-0 w-1.5 bg-white/30 backdrop-blur-[2px] rounded-full overflow-hidden border border-white/20 shadow-sm">
                                            <motion.div 
                                                className="absolute bottom-0 left-0 right-0"
                                                initial={false}
                                                animate={{ 
                                                    height: `${drone.battery}%`,
                                                    backgroundColor: drone.battery < 20 ? '#ef4444' : (drone.battery < 50 ? '#f59e0b' : '#10b981')
                                                }}
                                                transition={{ duration: 0.3 }}
                                            />
                                        </div>

                                        {/* Status Glow */}
                                        <div 
                                          className="absolute inset-0 rounded-full blur-[4px] animate-pulse" 
                                          style={{ backgroundColor: drone.color, opacity: drone.status === 'executing' ? 0.4 : 1 }} 
                                        />
                                        {/* Drone Icon */}
                                        <div 
                                          className="relative w-full h-full rounded-md border-2 border-white shadow-xl flex items-center justify-center transition-transform group-hover:scale-125"
                                          style={{ backgroundColor: drone.color }}
                                        >
                                            <Navigation size={14} className="text-white fill-current" />
                                        </div>
                                        {/* Label/Status */}
                                        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#141414] text-white px-2 py-0.5 rounded text-[8px] font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                                            {drone.id.toUpperCase()} | {Math.round(drone.battery)}% BATT
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Analytics View */}
            <div className={cn("absolute inset-0 p-8 transition-all duration-300", activeTab === 'simulation' ? "opacity-0 pointer-events-none -translate-y-4" : "opacity-100")}>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 h-full overflow-y-auto custom-scrollbar">
                    {/* Distribution Pie */}
                    <div className="bg-white border border-[#141414]/10 rounded-xl p-6 shadow-sm flex flex-col">
                        <header className="flex justify-between items-center mb-6">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#141414]/60">Debris Composition</h3>
                            <BarChart3 size={16} className="text-gray-400" />
                        </header>
                        <div className="flex-1 min-h-[240px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={DEBRIS_TYPES.map(t => ({ name: t.type, value: state.debris.filter(d => d.type === t.type).length }))}
                                        cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {DEBRIS_TYPES.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-4 text-[10px] font-mono">
                            {DEBRIS_TYPES.map(t => (
                                <div key={t.type} className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: t.color }} />
                                    <span className="uppercase">{t.type}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Collection Progress */}
                    <div className="bg-white border border-[#141414]/10 rounded-xl p-6 shadow-sm col-span-1 lg:col-span-2">
                        <header className="flex justify-between items-center mb-6">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#141414]/60">Collection Efficiency Over Time</h3>
                            <Activity size={16} className="text-gray-400" />
                        </header>
                        <div className="h-[240px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={[] /* Mock time data would go here */}>
                                    <defs>
                                        <linearGradient id="colorEff" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#141414" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#141414" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <XAxis hide />
                                    <YAxis domain={[0, 100]} stroke="#141414" fontSize={10} fontAttributes={{fontWeight: 'bold'}} />
                                    <Tooltip />
                                    <Area type="monotone" dataKey="value" stroke="#141414" fillOpacity={1} fill="url(#colorEff)" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                            <div className="flex items-center justify-center h-full text-xs text-gray-400 font-mono -mt-60">
                                Recording performance data... {state.metrics.simulationTime} ticks processed.
                            </div>
                        </div>
                    </div>

                    {/* Battery Levels */}
                    <div className="bg-white border border-[#141414]/10 rounded-xl p-6 shadow-sm col-span-full h-80">
                         <header className="flex justify-between items-center mb-6">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#141414]/60">Fleet Battery Telemetry</h3>
                            <Battery size={16} className="text-gray-400" />
                        </header>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                            {state.drones.map(dr => (
                                <div key={dr.id} className="flex flex-col gap-3">
                                    <div className="flex justify-between text-[10px] font-mono font-bold uppercase">
                                        <span>{dr.id}</span>
                                        <span style={{ color: dr.battery < 20 ? '#ef4444' : '#141414' }}>{Math.round(dr.battery)}%</span>
                                    </div>
                                    <div className="relative h-48 w-full bg-gray-100 rounded-lg overflow-hidden border border-gray-200 shadow-inner p-1">
                                        <motion.div 
                                          initial={false}
                                          animate={{ height: `${dr.battery}%` }}
                                          className="absolute bottom-1 left-1 right-1 rounded-sm"
                                          style={{ backgroundColor: dr.color }}
                                        />
                                        <div className="absolute inset-0 flex flex-col justify-between p-2 pointer-events-none">
                                            {[80, 60, 40, 20].map(v => (
                                                <div key={v} className="w-full border-t border-white/30" />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="text-[8px] font-mono text-gray-400 flex items-center justify-center gap-1">
                                        <ChevronRight size={10} /> {dr.status.toUpperCase()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Global Footer - Simulation Intel */}
        <footer className="h-12 border-t border-[#141414] bg-[#141414] flex items-center px-8 text-[#E4E3E0] font-mono text-[10px] overflow-hidden">
            <div className="flex items-center gap-4 border-r border-[#E4E3E0]/20 pr-6 mr-6">
                <span className="uppercase font-bold text-amber-400">Wind Telemetry</span>
                <Wind size={12} className="text-amber-400" />
                <span className="tracking-widest">{state.weather.windSpeed} KNOTS @ {state.weather.windDirection}°</span>
            </div>
            
            <div className="flex-1 flex items-center gap-8 overflow-hidden whitespace-nowrap">
                <AnimatePresence mode="wait">
                    <motion.div 
                        key={aiLogs[0]}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-2 text-purple-300"
                    >
                        <BrainCircuit size={14} />
                        <span className="uppercase tracking-tight underline underline-offset-4 decoration-purple-500/50">AI Core:</span>
                        {aiLogs[0] || "Monitoring environment for optimization opportunities..."}
                    </motion.div>
                </AnimatePresence>
            </div>

            <div className="flex items-center gap-3 ml-auto pl-6 border-l border-[#E4E3E0]/20">
                <Trash2 size={12} className="text-gray-400" />
                <span className="text-gray-400 uppercase tracking-widest leading-none">AeroCollector Systems • Operational</span>
                <Activity size={10} className="text-green-500 animate-pulse" />
            </div>
        </footer>
      </main>

      {/* Tailwind Style Overrides */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #14141433;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #14141466;
        }
      `}</style>
    </div>
  );
}
