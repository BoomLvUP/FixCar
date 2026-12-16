"use client";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { ShopItem } from "@/data/realShops";

// ฟังก์ชันสร้างไอคอนเสายิม Pokémon GO แบบ 3D Hologram เพรียวบาง สวยล้ำระดับเกม AAA และไม่บังแผนที่
function createPokemonGymSpireIcon(shop: ShopItem, isSelected: boolean) {
  const isEV = shop.name?.toLowerCase().includes("ev") || shop.category === "EV";
  const isBattery =
    shop.name?.includes("แบต") ||
    shop.name?.includes("ไดนาโม") ||
    shop.category === "แบตเตอรี่";
  const isTire =
    shop.name?.includes("ยาง") ||
    shop.category === "ยาง";
  const isMoto =
    shop.name?.includes("มอเตอร์") ||
    shop.name?.includes("มอไซค์") ||
    shop.name?.includes("จักรยานยนต์") ||
    shop.name?.includes("สกูตเตอร์") ||
    shop.category === "จักรยานยนต์";

  // โทนสียิมตามธาตุ/ประเภทช่างแบบนีออน 3 มิติ
  let bgGradient = "from-blue-500 via-indigo-600 to-cyan-400";
  let iconEmoji = "🔧";
  let beamColor = "rgba(56, 189, 248, 0.9)";
  let ringColor = "rgba(56, 189, 248, 0.7)";
  let glowColor = "rgba(59, 130, 246, 0.5)";

  if (isEV) {
    bgGradient = "from-emerald-400 via-teal-500 to-green-300";
    iconEmoji = "⚡";
    beamColor = "rgba(52, 211, 153, 0.9)";
    ringColor = "rgba(52, 211, 153, 0.7)";
    glowColor = "rgba(16, 185, 129, 0.5)";
  } else if (isBattery) {
    bgGradient = "from-amber-400 via-orange-500 to-yellow-300";
    iconEmoji = "🔋";
    beamColor = "rgba(251, 191, 36, 0.9)";
    ringColor = "rgba(251, 191, 36, 0.7)";
    glowColor = "rgba(245, 158, 11, 0.5)";
  } else if (isTire) {
    bgGradient = "from-rose-500 via-red-500 to-amber-300";
    iconEmoji = "🛞";
    beamColor = "rgba(244, 63, 94, 0.9)";
    ringColor = "rgba(244, 63, 94, 0.7)";
    glowColor = "rgba(225, 29, 72, 0.5)";
  } else if (isMoto) {
    bgGradient = "from-indigo-500 via-purple-600 to-pink-400";
    iconEmoji = "🛵";
    beamColor = "rgba(129, 140, 248, 0.9)";
    ringColor = "rgba(129, 140, 248, 0.7)";
    glowColor = "rgba(99, 102, 241, 0.5)";
  }

  const iconAsset = getShopIconAsset(shop.category, shop.name);

  // กรณีเป็นอู่ที่กำลังถูกเลือก (Active Gym Raid Mode): เสาขยายใหญ่ + วงแหวนหมุนรอบ + ลำแสงพุ่งขึ้นฟ้า
  if (isSelected) {
    const html = `
      <div class="relative select-none cursor-pointer flex flex-col items-center -translate-x-1/2 -translate-y-full">
        <!-- 1. ป้ายชื่อยิมลอย overhead สไตล์ Glassmorphism สีทองอร่าม -->
        <div class="mb-2 px-3 py-1 bg-slate-950/95 backdrop-blur-md text-white rounded-full shadow-2xl border-2 border-amber-400/80 flex items-center gap-1.5 whitespace-nowrap z-30 animate-bounce" style="animation-iteration-count: 2; box-shadow: 0 8px 25px rgba(245, 158, 11, 0.4);">
          <span class="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
          <span class="text-[11px] font-black">${shop.name}</span>
          <span class="text-[10px] text-amber-300 font-bold bg-amber-500/20 px-1.5 py-0.2 rounded-md">★ ${shop.rating_avg || "4.8"}</span>
        </div>

        <!-- 2. วงแหวนพลังงานโฮโลแกรมหมุน 3 มิติรอบตัวคริสตัล (PokéStop Orbital Ring) -->
        <div class="relative flex items-center justify-center">
          <div class="pokestop-energy-ring" style="border-color: rgba(251, 191, 36, 0.85); width: 44px; height: 44px;"></div>
          
          <!-- ตัวคริสตัลยอดเสายิม 3D พร้อมภาพไอคอน AI -->
          <div class="relative w-10 h-10 rounded-xl rotate-45 border-2 border-white shadow-2xl ring-4 ring-amber-400 overflow-hidden flex items-center justify-center transition-transform scale-110 bg-white" style="box-shadow: 0 0 20px ${glowColor};">
            <img src="${iconAsset}" alt="${shop.category}" class="w-full h-full object-cover -rotate-45 scale-125" />
          </div>
        </div>

        <!-- 3. ลำแสงเลเซอร์เชื่อมต่อลงสู่พื้นดิน (Energy Laser Spire) -->
        <div class="w-1.5 h-6 bg-gradient-to-b from-white via-amber-300 to-transparent -mt-1 shadow-lg"></div>

        <!-- 4. คลื่นพลังงานที่ฐานเสาบนพื้นถนน -->
        <div class="gym-spire-ground" style="border-color: rgba(245, 158, 11, 0.9); width: 28px; height: 14px;"></div>
      </div>
    `;
    return L.divIcon({
      html: html,
      className: "selected-gym-spire",
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
  }

  // กรณีปกติ (Slender 3D Spire: เพรียวบาง สวยหรูสไตล์ PokéStop ไม่บังถนน 100%)
  const html = `
    <div class="relative select-none cursor-pointer group flex flex-col items-center -translate-x-1/2 -translate-y-full hover:scale-125 transition-transform duration-200">
      <!-- 1. คริสตัลยอดเสา 3 มิติทรงเพชร (24px) พร้อมรูปภาพไอคอน 3D AI -->
      <div class="relative flex items-center justify-center">
        <div class="pokestop-energy-ring" style="border-color: ${ringColor};"></div>
        
        <div class="gym-spire-crystal relative w-[24px] h-[24px] rounded-lg border-[1.5px] border-white shadow-md overflow-hidden bg-white flex items-center justify-center" style="box-shadow: 0 4px 12px ${glowColor};">
          <img src="${iconAsset}" alt="${shop.category}" class="w-full h-full object-cover -rotate-45 scale-125" />
        </div>
      </div>

      <!-- 2. ก้านลำแสงเลเซอร์นีออนโปร่งแสง 1.5px (มองทะลุเห็นถนนด้านหลังได้ชัดเจน) -->
      <div class="gym-spire-laser -mt-0.5" style="box-shadow: 0 0 6px ${beamColor};"></div>

      <!-- 3. วงแหวนคลื่นพลังงานที่พื้นถนน (ขนาด 20px เล็กกะทัดรัด ไม่บดบังทางแยก) -->
      <div class="gym-spire-ground" style="border-color: ${ringColor};"></div>

      <!-- 4. ป้ายชื่อร้านลอยบนยอดเสา (แสดงเมื่อ Hover หรือสัมผัส เพื่อไม่ให้แผนที่ซ้อนทับกัน) -->
      <div class="absolute -top-7 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none px-2.5 py-0.5 bg-slate-950/95 backdrop-blur-md text-white text-[10px] font-black rounded-full whitespace-nowrap shadow-2xl border border-amber-400/70 flex items-center gap-1.5 z-30 scale-90 group-hover:scale-100">
        <span>${shop.name}</span>
        <span class="text-amber-300 font-bold">★${shop.rating_avg || "4.8"}</span>
      </div>

      <!-- 5. ป้ายคะแนนดาวขนาดจิ๋วแนบตัวพิน ไม่บดบังทาง (Mini Star Rating) -->
      <div class="absolute -bottom-1.5 px-1.5 py-0.2 bg-slate-900/85 backdrop-blur-xs text-[8px] font-black text-amber-300 rounded-full border border-white/20 shadow-xs flex items-center gap-0.5 pointer-events-none">
        <span>★</span><span>${shop.rating_avg || "4.8"}</span>
      </div>
    </div>
  `;

  return L.divIcon({
    html: html,
    className: "pokemon-gym-spire",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

// ไอคอนตำแหน่งของฉัน พร้อมลำแสงบอกทิศทาง (Directional Flashlight Beam สไตล์ Google Maps ในภาพ)
const userLocationIcon = L.divIcon({
  html: `
    <div class="relative flex items-center justify-center select-none pointer-events-none -translate-x-1/2 -translate-y-1/2">
      <!-- ลำแสงรูปพัดบอกทิศทาง (Directional Field of View Fan) -->
      <div class="absolute -top-12 w-20 h-14 pointer-events-none" style="background: radial-gradient(circle at 50% 100%, rgba(26, 115, 232, 0.45) 0%, rgba(26, 115, 232, 0.12) 55%, transparent 75%); clip-path: polygon(50% 100%, 0% 0%, 100% 0%);"></div>
      
      <!-- วงแหวนสัญญาณกะพริบ (Soft Radar Ping) -->
      <span class="absolute w-9 h-9 rounded-full bg-[#1a73e8]/20 animate-ping"></span>
      <span class="absolute w-6 h-6 rounded-full bg-[#1a73e8]/25 shadow-sm"></span>
      
      <!-- จุดแกนกลางสีน้ำเงิน Google Blue พร้อมขอบขาวเงา -->
      <span class="relative w-4 h-4 rounded-full bg-[#1a73e8] border-[2.5px] border-white shadow-[0_2px_10px_rgba(26,115,232,0.7)] flex items-center justify-center">
        <span class="w-1 h-1 rounded-full bg-white"></span>
      </span>
    </div>
  `,
  className: "google-user-location-marker",
  iconSize: [0, 0],
  iconAnchor: [0, 0],
});

// ไอคอนเรดาร์ค้นหาช่าง (สไตล์เรดาร์)
const radarLocationIcon = L.divIcon({
  html: `
    <div class="relative flex items-center justify-center select-none pointer-events-none -translate-x-1/2 -translate-y-1/2">
      <div class="absolute rounded-full border border-[#1a73e8]/60 bg-[#1a73e8]/15 radar-circle-1 pointer-events-none"></div>
      <div class="absolute rounded-full border border-[#1a73e8]/60 bg-[#1a73e8]/15 radar-circle-2 pointer-events-none"></div>
      <div class="absolute rounded-full border border-[#1a73e8]/60 bg-[#1a73e8]/15 radar-circle-3 pointer-events-none"></div>
      <div class="relative w-7 h-7 bg-[#1a73e8] border-2 border-white rounded-full shadow-2xl ring-4 ring-blue-300/60 flex items-center justify-center z-10">
        <span class="w-2.5 h-2.5 bg-white rounded-full"></span>
      </div>
    </div>
  `,
  className: "user-radar-marker",
  iconSize: [0, 0],
  iconAnchor: [0, 0],
});

// ป้ายชื่อลอยเหนือหมุดสไตล์ Google Maps (Floating Name Pill)
function createPillLabelIcon(text: string, isOrigin: boolean = false) {
  const dotColor = isOrigin ? "bg-[#1a73e8]" : "bg-red-500";
  return L.divIcon({
    html: `
      <div class="relative -translate-x-1/2 -translate-y-9 px-3 py-1 bg-white/95 backdrop-blur-md rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.14)] border border-gray-100 flex items-center gap-1.5 whitespace-nowrap text-[11px] font-black text-gray-800 pointer-events-none">
        <span class="w-2 h-2 rounded-full ${dotColor}"></span>
        <span class="truncate max-w-[130px]">${text}</span>
      </div>
    `,
    className: "floating-pill-label",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

// ฟังก์ชันดึงรูปภาพไอคอน 3D AI Generated ตามประเภทอู่ซ่อม
function getShopIconAsset(category: string, name?: string) {
  const isEV = name?.toLowerCase().includes("ev") || category === "EV";
  const isBattery = name?.includes("แบต") || name?.includes("ไดนาโม") || category === "แบตเตอรี่";
  const isTire = name?.includes("ยาง") || category === "ยาง";
  const isMoto = name?.includes("มอไซค์") || name?.includes("จักรยานยนต์") || category === "จักรยานยนต์";

  if (isEV) return "/icons/ev.svg";
  if (isBattery) return "/icons/battery.svg";
  if (isTire) return "/icons/tire.svg";
  if (isMoto) return "/icons/moto.svg";
  return "/icons/mechanic.svg";
}

// ฟังก์ชันสร้างไอคอนหมุดร้านซ่อมสไตล์ Google Maps Redesign พร้อมรูป 3D AI Generated
function createShopPinIcon(shop: ShopItem, isSelected: boolean) {
  let bgColor = "bg-[#7c3aed]"; // ม่วง: อู่ทั่วไป / เครื่องยนต์
  let ringColor = "ring-purple-400";
  let dotColor = "bg-purple-500";
  const iconAsset = getShopIconAsset(shop.category, shop.name);

  if (shop.category === "EV") {
    bgColor = "bg-[#059669]"; // เขียวมรกต: รถ EV
    ringColor = "ring-emerald-400";
    dotColor = "bg-emerald-500";
  } else if (shop.category === "แบตเตอรี่") {
    bgColor = "bg-[#d97706]"; // ส้ม/เหลือง: แบตเตอรี่
    ringColor = "ring-amber-400";
    dotColor = "bg-amber-500";
  } else if (shop.category === "ยาง") {
    bgColor = "bg-[#e11d48]"; // แดงกุหลาบ: ปะยาง
    ringColor = "ring-rose-400";
    dotColor = "bg-rose-500";
  } else if (shop.category === "จักรยานยนต์") {
    bgColor = "bg-[#4f46e5]"; // น้ำเงินคราม: มอเตอร์ไซค์
    ringColor = "ring-indigo-400";
    dotColor = "bg-indigo-500";
  }

  // กรณีถูกเลือก (Selected Pin): หมุดขยายใหญ่ + ภาพ 3D เด่นชัด + ป้ายชื่อสีดำทอง + วงแหวนเรืองแสง
  if (isSelected) {
    const html = `
      <div class="relative select-none cursor-pointer flex flex-col items-center -translate-x-1/2 -translate-y-full z-40 animate-bounce" style="animation-iteration-count: 2;">
        <!-- ป้ายชื่อร้านลอยบนหมุดสีพรีเมียม -->
        <div class="mb-1 px-3 py-1 bg-slate-950 text-white rounded-full shadow-2xl border-2 border-white flex items-center gap-1.5 whitespace-nowrap text-[11px] font-black">
          <span class="w-2 h-2 rounded-full bg-[#1a73e8] animate-ping"></span>
          <span>${shop.name}</span>
          <span class="text-amber-400 font-bold bg-amber-500/20 px-1.5 py-0.2 rounded-md">★ ${shop.rating_avg}</span>
        </div>

        <!-- ตัวหมุดทรงหยดน้ำพร้อมภาพ 3D AI Generated ขยายใหญ่ -->
        <div class="relative w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-2xl ring-4 ${ringColor}/60 flex items-center justify-center scale-110 bg-white">
          <img src="${iconAsset}" alt="${shop.category}" class="w-full h-full object-cover" />
        </div>
        <div class="w-2.5 h-2.5 ${bgColor} rotate-45 -mt-1 shadow-md"></div>
      </div>
    `;
    return L.divIcon({ html, className: "google-shop-pin-selected", iconSize: [0, 0], iconAnchor: [0, 0] });
  }

  // กรณีปกติ: หมุดรูป 3D AI Generated สวยหรู + ป้ายชื่อร้านแสดงเมื่อ Hover หรือแตะเลือก
  const html = `
    <div class="relative select-none cursor-pointer flex flex-col items-center -translate-x-1/2 -translate-y-full group hover:scale-120 transition-transform duration-200 z-10 hover:z-30">
      <!-- 1. ป้ายชื่อร้านลอย (แสดงเมื่อ Hover เพื่อไม่ให้แผนที่ซ้อนทับกัน) -->
      <div class="absolute -top-7 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none px-2 py-0.5 bg-slate-900/95 backdrop-blur-md text-white text-[10px] font-black rounded-full whitespace-nowrap shadow-xl border border-white/20 flex items-center gap-1 z-30 scale-90 group-hover:scale-100">
        <span class="w-1.5 h-1.5 rounded-full ${dotColor}"></span>
        <span>${shop.name}</span>
        <span class="text-amber-300">★${shop.rating_avg}</span>
      </div>

      <!-- 2. วงกลมรูปภาพ 3D AI Generated ของร้าน -->
      <div class="relative w-7.5 h-7.5 rounded-full overflow-hidden border-2 border-white shadow-[0_3px_10px_rgba(0,0,0,0.25)] bg-white flex items-center justify-center">
        <img src="${iconAsset}" alt="${shop.category}" class="w-full h-full object-cover scale-105" />
      </div>
      <!-- ปลายหมุดชี้พิกัด -->
      <div class="w-2 h-2 ${bgColor} rotate-45 -mt-1 shadow-2xs"></div>

      <!-- 3. ป้ายคะแนนดาวขนาดจิ๋ว ไม่บังทาง -->
      <div class="absolute -bottom-1.5 px-1 py-0.2 bg-white/95 backdrop-blur-xs text-[8px] font-black text-slate-800 rounded-full border border-gray-200 shadow-xs flex items-center gap-0.5 pointer-events-none">
        <span class="text-amber-500">★</span><span>${shop.rating_avg}</span>
      </div>
    </div>
  `;
  return L.divIcon({ html, className: "google-shop-pin", iconSize: [0, 0], iconAnchor: [0, 0] });
}

// จัดกึ่งกลางหรือขยายขอบเขตเมื่อเลือกอู่
function MapController({
  userLocation,
  selectedShop,
  isRadarMode,
  routePoints,
}: {
  userLocation: [number, number];
  selectedShop: ShopItem | null;
  isRadarMode?: boolean;
  routePoints: [number, number][];
}) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    const container = map.getContainer();
    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [map]);

  useEffect(() => {
    if (!map) return;
    try {
      if (!(map as any)._loaded) return;
      const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;
      const fitOpts: L.FitBoundsOptions = isDesktop
        ? { paddingTopLeft: [460, 110], paddingBottomRight: [80, 100], maxZoom: 16, animate: false }
        : { padding: [70, 70], maxZoom: 16, animate: false };

      if (isRadarMode) {
        map.setView(userLocation, 15, { animate: false });
      } else if (selectedShop) {
        if (routePoints && routePoints.length > 1) {
          const bounds = L.latLngBounds(routePoints);
          map.fitBounds(bounds, fitOpts);
        } else {
          const bounds = L.latLngBounds(
            [userLocation[0], userLocation[1]],
            [selectedShop.latitude, selectedShop.longitude]
          );
          map.fitBounds(bounds, fitOpts);
        }
      } else {
        map.setView(userLocation, 15, { animate: false });
      }
    } catch (e) {
      // Safe fallback
    }
  }, [userLocation, selectedShop, isRadarMode, routePoints, map]);

  return null;
}

// พิกัดสะพานลอยคนเดินข้ามถนนสถลมาร์ค หน้า ม.อุบลฯ (ใช้เป็นทางลัดสำหรับโหมดเดินเท้า)
const UBU_FOOTBRIDGES = [
  {
    id: "ubu-gate1-overpass",
    label: "สะพานลอยหน้าประตู 1 ม.อุบลฯ",
    east: [15.11805, 104.89948] as [number, number],
    west: [15.11798, 104.89862] as [number, number],
  },
  {
    id: "ubu-market-overpass",
    label: "สะพานลอยหน้า ม.อุบลฯ",
    east: [15.11458, 104.90032] as [number, number],
    west: [15.11450, 104.89945] as [number, number],
  },
];

function approxDistMeters(a: [number, number], b: [number, number]): number {
  const R = 6371000;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

function createFootbridgeMarkerIcon(label: string) {
  return L.divIcon({
    html: `
      <div class="px-2.5 py-1 bg-emerald-600 text-white text-[10px] font-black rounded-full shadow-lg border-2 border-white flex items-center gap-1 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap">
        <span>🌉</span>
        <span>${label}</span>
      </div>
    `,
    className: "ubu-footbridge-pill",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

// ไอคอนป้ายเวลาบนเส้นทาง (สไตล์ [ 🚶 03 Mins ... ] ใน Google Maps Redesign)
function createRouteEtaIcon(text: string, mode: "walk" | "moto" | "car" = "car") {
  const icon = mode === "walk" ? "🚶" : mode === "moto" ? "🛵" : "🚗";
  const pillBg = mode === "walk" ? "bg-emerald-600 shadow-[0_4px_16px_rgba(5,150,105,0.45)]" : "bg-[#1a73e8] shadow-[0_4px_16px_rgba(26,115,232,0.45)]";
  return L.divIcon({
    html: `
      <div class="px-3 py-1 ${pillBg} text-white text-[11px] font-black rounded-full border-2 border-white flex items-center gap-1.5 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap animate-bounce" style="animation-duration: 3s;">
        <span class="text-xs">${icon}</span>
        <span>${text}</span>
        <span class="w-1.5 h-1.5 rounded-full bg-white opacity-80 animate-ping"></span>
      </div>
    `,
    className: "google-route-eta-pill",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function Map({
  userLocation,
  shops,
  selectedShop,
  onSelectShop,
  isRadarMode = false,
  markerStyle = "pokemon",
  transportMode = "car",
  onRouteCalculated,
}: {
  userLocation: [number, number];
  shops: ShopItem[];
  selectedShop: ShopItem | null;
  onSelectShop: (shop: ShopItem) => void;
  isRadarMode?: boolean;
  markerStyle?: "pokemon" | "grab";
  transportMode?: "walk" | "moto" | "car";
  onRouteCalculated?: (distanceMeters: number, durationSeconds: number) => void;
}) {
  // เก็บพิกัดเส้นทางถนนจริง / ทางเดินเท้า + ทางลัดสะพานลอยหน้า ม.อุบลฯ
  const [routePoints, setRoutePoints] = useState<[number, number][]>([]);
  const [etaSummary, setEtaSummary] = useState<string>("");
  const [usedFootbridge, setUsedFootbridge] = useState<{
    label: string;
    midpoint: [number, number];
  } | null>(null);

  // ดึงเส้นทางตามแนวถนนจริง (Driving) หรือกราฟทางเดินเท้าจริงพร้อมทางลัดสะพานลอย (Walking)
  useEffect(() => {
    if (!selectedShop) {
      setRoutePoints([]);
      setEtaSummary("");
      setUsedFootbridge(null);
      return;
    }

    let isMounted = true;
    const start: [number, number] = [userLocation[0], userLocation[1]];
    const dest: [number, number] = [selectedShop.latitude, selectedShop.longitude];

    async function fetchSegment(
      from: [number, number],
      to: [number, number],
      isWalking: boolean
    ): Promise<{ points: [number, number][]; distance: number; duration: number } | null> {
      const endpoint = isWalking
        ? `https://routing.openstreetmap.de/routed-foot/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`
        : `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6500);
        const res = await fetch(endpoint, { signal: controller.signal });
        clearTimeout(timer);
        const data = await res.json();
        if (data.code === "Ok" && data.routes && data.routes.length > 0) {
          const r = data.routes[0];
          return {
            points: r.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]),
            distance: r.distance,
            duration: r.duration,
          };
        }
      } catch (err) {
        console.warn("Routing segment fallback notice:", err);
      }
      return null;
    }

    async function fetchRealRoadRoute() {
      // กรณีโหมดเดินเท้า (Walking): ใช้กราฟทางเดินเท้าจริง + ตรวจทางลัดสะพานลอยหน้า ม.อุบลฯ
      if (transportMode === "walk") {
        const directWalk = await fetchSegment(start, dest, true);

        // ตรวจสอบว่าจุดเริ่มต้นและปลายทางอยู่คนละฝั่งถนนสถลมาร์คในโซนหน้า ม.อุบลฯ หรือไม่
        const highwayDividerLng = 104.89915;
        const inUbuCorridor =
          start[0] >= 15.104 && start[0] <= 15.136 && dest[0] >= 15.104 && dest[0] <= 15.136;
        const crossesHighway =
          (start[1] >= highwayDividerLng && dest[1] < highwayDividerLng) ||
          (start[1] < highwayDividerLng && dest[1] >= highwayDividerLng);

        let bestPoints = directWalk?.points || [];
        let bestDist = directWalk?.distance ?? Infinity;
        let bridgeMeta: { label: string; midpoint: [number, number] } | null = null;

        if (inUbuCorridor && crossesHighway) {
          // เลือกสะพานลอยที่ใกล้จุดกึ่งกลางระหว่างผู้ใช้กับร้านมากที่สุด
          const startOnEast = start[1] >= highwayDividerLng;
          const rankedBridges = [...UBU_FOOTBRIDGES].sort((a, b) => {
            const aCost =
              approxDistMeters(start, startOnEast ? a.east : a.west) +
              approxDistMeters(startOnEast ? a.west : a.east, dest);
            const bCost =
              approxDistMeters(start, startOnEast ? b.east : b.west) +
              approxDistMeters(startOnEast ? b.west : b.east, dest);
            return aCost - bCost;
          });

          const chosen = rankedBridges[0];
          const entry = startOnEast ? chosen.east : chosen.west;
          const exit = startOnEast ? chosen.west : chosen.east;

          const [leg1, leg2] = await Promise.all([
            fetchSegment(start, entry, true),
            fetchSegment(exit, dest, true),
          ]);

          const bridgeSpanMeters = approxDistMeters(entry, exit) + 25; // รวมระยะขึ้น-ลงบันไดสะพานลอย
          const leg1Pts = leg1?.points || [start, entry];
          const leg2Pts = leg2?.points || [exit, dest];
          const leg1Dist = leg1?.distance ?? approxDistMeters(start, entry);
          const leg2Dist = leg2?.distance ?? approxDistMeters(exit, dest);
          const totalBridgeDist = leg1Dist + bridgeSpanMeters + leg2Dist;

          // ถ.สถลมาร์ค หน้า ม.อุบลฯ เป็นถนน 4 เลนมีเกาะกลาง คนเดินเท้าต้องใช้สะพานลอยข้ามฝั่ง
          if (totalBridgeDist <= bestDist + 650) {
            bestPoints = [...leg1Pts, entry, exit, ...leg2Pts];
            bestDist = totalBridgeDist;
            bridgeMeta = {
              label: chosen.label,
              midpoint: [(entry[0] + exit[0]) / 2, (entry[1] + exit[1]) / 2],
            };
          }
        }

        if (bestPoints.length >= 2 && isMounted) {
          // ความเร็วเดินเท้าเฉลี่ย ~4.5 กม./ชม. (~75 เมตร/นาที)
          const walkDurationSec = Math.max(60, Math.round((bestDist / 1.25)));
          const mins = Math.max(1, Math.round(walkDurationSec / 60));
          const km = (bestDist / 1000).toFixed(1);
          setRoutePoints(bestPoints);
          setUsedFootbridge(bridgeMeta);
          setEtaSummary(
            `${mins < 10 ? "0" + mins : mins} นาที (${km} กม.)${bridgeMeta ? " • ข้ามสะพานลอย" : ""}`
          );
          if (onRouteCalculated) {
            onRouteCalculated(bestDist, walkDurationSec);
          }
          return;
        }
      } else {
        // โหมดรถยนต์ / มอเตอร์ไซค์: ใช้เส้นทางถนนจริงจาก OSRM Driving
        setUsedFootbridge(null);
        const drivingRoute = await fetchSegment(start, dest, false);
        if (drivingRoute && isMounted) {
          setRoutePoints(drivingRoute.points);
          const km = (drivingRoute.distance / 1000).toFixed(1);
          let mins = Math.max(1, Math.round(drivingRoute.duration / 60));
          if (transportMode === "moto") mins = Math.max(1, Math.round(mins * 0.75));
          setEtaSummary(`${mins < 10 ? "0" + mins : mins} นาที (${km} กม.)`);
          if (onRouteCalculated) {
            onRouteCalculated(drivingRoute.distance, drivingRoute.duration);
          }
          return;
        }
      }

      // กรณีเครือข่ายขัดข้อง สำรองด้วยเส้นทางตรง
      if (isMounted) {
        const directDist = approxDistMeters(start, dest);
        setRoutePoints([start, dest]);
        setUsedFootbridge(null);
        setEtaSummary(`${Math.max(1, Math.round(directDist / 80))} นาที`);
      }
    }

    fetchRealRoadRoute();

    return () => {
      isMounted = false;
    };
  }, [userLocation, selectedShop, transportMode, onRouteCalculated]);

  const midpoint = routePoints.length > 2 ? routePoints[Math.floor(routePoints.length / 2)] : null;

  return (
    <MapContainer
      center={userLocation}
      zoom={15}
      className="w-full h-full z-0"
      style={{ width: "100%", height: "100%", position: "absolute", inset: 0 }}
      zoomControl={false}
    >
      <MapController
        userLocation={userLocation}
        selectedShop={selectedShop}
        isRadarMode={isRadarMode}
        routePoints={routePoints}
      />
      
      {/* ใช้ Google Maps Vector Tiles แท้ 100% สวย คลีน ตัวหนังสือไทยชัดเจน พร้อมฟิลเตอร์ลดความเด่นของสถานที่ที่ไม่เกี่ยวข้อง (แบบที่ 2) */}
      <TileLayer
        attribution='&copy; Google Maps'
        url="https://{s}.google.com/vt/lyrs=m&hl=th&x={x}&y={y}&z={z}&apistyle=s.t:35|p.v:off|s.t:33|p.v:simplified|s.t:33|p.s:-35"
        subdomains={["mt0", "mt1", "mt2", "mt3"]}
        maxZoom={20}
      />

      {/* เส้นทางนำทางตามถนนจริง (สีน้ำเงิน) หรือทางเดินเท้า+สะพานลอย (สีเขียวมรกต) */}
      {selectedShop && routePoints.length > 0 && !isRadarMode && (
        <>
          <Polyline
            positions={routePoints}
            pathOptions={{
              color: transportMode === "walk" ? "#059669" : "#1a73e8",
              weight: 9,
              opacity: 0.18,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
          <Polyline
            positions={routePoints}
            pathOptions={{
              color: transportMode === "walk" ? "#6ee7b7" : "#93c5fd",
              weight: 5,
              opacity: 0.85,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
          <Polyline
            positions={routePoints}
            pathOptions={{
              color: transportMode === "walk" ? "#059669" : "#1a73e8",
              weight: 4,
              opacity: 1,
              dashArray: transportMode === "walk" ? "4, 8" : "7, 10",
              lineCap: "round",
            }}
          />

          {/* หมุดแสดงจุดข้ามสะพานลอยหน้า ม.อุบลฯ เมื่อเดินเท้าข้ามถนนใหญ่ */}
          {transportMode === "walk" && usedFootbridge && (
            <Marker
              position={usedFootbridge.midpoint}
              icon={createFootbridgeMarkerIcon(usedFootbridge.label)}
              interactive={false}
            />
          )}

          {/* Floating Route ETA Badge */}
          {midpoint && etaSummary && (
            <Marker position={midpoint} icon={createRouteEtaIcon(etaSummary, transportMode)} interactive={false} />
          )}

          <Marker position={userLocation} icon={createPillLabelIcon("คุณอยู่ที่นี่", true)} interactive={false} />
          <Marker position={[selectedShop.latitude, selectedShop.longitude]} icon={createPillLabelIcon(selectedShop.name, false)} interactive={false} />
        </>
      )}

      {/* หมุดตำแหน่งผู้ใช้ (ปกติ หรือ โหมดเรดาร์) */}
      <Marker position={userLocation} icon={isRadarMode ? radarLocationIcon : userLocationIcon}>
        <Popup>คุณอยู่ที่นี่</Popup>
      </Marker>

      {/* หมุดเสายิม Pokémon GO / Grab Pin (เพรียวบาง ไม่บังแผนที่) */}
      {shops.map((shop) => (
        <Marker
          key={shop.id}
          position={[shop.latitude, shop.longitude]}
          icon={
            markerStyle === "pokemon"
              ? createPokemonGymSpireIcon(shop, selectedShop?.id === shop.id)
              : createShopPinIcon(shop, selectedShop?.id === shop.id)
          }
          eventHandlers={{
            click: () => onSelectShop(shop),
          }}
        />
      ))}
    </MapContainer>
  );
}
