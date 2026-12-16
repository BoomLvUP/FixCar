"use client";
import { Compass, Bookmark, Plus, Settings, ChevronUp, ChevronDown, AlertTriangle, Sparkles, Car, X } from "lucide-react";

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
    <nav className="fixed bottom-0 inset-x-0 z-30 w-full bg-white/95 backdrop-blur-xl border-t border-gray-200/70 px-3 py-1.5 shadow-[0_-6px_25px_rgba(0,0,0,0.08)]">
      <div className="w-full max-w-xl mx-auto flex items-center justify-around">
      {/* 1. Explore (แผนที่) */}
      <button
        onClick={() => onTabChange("map")}
        className={`flex-1 flex flex-col items-center gap-0.5 py-1 px-1 transition-all active:scale-95 ${
          activeTab === "map"
            ? "text-[#1a73e8] font-black"
            : "text-gray-400 hover:text-gray-700 font-bold"
        }`}
      >
        <div className={`p-1 rounded-full ${activeTab === "map" ? "bg-blue-50" : ""}`}>
          <Compass size={20} className={activeTab === "map" ? "fill-[#1a73e8]/20 stroke-[2.5]" : ""} />
        </div>
        <span className="text-[10px]">Explore</span>
      </button>

      {/* 2. Save (บันทึก) */}
      <button
        onClick={() => onTabChange("saved")}
        className={`flex-1 flex flex-col items-center gap-0.5 py-1 px-1 transition-all active:scale-95 relative ${
          activeTab === "saved"
            ? "text-[#1a73e8] font-black"
            : "text-gray-400 hover:text-gray-700 font-bold"
        }`}
      >
        <div className={`p-1 rounded-full ${activeTab === "saved" ? "bg-blue-50" : ""}`}>
          <Bookmark size={20} className={activeTab === "saved" ? "fill-[#1a73e8]/20 stroke-[2.5]" : ""} />
        </div>
        <span className="text-[10px]">Save</span>
        {savedCount > 0 && (
          <span className="absolute top-0.5 right-3 w-4 h-4 rounded-full bg-[#1a73e8] text-white text-[9px] font-black flex items-center justify-center">
            {savedCount}
          </span>
        )}
      </button>

      {/* 3. Center Elevated Action Button (ปุ่มวงกลม Dispatch / Cancel สไตล์ภาพ @siren.uix) */}
      <div className="flex-1 flex flex-col items-center -mt-6">
        <button
          type="button"
          onClick={() => {
            if (isCancelMode) {
              if (onCancelNavigation) {
                onCancelNavigation();
              } else if (onToggleArc) {
                onToggleArc();
              }
            } else {
              if (onToggleArc) {
                onToggleArc();
              } else {
                onTabChange("center_action");
              }
            }
          }}
          className={`w-13 h-13 rounded-full active:scale-90 transition-all duration-300 flex items-center justify-center text-white ring-4 ring-white ${
            isCancelMode
              ? "bg-slate-950 hover:bg-slate-800 shadow-[0_8px_20px_rgba(15,23,42,0.5)]"
              : "bg-[#1a73e8] hover:bg-[#1557b0] shadow-[0_8px_20px_rgba(26,115,232,0.45)]"
          }`}
          title={isCancelMode ? "ยกเลิกการนำทาง" : "เลือกประเภทช่าง/พาหนะ"}
        >
          {isCancelMode ? (
            <X size={24} className="stroke-[3]" />
          ) : (
            <ChevronUp size={24} className="stroke-[3]" />
          )}
        </button>
        <span className={`text-[10px] font-black mt-1 ${isCancelMode ? "text-rose-600 font-extrabold" : "text-slate-700"}`}>
          {isCancelMode ? "Cancel" : "Dispatch"}
        </span>
      </div>

      {/* 4. My Car / Maintenance (รถของฉัน & บันทึกซ่อม) */}
      <button
        onClick={() => onTabChange("mycar")}
        className={`flex-1 flex flex-col items-center gap-0.5 py-1 px-1 transition-all active:scale-95 ${
          activeTab === "mycar"
            ? "text-[#1a73e8] font-black"
            : "text-gray-400 hover:text-gray-700 font-bold"
        }`}
      >
        <div className={`p-1 rounded-full ${activeTab === "mycar" ? "bg-blue-50" : ""}`}>
          <Car size={20} className={activeTab === "mycar" ? "stroke-[2.5]" : ""} />
        </div>
        <span className="text-[10px]">My Car</span>
      </button>

      {/* 5. Setting / SOS (การตั้งค่า / ฉุกเฉิน) */}
      <button
        onClick={() => onTabChange("sos")}
        className={`flex-1 flex flex-col items-center gap-0.5 py-1 px-1 transition-all active:scale-95 ${
          activeTab === "sos"
            ? "text-red-600 font-black"
            : "text-gray-400 hover:text-red-600 font-bold"
        }`}
      >
        <div className={`p-1 rounded-full relative ${activeTab === "sos" ? "bg-red-50" : ""}`}>
          <AlertTriangle size={20} className={activeTab === "sos" ? "text-red-600 stroke-[2.5]" : ""} />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        </div>
        <span className="text-[10px]">SOS</span>
      </button>
      </div>
    </nav>
  );
}
