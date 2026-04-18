/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { MusicPlayer } from "./components/MusicPlayer";
import { SnakeGame } from "./components/SnakeGame";
import { Terminal, Database, Shield, Zap, Cpu, Wifi, Activity, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

export default function App() {
  const [logs, setLogs] = useState<string[]>([]);
  const [bootTime] = useState(new Date().toISOString());

  useEffect(() => {
    const messages = [
      "0x00: BOOT_SEQUENCE_LOADED",
      "0x01: KERNEL_INTEGRITY_CHECK... [OK]",
      "0x02: ENABLING_GLITCH_DAMPENERS",
      "0x03: MOUNTING_VOID_DRIVE_C:",
      "0x04: SYNCING_NEURAL_NODES",
      "0x05: SNAKE_PROTOCOL_V1_INIT",
      "0x06: STANDBY_FOR_OPERATOR...",
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < messages.length) {
        setLogs(prev => [...prev, `LOG_${i.toString().padStart(2, "0")} >> ${messages[i]}`].slice(-12));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white selection:bg-neon-magenta selection:text-white scanlines overflow-hidden flex flex-col font-terminal">
      {/* Global Overlays */}
      <div className="static-noise opacity-5 pointer-events-none z-[999]" />
      
      {/* Top Header Rail */}
      <header className="border-b-4 border-white/10 bg-black/80 backdrop-blur-md p-6 flex flex-col sm:flex-row justify-between items-center z-50 gap-4">
        <div className="flex items-center gap-6">
          <div className="bg-neon-cyan p-2 shadow-[4px_4px_0_#ff00ff]">
            <Cpu className="text-black" size={32} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight glitch-text" data-text="NEON_SYNAPSE">
              NEON_SYNAPSE
            </h1>
            <div className="flex gap-4 text-[10px] text-neon-cyan/80 uppercase tracking-[2px] mt-1 font-mono">
              <span className="flex items-center gap-1"><Wifi size={12} className="text-neon-cyan" /> UPLINK: STABLE</span>
              <span className="flex items-center gap-1"><Shield size={12} className="text-neon-magenta" /> ENCRYPTION: 256-BIT</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-row sm:flex-col items-center sm:items-end font-mono text-[9px] gap-4 sm:gap-1">
          <div className="text-neon-magenta uppercase tracking-widest flex items-center gap-2 bg-neon-magenta/10 px-2 py-0.5 border border-neon-magenta/20">
            <Zap size={10} className="animate-pulse" /> LATENCY: 0.004ms
          </div>
          <div className="text-white/40 uppercase">NODE: ASIA-PACIFIC-7</div>
        </div>
      </header>

      {/* Main OS Area */}
      <main className="flex-1 flex flex-col lg:flex-row p-6 gap-8 overflow-hidden relative">
        {/* Left Sidebar: Control Rack */}
        <aside className="w-full lg:w-72 flex flex-col gap-6">
          <div className="bg-white/5 border-2 border-white/10 p-5 space-y-4 relative">
            <div className="flex items-center justify-between text-neon-cyan mb-2">
              <div className="flex items-center gap-2">
                <Terminal size={14} />
                <span className="text-[10px] font-black uppercase tracking-[3px]">COMM_LOGS</span>
              </div>
              <Activity size={12} className="animate-pulse" />
            </div>
            <div className="h-56 lg:h-[400px] font-mono text-[11px] space-y-1.5 overflow-hidden opacity-90 border-t border-white/5 pt-3">
              {logs.map((log, i) => (
                <motion.div 
                  key={i}
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="whitespace-nowrap flex gap-2"
                >
                  <span className="text-white/20 select-none">[{i.toString().padStart(2, "0")}]</span>
                  <span className={i % 3 === 0 ? "text-neon-cyan" : "text-neon-magenta"}>{log}</span>
                </motion.div>
              ))}
              <motion.div 
                animate={{ opacity: [0, 1] }} 
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="w-2 h-4 bg-neon-cyan inline-block align-middle ml-1 shadow-[0_0_8px_#00f3ff]"
              />
            </div>
            <div className="absolute bottom-2 right-2 text-[8px] text-white/10 uppercase italic">Encrypted_Packet_Stream</div>
          </div>

          <div className="flex-1 border-2 border-white/5 p-5 relative overflow-hidden bg-white/5 shadow-inner">
            <div className="absolute -top-4 -right-4 p-2 opacity-5 rotate-12">
              <Database size={120} />
            </div>
            <div className="flex items-center gap-2 mb-6">
              <AlertCircle size={14} className="text-neon-magenta" />
               <h4 className="text-[10px] text-white/60 font-black uppercase tracking-[2px]">Resource_Monitor</h4>
            </div>
            <div className="space-y-6">
              {[
                { label: "CORES", value: 89, color: "bg-neon-cyan" },
                { label: "MEM_P", value: 42, color: "bg-neon-magenta" },
                { label: "VOID", value: 76, color: "bg-neon-green" },
              ].map((stat, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-[10px] uppercase font-bold">
                    <span>{stat.label}_ALLOC</span>
                    <span className={stat.value > 80 ? "text-neon-magenta animate-pulse" : ""}>{stat.value}.00%</span>
                  </div>
                  <div className="h-1.5 bg-black border border-white/10">
                    <motion.div 
                      className={`h-full ${stat.color} shadow-[0_0_10px_currentColor]`}
                      initial={{ width: 0 }}
                      animate={{ width: `${stat.value}%` }}
                      transition={{ delay: i * 0.2, duration: 1.5, ease: "circOut" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Center: The Core Interface */}
        <section className="flex-1 flex items-center justify-center min-h-[500px] relative">
          <div className="absolute inset-0 border-[20px] border-white/5 pointer-events-none" />
          <SnakeGame />
        </section>

        {/* Right Sidebar: Audio & Comms */}
        <aside className="w-full lg:w-80 flex flex-col gap-6">
          <div className="flex items-center gap-3 mb-2">
             <div className="h-4 w-1 bg-neon-magenta" />
             <span className="text-[11px] text-neon-magenta font-black uppercase tracking-[5px]">Neural_Link</span>
          </div>
          
          <MusicPlayer />

          <div className="border-2 border-white/10 bg-black p-5 flex-1 relative flex flex-col">
             <div className="flex items-center justify-between mb-6">
               <div className="flex items-center gap-2">
                 <div className="w-2 h-2 bg-neon-green shadow-[0_0_8px_#39ff14] crt-flicker" />
                 <span className="text-[10px] font-black uppercase tracking-[2px] text-white/50">WAVE_SCANNER</span>
               </div>
               <span className="text-[8px] font-mono text-neon-cyan opacity-50">FREQ: 2.4GHz</span>
             </div>
             
             {/* Audio Spectrogram */}
             <div className="flex items-end justify-between h-40 gap-1.5 px-1 flex-1">
               {[...Array(30)].map((_, i) => (
                 <motion.div
                   key={i}
                   className="bg-neon-cyan/30 w-full relative"
                   animate={{ 
                     height: [`${15 + Math.random() * 30}%`, `${40 + Math.random() * 60}%`, `${20 + Math.random() * 20}%`] 
                   }}
                   transition={{ 
                     duration: 0.3 + Math.random() * 0.4, 
                     repeat: Infinity,
                     ease: "easeInOut"
                   }}
                 >
                   <div className="absolute top-0 left-0 w-full h-[2px] bg-neon-cyan" />
                 </motion.div>
               ))}
             </div>

             <div className="mt-6 flex justify-between space-x-2">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex-1 h-8 border border-white/10 flex items-center justify-center">
                    <div className={`w-3 h-0.5 ${i === 1 ? 'bg-neon-magenta' : 'bg-white/10'}`} />
                  </div>
                ))}
             </div>
          </div>

          <div className="p-5 bg-neon-magenta/5 border-2 border-neon-magenta/20 text-[10px] font-terminal text-white/60 leading-relaxed uppercase relative">
            <div className="absolute -top-2 left-4 bg-black px-2 text-neon-magenta text-[8px] font-black tracking-widest">ALERT</div>
            <p>CRITICAL: SYNC_LOCK_FAILURE. Neural feedback loop detected in Sector 7. Operator must maintain high rhythmic precision to avoid cognitive desync.</p>
          </div>
        </aside>
      </main>

      {/* Footer Status Rail */}
      <footer className="h-10 border-t-2 border-white/10 bg-black flex items-center px-6 justify-between font-mono text-[9px] uppercase tracking-[4px] relative z-[1001]">
        <div className="flex gap-8">
          <span className="text-neon-cyan flex items-center gap-2"><div className="w-1.5 h-1.5 bg-neon-cyan" /> SITE: CORE_ZERO</span>
          <span className="text-neon-magenta flex items-center gap-2"><div className="w-1.5 h-1.5 bg-neon-magenta animate-pulse" /> LINK: ESTABLISHED</span>
        </div>
        <div className="hidden sm:flex gap-8">
          <span className="text-white/30">BOOT: {bootTime}</span>
          <motion.span 
            className="font-black"
            animate={{ color: ["#fff", "#ff00ff", "#fff"] }}
            transition={{ duration: 0.2, repeat: Infinity, repeatDelay: 4 }}
          >
            v1.0.4-PROTO
          </motion.span>
        </div>
      </footer>
    </div>
  );
}
