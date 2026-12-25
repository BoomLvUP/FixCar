"use client";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { ShopItem } from "@/data/realShops";

// ฟังก์ชันสร้างไอคอนหมุดมาตรฐานแบบทางการ (Clean Official Vector Map Pin) แยกสีและสัญลักษณ์ตามประเภทอู่ซ่อม
function getCategoryPinTheme(shop: ShopItem) {
  const isEV = shop.name?.toLowerCase().includes("ev") || shop.category === "EV";
  const isBattery =
    shop.name?.includes("แบต") || shop.name?.includes("ไดนาโม") || shop.category === "แบตเตอรี่";
  const isTire = shop.name?.includes("ยาง") || shop.category === "ยาง";
  const isMoto =
    shop.name?.includes("มอเตอร์") ||
    shop.name?.includes("มอไซค์") ||
    shop.name?.includes("จักรยานยนต์") ||
    shop.category === "จักรยานยนต์";

  if (isEV) {
    return {
      hex: "#047857",
      ring: "rgba(4,120,87,0.28)",
      svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    };
  }
  if (isBattery) {
    return {
      hex: "#b45309",
      ring: "rgba(180,83,9,0.28)",
      svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="16" height="10" rx="2"/><line x1="22" y1="11" x2="22" y2="13"/><line x1="7" y1="12" x2="11" y2="12"/><line x1="9" y1="10" x2="9" y2="14"/></svg>`,
    };
  }
  if (isTire) {
    return {
      hex: "#be123c",
      ring: "rgba(190,18,60,0.28)",
      svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>`,
    };
  }
  if (isMoto) {
    return {
      hex: "#4338ca",
      ring: "rgba(67,56,202,0.28)",
      svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h3l2 5"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>`,
    };
  }
  return {
    hex: "#1e40af",
    ring: "rgba(30,64,175,0.28)",
    svg: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  };
}

