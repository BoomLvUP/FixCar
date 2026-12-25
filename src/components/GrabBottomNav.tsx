"use client";
import { Compass, Bookmark, Navigation, AlertTriangle, Car, X } from "lucide-react";

export type NavTab = "map" | "saved" | "center_action" | "add" | "settings" | "sos" | "ai" | "mycar";

interface GoogleMapsBottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  isArcOpen?: boolean;
  isNavigating?: boolean;
  onToggleArc?: () => void;
  onCancelNavigation?: () => void;
  savedCount?: number;
}

export default function GrabBottomNav({
  activeTab,
  onTabChange,
  isArcOpen = false,
  isNavigating = false,
  onToggleArc,
  onCancelNavigation,
  savedCount = 0,
}: GoogleMapsBottomNavProps) {
  const isCancelMode = isNavigating || isArcOpen;

  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 w-full bg-white/95 backdrop-blur-2xl border-t border-slate-200/80 px-2 pt-1.5 pb-2 shadow-[0_-8px_30px_rgba(15,23,42,0.08)]">
      <div className="w-full max-w-xl mx-auto flex items-center justify-around">
        {/* 1. สำรวจแผนที่ */}
        <button
          type="button"
          onClick={() => onTabChange("map")}
          className={`flex-1 flex flex-col items-center gap-0.5 py-1 px-1 rounded-2xl transition-all active:scale-95 ${
            activeTab === "map"
              ? "text-[#1a73e8] font-black"
              : "text-slate-500 hover:text-slate-800 font-semibold"
          }`}
        >
          <div
            className={`px-3 py-1 rounded-full transition-colors ${
              activeTab === "map" ? "bg-blue-100/80" : ""
            }`}
          >
            <Compass
              size={20}
              className={activeTab === "map" ? "fill-[#1a73e8]/20 stroke-[2.4]" : "stroke-[2]"}
            />
          </div>
          <span className="text-[10.5px] leading-tight">แผนที่</span>
        </button>

        {/* 2. บันทึกไว้ / อู่ใกล้ฉัน */}
        <button
          type="button"
          onClick={() => onTabChange("saved")}
          className={`flex-1 flex flex-col items-center gap-0.5 py-1 px-1 rounded-2xl transition-all active:scale-95 relative ${
            activeTab === "saved"
              ? "text-[#1a73e8] font-black"
              : "text-slate-500 hover:text-slate-800 font-semibold"
          }`}
        >
          <div
            className={`px-3 py-1 rounded-full transition-colors relative ${
              activeTab === "saved" ? "bg-blue-100/80" : ""
            }`}
          >
            <Bookmark
              size={20}
              className={activeTab === "saved" ? "fill-[#1a73e8]/20 stroke-[2.4]" : "stroke-[2]"}
            />
            {savedCount > 0 && (
              <span className="absolute -top-1 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center shadow-xs">
                {savedCount}
              </span>
            )}
          </div>
          <span className="text-[10.5px] leading-tight">บันทึกไว้</span>
        </button>

        {/* 3. ปุ่มกลาง: นำทางด่วน / ยกเลิกการนำทาง */}
        <div className="flex-1 flex flex-col items-center -mt-6">
          <button
            type="button"
            onClick={() => {
              if (isCancelMode) {
                if (onCancelNavigation) onCancelNavigation();
                else if (onToggleArc) onToggleArc();
              } else {
                if (onToggleArc) onToggleArc();
                else onTabChange("center_action");
              }
            }}
            className={`w-13 h-13 rounded-full active:scale-90 transition-all duration-300 flex items-center justify-center text-white ring-4 ring-white ${
              isCancelMode
                ? "bg-rose-600 hover:bg-rose-700 shadow-[0_8px_22px_rgba(225,29,72,0.45)]"
                : "bg-gradient-to-tr from-[#1a73e8] to-indigo-600 hover:from-[#1557b0] hover:to-indigo-700 shadow-[0_8px_22px_rgba(26,115,232,0.45)]"
            }`}
            title={isCancelMode ? "ยกเลิกการนำทาง" : "เลือกยานพาหนะและนำทาง"}
          >
            {isCancelMode ? (
              <X size={23} className="stroke-[2.8]" />
            ) : (
              <Navigation size={21} className="fill-white" />
            )}
          </button>
          <span
            className={`text-[10.5px] font-black mt-1 leading-tight ${
              isCancelMode ? "text-rose-600" : "text-slate-700"
            }`}
          >
            {isCancelMode ? "หยุดนำทาง" : "โหมดนำทาง"}
          </span>
        </div>

        {/* 4. รถของฉัน & ประวัติซ่อม */}
        <button
          type="button"
          onClick={() => onTabChange("mycar")}
          className={`flex-1 flex flex-col items-center gap-0.5 py-1 px-1 rounded-2xl transition-all active:scale-95 ${
            activeTab === "mycar"
              ? "text-[#1a73e8] font-black"
              : "text-slate-500 hover:text-slate-800 font-semibold"
          }`}
        >
          <div
            className={`px-3 py-1 rounded-full transition-colors ${
              activeTab === "mycar" ? "bg-blue-100/80" : ""
            }`}
          >
            <Car size={20} className={activeTab === "mycar" ? "stroke-[2.4]" : "stroke-[2]"} />
          </div>
          <span className="text-[10.5px] leading-tight">รถของฉัน</span>
        </button>

        {/* 5. ฉุกเฉิน SOS */}
        <button
          type="button"
          onClick={() => onTabChange("sos")}
          className={`flex-1 flex flex-col items-center gap-0.5 py-1 px-1 rounded-2xl transition-all active:scale-95 ${
            activeTab === "sos"
              ? "text-rose-600 font-black"
              : "text-slate-500 hover:text-rose-600 font-semibold"
          }`}
        >
          <div
            className={`px-3 py-1 rounded-full relative transition-colors ${
              activeTab === "sos" ? "bg-rose-100/80" : ""
            }`}
          >
            <AlertTriangle
              size={20}
              className={activeTab === "sos" ? "text-rose-600 stroke-[2.4]" : "stroke-[2]"}
            />
            <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          </div>
          <span className="text-[10.5px] leading-tight">ฉุกเฉิน SOS</span>
        </button>
      </div>
    </nav>
  );
}
