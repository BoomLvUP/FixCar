"use client";
import React from "react";
import { Bike, Car } from "lucide-react";

export type TransportMode = "moto" | "car";

interface TransportArcSelectorProps {
  isOpen: boolean;
  selectedMode: TransportMode;
  onSelectMode: (mode: TransportMode) => void;
  onClose: () => void;
  roadDistanceKm?: number | null;
  roadDurationMin?: number | null;
}

export default function TransportArcSelector({
  isOpen,
  selectedMode,
  onSelectMode,
  roadDistanceKm,
  roadDurationMin,
}: TransportArcSelectorProps) {
  if (!isOpen) return null;

  // คำนวณเวลาและระยะทางตามประเภทยานพาหนะ (มอเตอร์ไซค์ / รถยนต์)
  const getEtaBadge = () => {
    if (selectedMode === "moto") {
      const motoMin = roadDurationMin ? Math.max(1, Math.round(roadDurationMin * 0.75)) : 4;
      return `${motoMin} นาที`;
    }
    const carMin = roadDurationMin || 6;
    return `${carMin} นาที`;
  };

  return (
    <div className="fixed inset-x-0 bottom-[52px] z-20 flex flex-col items-center pointer-events-none max-w-md mx-auto animate-in fade-in zoom-in-95 duration-200">
      {/* 1. Floating Route ETA Pill Badge */}
      <div className="mb-3 px-4 py-1.5 bg-[#1a73e8] text-white rounded-full shadow-xl shadow-blue-500/30 flex items-center gap-2 pointer-events-auto border border-white/20 animate-bounce">
        {selectedMode === "moto" ? <Bike size={15} /> : <Car size={15} />}
        <span className="text-xs font-black tracking-wide">{getEtaBadge()}</span>
        <span className="text-[10px] text-blue-200">({roadDistanceKm || "1.2"} กม.)</span>
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping ml-0.5" />
      </div>

      {/* 2. Semicircular 2-Mode Arc Selector (มอเตอร์ไซค์ / รถยนต์) */}
      <div className="relative w-64 h-32 overflow-hidden flex items-end justify-center pointer-events-auto">
        {/* Outer White Background Semicircle */}
        <div className="absolute -bottom-32 w-64 h-64 rounded-full bg-white/95 backdrop-blur-2xl shadow-[0_-8px_30px_rgba(0,0,0,0.16)] border border-gray-200/80" />

        {/* Highlighted Blue Half-Sector */}
        {selectedMode === "moto" && (
          <div
            className="absolute -bottom-32 w-64 h-64 rounded-full bg-[#1a73e8] transition-all duration-300"
            style={{
              clipPath: "polygon(50% 50%, 0% 50%, 0% 0%, 50% 0%)",
            }}
          />
        )}
        {selectedMode === "car" && (
          <div
            className="absolute -bottom-32 w-64 h-64 rounded-full bg-[#1a73e8] transition-all duration-300"
            style={{
              clipPath: "polygon(50% 50%, 50% 0%, 100% 0%, 100% 50%)",
            }}
          />
        )}

        {/* Interactive Buttons for the 2 Vehicle Modes */}
        <div className="relative z-10 w-full flex items-center justify-around px-6 pb-11">
          <button
            type="button"
            onClick={() => onSelectMode("moto")}
            className={`w-14 h-14 rounded-full flex flex-col items-center justify-center transition-all active:scale-90 ${
              selectedMode === "moto"
                ? "text-white scale-110 drop-shadow-md"
                : "text-slate-700 hover:text-[#1a73e8]"
            }`}
            title="รถจักรยานยนต์"
          >
            <Bike size={23} className="stroke-[2.5]" />
            <span className="text-[10px] font-black mt-0.5">มอเตอร์ไซค์</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode("car")}
            className={`w-14 h-14 rounded-full flex flex-col items-center justify-center transition-all active:scale-90 ${
              selectedMode === "car"
                ? "text-white scale-110 drop-shadow-md"
                : "text-slate-700 hover:text-[#1a73e8]"
            }`}
            title="รถยนต์"
          >
            <Car size={23} className="stroke-[2.5]" />
            <span className="text-[10px] font-black mt-0.5">รถยนต์</span>
          </button>
        </div>
      </div>
    </div>
  );
}
