"use client";
import React from "react";
import { Bike, Car, User, ChevronDown } from "lucide-react";

export type TransportMode = "walk" | "moto" | "car";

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
  onClose,
  roadDistanceKm,
  roadDurationMin,
}: TransportArcSelectorProps) {
  if (!isOpen) return null;

  // คำนวณเวลาและระยะทางตามโหมดการเดินทาง
  const getEtaBadge = () => {
    const km = roadDistanceKm || 1.2;
    if (selectedMode === "walk") {
      const walkMin = Math.round(km * 12) || 15;
      return `${walkMin} Mins`;
    }
    if (selectedMode === "moto") {
      const motoMin = roadDurationMin ? Math.max(2, Math.round(roadDurationMin * 0.7)) : 4;
      return `${motoMin} Mins`;
    }
    // car
    const carMin = roadDurationMin || 6;
    return `${carMin} Mins`;
  };

  return (
    <div className="fixed inset-x-0 bottom-[52px] z-20 flex flex-col items-center pointer-events-none max-w-md mx-auto animate-in fade-in zoom-in-95 duration-200">
      {/* 1. Floating Route ETA Pill Badge (สไตล์ [ 🚶 03 Mins ... ] ในภาพเรฟเฟอเรนซ์) */}
      <div className="mb-3 px-4 py-1.5 bg-[#1a73e8] text-white rounded-full shadow-xl shadow-blue-500/30 flex items-center gap-2 pointer-events-auto border border-white/20 animate-bounce">
        {selectedMode === "walk" && <User size={15} />}
        {selectedMode === "moto" && <Bike size={15} />}
        {selectedMode === "car" && <Car size={15} />}
        <span className="text-xs font-black tracking-wide">{getEtaBadge()}</span>
        <span className="text-[10px] text-blue-200">({roadDistanceKm || "1.2"} km)</span>
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping ml-0.5" />
      </div>

      {/* 2. Semicircular Fan / Arc Wedge Container (เหมือนภาพ Screen 2 & Screen 4 เป๊ะ) */}
      <div className="relative w-72 h-36 overflow-hidden flex items-end justify-center pointer-events-auto">
        {/* Outer White Glow Background Circle */}
        <div className="absolute -bottom-36 w-72 h-72 rounded-full bg-white/95 backdrop-blur-2xl shadow-[0_-8px_30px_rgba(0,0,0,0.16)] border border-gray-200/80" />

        {/* Highlighted Blue Sector (Fan Wedge) based on active mode */}
        {selectedMode === "walk" && (
          <div
            className="absolute -bottom-36 w-72 h-72 rounded-full bg-[#1a73e8] transition-all duration-300"
            style={{
              clipPath: "polygon(50% 50%, 33% 0%, 67% 0%)",
            }}
          />
        )}
        {selectedMode === "moto" && (
          <div
            className="absolute -bottom-36 w-72 h-72 rounded-full bg-[#1a73e8] transition-all duration-300"
            style={{
              clipPath: "polygon(50% 50%, 0% 50%, 0% 0%, 33% 0%)",
            }}
          />
        )}
        {selectedMode === "car" && (
          <div
            className="absolute -bottom-36 w-72 h-72 rounded-full bg-[#1a73e8] transition-all duration-300"
            style={{
              clipPath: "polygon(50% 50%, 67% 0%, 100% 0%, 100% 50%)",
            }}
          />
        )}

        {/* Interactive Buttons for the 3 Modes */}
        <div className="relative z-10 w-full flex items-center justify-around px-4 pb-14">
          {/* Mode 1: Motorcycle (Left) */}
          <button
            onClick={() => onSelectMode("moto")}
            className={`w-12 h-12 rounded-full flex flex-col items-center justify-center transition-all active:scale-90 ${
              selectedMode === "moto"
                ? "text-white scale-110 drop-shadow-md"
                : "text-slate-700 hover:text-[#1a73e8]"
            }`}
            title="ช่างมอเตอร์ไซค์ด่วน"
          >
            <Bike size={22} className="stroke-[2.5]" />
            <span className="text-[9px] font-black mt-0.5">มอเตอร์ไซค์</span>
          </button>

          {/* Mode 2: Walking / Inspection (Center) */}
          <button
            onClick={() => onSelectMode("walk")}
            className={`w-12 h-12 rounded-full flex flex-col items-center justify-center transition-all active:scale-90 -mt-3 ${
              selectedMode === "walk"
                ? "text-white scale-110 drop-shadow-md"
                : "text-slate-700 hover:text-[#1a73e8]"
            }`}
            title="เดินเท้า / สำรวจ"
          >
            <User size={23} className="stroke-[2.5]" />
            <span className="text-[9px] font-black mt-0.5">เดินเท้า</span>
          </button>

          {/* Mode 3: Car / Mobile Bay (Right) */}
          <button
            onClick={() => onSelectMode("car")}
            className={`w-12 h-12 rounded-full flex flex-col items-center justify-center transition-all active:scale-90 ${
              selectedMode === "car"
                ? "text-white scale-110 drop-shadow-md"
                : "text-slate-700 hover:text-[#1a73e8]"
            }`}
            title="รถยนต์ / รถยกช่างใหญ่"
          >
            <Car size={22} className="stroke-[2.5]" />
            <span className="text-[9px] font-black mt-0.5">รถยนต์</span>
          </button>
        </div>
      </div>
    </div>
  );
}
