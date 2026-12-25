"use client";
import { useState, useEffect } from "react";
import { ShieldCheck, MapPin, PhoneCall } from "lucide-react";

interface GameSplashScreenProps {
  onComplete: () => void;
  isOpen: boolean;
}

export default function GameSplashScreen({ onComplete, isOpen }: GameSplashScreenProps) {
  const [progress, setProgress] = useState(15);

  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : prev + 8));
    }, 80);

    const timerDone = setTimeout(() => {
      onComplete();
    }, 1350);

    return () => {
      clearInterval(interval);
      clearTimeout(timerDone);
    };
  }, [isOpen, onComplete]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-slate-950 text-white flex flex-col items-center justify-center p-6 select-none animate-in fade-in duration-200">
      <div className="max-w-sm w-full flex flex-col items-center text-center space-y-5">
        {/* Official Brand App Icon */}
        <img
          src="/icons/fixcar-logo.svg"
          alt="FixCar Official Logo"
          className="w-20 h-20 rounded-[22px] shadow-2xl border border-white/15"
        />

        <div className="space-y-1.5">
          <h1 className="text-2xl font-black tracking-tight text-white">FixCar</h1>
          <p className="text-xs font-semibold text-slate-300">
            ระบบค้นหาอู่ซ่อมรถ วิเคราะห์อาการเสีย และช่วยเหลือฉุกเฉิน 24 ชั่วโมง
          </p>
          <p className="text-[11px] text-slate-400">
            พื้นที่ให้บริการ: มหาวิทยาลัยอุบลราชธานี – อ.วารินชำราบ
          </p>
        </div>

        {/* Clean Progress Bar */}
        <div className="w-56 space-y-2 pt-1">
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1a73e8] rounded-full transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-center gap-4 text-[10px] text-slate-400 font-medium">
            <span className="inline-flex items-center gap-1">
              <MapPin size={11} className="text-blue-400" /> พิกัดอู่ตรวจสอบแล้ว
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck size={11} className="text-emerald-400" /> ข้อมูลมาตรฐาน
            </span>
            <span className="inline-flex items-center gap-1">
              <PhoneCall size={11} className="text-rose-400" /> SOS 24 ชม.
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="text-[11px] font-bold text-slate-400 hover:text-white transition pt-1"
        >
          เข้าใช้งานทันที →
        </button>
      </div>
    </div>
  );
}