function createOfficialShopPinIcon(shop: ShopItem, isSelected: boolean, showCompactRating: boolean) {
  const theme = getCategoryPinTheme(shop);

  if (isSelected) {
    const html = `
      <div class="relative select-none cursor-pointer flex flex-col items-center -translate-x-1/2 -translate-y-full z-40">
        <div class="mb-1.5 px-3 py-1 bg-slate-900 text-white rounded-full shadow-xl border border-white/90 flex items-center gap-1.5 whitespace-nowrap text-[11px] font-bold">
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>${shop.name}</span>
          <span class="text-amber-300 font-bold">★ ${shop.rating_avg || "4.8"}</span>
        </div>
        <div class="relative w-10 h-10 rounded-full border-[2.5px] border-white shadow-xl flex items-center justify-center scale-105" style="background:${theme.hex}; box-shadow: 0 0 0 5px ${theme.ring}, 0 6px 16px rgba(15,23,42,0.35);">
          ${theme.svg}
        </div>
        <div class="w-2.5 h-2.5 rotate-45 -mt-1.5 border-r-2 border-b-2 border-white" style="background:${theme.hex};"></div>
      </div>
    `;
    return L.divIcon({
      html,
      className: "official-shop-pin-selected",
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
  }

  const html = `
    <div class="relative select-none cursor-pointer flex flex-col items-center -translate-x-1/2 -translate-y-full group hover:scale-110 transition-transform duration-150 z-10 hover:z-30">
      <div class="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none px-2.5 py-0.5 bg-slate-900/95 text-white text-[10px] font-bold rounded-full whitespace-nowrap shadow-lg border border-white/20 flex items-center gap-1 z-30">
        <span>${shop.name}</span>
        <span class="text-amber-300">★ ${shop.rating_avg || "4.8"}</span>
      </div>
      <div class="relative w-8 h-8 rounded-full border-2 border-white shadow-[0_3px_10px_rgba(15,23,42,0.28)] flex items-center justify-center" style="background:${theme.hex};">
        ${theme.svg}
      </div>
      <div class="w-2 h-2 rotate-45 -mt-1 border-r-[1.5px] border-b-[1.5px] border-white" style="background:${theme.hex};"></div>
      ${
        showCompactRating
          ? `<div class="mt-0.5 px-1.5 py-0.2 bg-white/95 text-[8.5px] font-bold text-slate-800 rounded-full border border-slate-200 shadow-2xs flex items-center gap-0.5 pointer-events-none"><span class="text-amber-500">★</span><span>${shop.rating_avg || "4.8"}</span></div>`
          : ""
      }
    </div>
  `;

  return L.divIcon({
    html,
    className: "official-shop-pin",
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

function approxDistMeters(a: [number, number], b: [number, number]): number {
  const R = 6371000;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

// ไอคอนป้ายเวลาบนเส้นทาง (รถยนต์ / มอเตอร์ไซค์)
function createRouteEtaIcon(text: string, mode: "moto" | "car" = "car") {
  const icon = mode === "moto" ? "🛵" : "🚗";
  return L.divIcon({
    html: `
      <div class="px-3 py-1 bg-[#1a73e8] shadow-[0_4px_16px_rgba(26,115,232,0.45)] text-white text-[11px] font-black rounded-full border-2 border-white flex items-center gap-1.5 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap animate-bounce" style="animation-duration: 3s;">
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
  transportMode?: "moto" | "car";
  onRouteCalculated?: (distanceMeters: number, durationSeconds: number) => void;
}) {
  // เก็บพิกัดเส้นทางตามแนวถนนจริง (OSRM Driving Routing)
  const [routePoints, setRoutePoints] = useState<[number, number][]>([]);
  const [etaSummary, setEtaSummary] = useState<string>("");

  // ดึงเส้นทางตามแนวถนนจริงจาก OSRM สำหรับรถยนต์และรถจักรยานยนต์
  useEffect(() => {
    if (!selectedShop) {
      setRoutePoints([]);
      setEtaSummary("");
      return;
    }

    let isMounted = true;
    const start: [number, number] = [userLocation[0], userLocation[1]];
    const dest: [number, number] = [selectedShop.latitude, selectedShop.longitude];

    async function fetchRealRoadRoute() {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6500);
        const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${dest[1]},${dest[0]}?overview=full&geometries=geojson`;
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        const data = await res.json();

        if (data.code === "Ok" && data.routes && data.routes.length > 0 && isMounted) {
          const route = data.routes[0];
          const points: [number, number][] = route.geometry.coordinates.map(
            (c: [number, number]) => [c[1], c[0]]
          );
          setRoutePoints(points);
          const km = (route.distance / 1000).toFixed(1);
          let mins = Math.max(1, Math.round(route.duration / 60));
          if (transportMode === "moto") mins = Math.max(1, Math.round(mins * 0.75));
          setEtaSummary(`${mins < 10 ? "0" + mins : mins} นาที (${km} กม.)`);
          if (onRouteCalculated) {
            onRouteCalculated(route.distance, route.duration);
          }
          return;
        }
      } catch (err) {
        console.warn("OSRM routing notice:", err);
      }

      // กรณีเครือข่ายขัดข้อง สำรองด้วยเส้นทางตรง
      if (isMounted) {
        const directDist = approxDistMeters(start, dest);
        setRoutePoints([start, dest]);
        setEtaSummary(`${Math.max(1, Math.round(directDist / 400))} นาที`);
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

      {/* เส้นทางนำทางตามถนนจริง (OSRM Driving Route) */}
      {selectedShop && routePoints.length > 0 && !isRadarMode && (
        <>
          <Polyline
            positions={routePoints}
            pathOptions={{
              color: "#1a73e8",
              weight: 9,
              opacity: 0.18,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
          <Polyline
            positions={routePoints}
            pathOptions={{
              color: "#93c5fd",
              weight: 5,
              opacity: 0.85,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
          <Polyline
            positions={routePoints}
            pathOptions={{
              color: "#1a73e8",
              weight: 4,
              opacity: 1,
              dashArray: "7, 10",
              lineCap: "round",
            }}
          />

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

      {/* หมุดร้านซ่อมมาตรฐานแบบทางการ (Official Vector Map Pins) */}
      {shops.map((shop) => (
        <Marker
          key={shop.id}
          position={[shop.latitude, shop.longitude]}
          icon={createOfficialShopPinIcon(
            shop,
            selectedShop?.id === shop.id,
            markerStyle === "grab"
          )}
          eventHandlers={{
            click: () => onSelectShop(shop),
          }}
        />
      ))}
    </MapContainer>
  );
}
