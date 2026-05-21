/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal, ArrowLeft, Layers, Volume2, ShieldAlert } from 'lucide-react';

interface PhoneFrameProps {
  children: React.ReactNode;
  toggleBezel: boolean;
  setToggleBezel: (v: boolean) => void;
  openE2EEDevPanel: () => void;
  unresolvedNotificationCount: number;
  lastNotificationText?: string;
  triggerNotificationClick?: () => void;
}

export default function PhoneFrame({
  children,
  toggleBezel,
  setToggleBezel,
  openE2EEDevPanel,
  unresolvedNotificationCount,
  lastNotificationText,
  triggerNotificationClick
}: PhoneFrameProps) {
  const [time, setTime] = useState('03:07');
  const [volAlert, setVolAlert] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = String(now.getUTCHours()).padStart(2, '0');
      const mins = String(now.getUTCMinutes()).padStart(2, '0');
      setTime(`${hrs}:${mins}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (unresolvedNotificationCount > 0 && lastNotificationText) {
      setShowNotification(true);
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [unresolvedNotificationCount, lastNotificationText]);

  const handleNotificationTap = () => {
    setShowNotification(false);
    if (triggerNotificationClick) triggerNotificationClick();
  };

  if (!toggleBezel) {
    // Beautiful edge-to-edge widescreen layout
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
        {/* Widescreen Micro Header */}
        <header className="bg-[#121217]/90 backdrop-blur border-b border-gray-850 px-6 py-3 flex items-center justify-between z-20 sticky top-0">
          <div className="flex items-center gap-3">
            <span className="text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              LinkUp
            </span>
            <span className="px-2 py-0.5 bg-[#121217] text-[10px] uppercase font-mono tracking-widest text-indigo-400 rounded border border-indigo-500/30">
              Widescreen Mode
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setToggleBezel(true)}
              className="flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white bg-[#121217] hover:bg-zinc-800 px-3 py-1.5 rounded-lg border border-zinc-850 transition"
              id="btn_enable_simulator_mode"
            >
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              Switch to Android Bezel
            </button>
            <button
              onClick={openE2EEDevPanel}
              className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-white bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg border border-indigo-500/30 transition font-mono"
              id="btn_trigger_e2ee_panel_wide"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              E2EE Decrypter Details
            </button>
          </div>
        </header>

        {/* Outer content container */}
        <div className="flex-1 flex justify-center items-stretch w-full">
          <div className="w-full max-w-7xl relative">
            {children}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0c0d11] via-[#09090b] to-[#0d0e12] text-zinc-100 flex items-center justify-center p-4 md:p-8 font-sans transition-colors duration-500">
      
      {/* Physical Device Accessories Context (External Floating Utilities) */}
      <div className="absolute top-6 left-6 hidden xl:flex flex-col gap-2.5 max-w-xs bg-[#121217]/95 backdrop-blur border border-zinc-800 p-4 rounded-xl shadow-2xl z-10">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 font-mono">LinkUp Control Hub</h4>
        <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
          This container simulates a high-end Android mobile environment natively. Use sidebar buttons to experience simulated volume shifts.
        </p>
        <button
          onClick={() => setToggleBezel(false)}
          className="mt-2 w-full flex items-center justify-center gap-1.5 text-xs text-zinc-200 hover:text-white bg-[#1a1b22] hover:bg-zinc-800 px-3 py-2 rounded-lg border border-zinc-850 transition font-medium"
          id="btn_wide_layout_on"
        >
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          Toggle Responsive Widescreen
        </button>
        <button
          onClick={openE2EEDevPanel}
          className="w-full flex items-center justify-center gap-1.5 text-xs text-indigo-400 font-mono bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/20 px-3 py-2 rounded-lg transition"
          id="btn_trigger_e2ee_panel_side"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          Show Crypto Inspector
        </button>
      </div>

      {/* Main Physical Phone Model Container wrapper */}
      <div className="relative group/device">
        
        {/* Physical Volume Buttons Left */}
        <div className="absolute top-[120px] -left-1.5 w-1.5 h-12 bg-zinc-800 hover:bg-indigo-400 active:scale-x-150 rounded-l cursor-pointer transition-all z-20" 
             onClick={() => { setVolAlert(true); setTimeout(() => setVolAlert(false), 2000); }} 
             title="Volume Up" />
        <div className="absolute top-[180px] -left-1.5 w-1.5 h-12 bg-zinc-800 hover:bg-indigo-400 active:scale-x-150 rounded-l cursor-pointer transition-all z-20"
             onClick={() => { setVolAlert(true); setTimeout(() => setVolAlert(false), 2000); }}
             title="Volume Down" />
        
        {/* Physical Power Button Right */}
        <div className="absolute top-[140px] -right-1.5 w-1.5 h-14 bg-zinc-700 hover:bg-purple-400 rounded-r cursor-pointer transition-all z-20"
             onClick={() => setToggleBezel(false)}
             title="Toggle View Mode" />

        {/* Vol alert UI popup */}
        {volAlert && (
          <div className="absolute top-36 left-4 bg-black/95 text-white rounded-lg p-2.5 border border-zinc-800 text-[10px] flex items-center gap-2 z-50 shadow-2xl animate-fade-in font-mono">
            <Volume2 className="w-3.5 h-3.5 text-indigo-400 animate-bounce" />
            <span>Volume: [ ████████░░ ] 80%</span>
          </div>
        )}

        {/* Elegant Outer Phone Frame Bezel */}
        <div className="w-[375px] h-[780px] bg-[#09090b] rounded-[44px] p-3 shadow-[0_0_0_8px_#121217,0_25px_50px_-12px_rgba(0,0,0,0.85)] border-4 border-zinc-800 flex flex-col items-stretch overflow-hidden relative">
          
          {/* Simulated Premium Glass Gleam Shadow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 pointer-events-none rounded-[40px] z-[40]" />

          {/* Android Notch / Glowing Punch-Hole Camera */}
          <div className="absolute top-5 left-1/2 transform -translate-x-1/2 w-28 h-5.5 bg-black rounded-full z-50 flex items-center justify-between px-3.5 border border-zinc-800/40">
            <span className="w-2 h-2 rounded-full bg-neutral-900 border border-indigo-500/50 shadow-[0_0_8px_rgba(99,102,241,0.3)] animate-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-950" />
          </div>

          {/* Android Interactive Notification Banner Drawer Dropin */}
          {showNotification && lastNotificationText && (
            <div 
              onClick={handleNotificationTap}
              className="absolute top-14 left-4 right-4 bg-[#121217]/95 backdrop-blur-xl border border-indigo-500/40 rounded-2xl p-3.5 text-xs shadow-2xl z-[100] cursor-pointer hover:bg-zinc-800/95 transition-all transform translate-y-0 animate-bounce flex items-start gap-2.5"
            >
              <div className="p-1.5 bg-indigo-500/20 text-indigo-400 rounded-lg shrink-0">
                <ShieldAlert className="w-4 h-4 animate-spin" />
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="flex justify-between items-center text-[10px] text-zinc-450 font-semibold uppercase tracking-wider font-mono">
                  <span>LinkUp Alert</span>
                  <span>Now</span>
                </div>
                <p className="text-zinc-200 mt-1 font-medium line-clamp-2 leading-snug">
                  {lastNotificationText}
                </p>
              </div>
            </div>
          )}

          {/* Android System Top Status Bar */}
          <div className="h-8 shrink-0 flex items-center justify-between px-6 text-[11px] font-semibold text-zinc-250 font-mono z-40 select-none bg-[#09090b]">
            <span className="tracking-tight text-zinc-300 font-medium select-none">{time}</span>
            <div className="flex items-center gap-1.5">
              <Signal className="w-3.5 h-3.5 text-zinc-350" />
              <Wifi className="w-3.5 h-3.5 text-zinc-350" />
              <div className="flex items-center gap-0.5">
                <Battery className="w-4 h-4 text-zinc-350" />
                <span className="text-[9px]">98%</span>
              </div>
            </div>
          </div>

          {/* The Actual Screen Content Container viewport */}
          <div className="flex-1 bg-[#07080a] overflow-hidden flex flex-col relative rounded-b-[28px] border-b border-zinc-800/50">
            {children}
          </div>

          {/* Standard Curved Interactive Nav Indicator pill home button (Android Gesture bar) */}
          <div className="h-4 shrink-0 flex justify-center items-center bg-[#09090b] z-40">
            <span className="w-24 h-1 bg-zinc-700 rounded-full hover:bg-zinc-500 active:scale-y-150 transition-all cursor-pointer" 
                  onClick={() => setToggleBezel(false)}
                  title="Switch Mode" />
          </div>

        </div>
      </div>
    </div>
  );
}
