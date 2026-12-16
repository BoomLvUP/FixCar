"use client";
import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, Sparkles, Navigation, ShieldCheck, Zap, FastForward } from "lucide-react";

interface GameSplashScreenProps {
  onComplete: () => void;
  isOpen: boolean;
}

export default function GameSplashScreen({ onComplete, isOpen }: GameSplashScreenProps) {
  const [rpm, setRpm] = useState(0);
  const [progress, setProgress] = useState(0);
  const [headlightsOn, setHeadlightsOn] = useState(false);
  const [statusText, setStatusText] = useState("STARTING FIXCAR SYSTEM...");
  const [isMuted, setIsMuted] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const audioCtxRef = useRef<any>(null);

  // Play synthesized engine rev sound via Web Audio API (0 external assets needed!)
  const playEngineSound = () => {
    if (isMuted || typeof window === "undefined") return;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // Starter motor sound (clicks)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(150, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 1.2);
      filter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 2.4);

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(45, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 1.2); // Rev to redline
      osc.frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 2.4); // Settle down

      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 2.5);
    } catch (e) {
      // Audio autoplay policy fallback
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    // Step 1: Headlights turn on at 300ms
    const timer1 = setTimeout(() => {
      setHeadlightsOn(true);
      playEngineSound();
    }, 300);

    // Step 2: Rev engine and increase progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        const next = prev + 3;
        // Calculate RPM curve: spikes up then settles
        if (next < 60) {
          setRpm(Math.round((next / 60) * 8200)); // Up to 8200 RPM redline!
        } else {
          setRpm(Math.round(8200 - ((next - 60) / 40) * 6200)); // Settles at 2000 RPM idle
        }

        if (next === 25) setStatusText("SCANNING ROAD EMERGENCY MECHANICS...");
        if (next === 55) setStatusText("SYNCING 60+ REAL SHOPS IN UBON AREA...");
        if (next === 85) setStatusText("AI DIAGNOSTIC ENGINE READY // ALL SYSTEMS GO!");

        return next;
      });
    }, 45);

    // Step 3: Auto finish at 2.6s
    const timerDone = setTimeout(() => {
      onComplete();
    }, 2800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timerDone);
      clearInterval(interval);
      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.close();
        } catch (e) {}
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Calculate needle rotation: 0 RPM = -120deg, 8000 RPM = +120deg
  const needleRotation = -120 + (Math.min(rpm, 8000) / 8000) * 240;

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#070b13] text-white flex flex-col justify-between p-6 md:p-10 select-none overflow-hidden animate-in fade-in duration-300">
      {/* Background Cyber Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293d15_1px,transparent_1px),linear-gradient(to_bottom,#1f293d15_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Top Bar: Sound toggle & Skip */}
      <div className="relative z-20 w-full max-w-3xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase font-mono">
            SYSTEM BOOT // V2.4
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMuted((m) => !m)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 active:scale-95 transition"
            title={isMuted ? "เปิดเสียง" : "ปิดเสียง"}
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <button
            onClick={onComplete}
            className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-black text-slate-200 active:scale-95 transition flex items-center gap-1"
          >
            <span>ข้าม</span>
            <FastForward size={13} />
          </button>
        </div>
      </div>

      {/* Centerpiece: Headlights Beams & Tachometer */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto space-y-6">
        {/* Headlights Strobe Cones */}
        <div className="relative w-72 h-16 flex justify-between items-center px-6">
          <div
            className={`w-16 h-8 rounded-full transition-all duration-700 relative ${
              headlightsOn
                ? "bg-cyan-400 shadow-[0_0_60px_#38bdf8,0_0_120px_#0284c7] scale-110"
                : "bg-slate-800 scale-95"
            }`}
          >
            {headlightsOn && (
              <div className="absolute inset-0 bg-white rounded-full blur-[2px] animate-pulse" />
            )}
          </div>

          {/* Car Logo Center */}
          <div className="flex flex-col items-center">
            <span className="text-xl font-black italic tracking-tighter bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              FIXCAR
            </span>
            <span className="text-[9px] font-bold tracking-widest text-slate-400 uppercase">
              RESCUE EDITION
            </span>
          </div>

          <div
            className={`w-16 h-8 rounded-full transition-all duration-700 relative ${
              headlightsOn
                ? "bg-cyan-400 shadow-[0_0_60px_#38bdf8,0_0_120px_#0284c7] scale-110"
                : "bg-slate-800 scale-95"
            }`}
          >
            {headlightsOn && (
              <div className="absolute inset-0 bg-white rounded-full blur-[2px] animate-pulse" />
            )}
          </div>
        </div>

        {/* Tachometer (Speedometer & RPM Dial) */}
        <div className="relative w-56 h-56 rounded-full border-4 border-slate-800/80 bg-gradient-to-b from-slate-900 to-slate-950 flex items-center justify-center shadow-[0_0_50px_rgba(26,115,232,0.25)]">
          {/* Circular Redline indicator */}
          <div className="absolute inset-2 rounded-full border-2 border-dashed border-slate-700/60" />
          <div className="absolute top-4 right-10 text-[10px] font-black text-rose-500 tracking-wider">
            REDLINE 8K
          </div>

          {/* Gauge Needle */}
          <div
            className="absolute w-1 h-24 bg-gradient-to-t from-transparent via-amber-400 to-rose-500 origin-bottom transition-transform duration-75 rounded-full shadow-[0_0_10px_#f43f5e]"
            style={{
              bottom: "50%",
              transform: `rotate(${needleRotation}deg)`,
            }}
          />

          {/* Dial Center Cap */}
          <div className="relative z-10 w-24 h-24 rounded-full bg-slate-900 border-2 border-slate-700 flex flex-col items-center justify-center text-center shadow-lg">
            <span className="text-2xl font-black font-mono tracking-tight text-white">
              {rpm.toLocaleString()}
            </span>
            <span className="text-[9px] font-bold text-[#38bdf8] uppercase tracking-wider">
              RPM
            </span>
          </div>
        </div>

        {/* Radar Pulse Scan Line */}
        <div className="text-center space-y-1 w-full max-w-xs">
          <div className="text-[11px] font-mono text-[#38bdf8] font-bold tracking-wide truncate h-4">
            {statusText}
          </div>
          <p className="text-[10px] text-slate-400">ระบบเรดาร์ค้นหาอู่ซ่อมและช่างฉุกเฉิน 24 ชม.</p>
        </div>
      </div>

      {/* Bottom: Progress Bar & Ready Button */}
      <div className="relative z-20 w-full max-w-md mx-auto space-y-3 pb-2">
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] font-mono font-bold text-slate-400">
            <span>DIAGNOSTIC CALIBRATION</span>
            <span className="text-amber-400">{progress}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden border border-slate-700/50">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 transition-all duration-75 rounded-full shadow-[0_0_10px_#06b6d4]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <button
          onClick={onComplete}
          className="w-full py-3 bg-gradient-to-r from-[#1a73e8] to-blue-600 hover:from-blue-600 hover:to-indigo-600 text-white font-black text-xs rounded-2xl shadow-xl shadow-blue-500/30 active:scale-98 transition flex items-center justify-center gap-2 border border-blue-400/30 tracking-wider"
        >
          <Zap size={15} className="fill-amber-300 text-amber-300" />
          <span>START ENGINE // เริ่มต้นใช้งาน</span>
        </button>
      </div>
    </div>
  );
}
