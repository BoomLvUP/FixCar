"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Drawer } from "vaul";
import {
  Phone,
  Navigation,
  AlertTriangle,
  Sparkles,
  MapPin,
  LocateFixed,
  Search,
  Star,
  Car,
  Bike,
  BatteryCharging,
  Disc,
  Zap,
  Truck,
  X,
  Compass,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  Plus,
  Radio,
  Layers,
  Mic,
  Send,
  SlidersHorizontal,
  LogIn,
  User as UserIcon,
  WifiOff,
  Wrench,
  Shield,
  Store,
  Clock,
  Gauge,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth, ROLE_META } from "@/lib/authContext";
import { REAL_SHOPS, ShopItem } from "@/data/realShops";
import {
  getApprovedShops,
  addReviewToShop,
  STORE_UPDATE_EVENT,
} from "@/lib/shopStore";
import GrabBottomNav, { NavTab } from "@/components/GrabBottomNav";
import AIDiagnosticModal from "@/components/AIDiagnosticModal";
import SOSModal from "@/components/SOSModal";
import ReviewModal from "@/components/ReviewModal";
import ShopDetailSheet from "@/components/ShopDetailSheet";
import TransportArcSelector, { TransportMode } from "@/components/TransportArcSelector";
import VoiceSearchModal from "@/components/VoiceSearchModal";
import FairPriceModal from "@/components/FairPriceModal";
import PreTripChecklistModal from "@/components/PreTripChecklistModal";
import MaintenanceLogModal from "@/components/MaintenanceLogModal";
import OfflineEmergencyModal from "@/components/OfflineEmergencyModal";
import PWAInstallBanner from "@/components/PWAInstallBanner";
import LiveWeatherBadge from "@/components/LiveWeatherBadge";
import GameSplashScreen from "@/components/GameSplashScreen";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

// คำนวณระยะทาง Haversine (เมตร)
function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// คำนวณเวลาเดินทางโดยประมาณ (ETA นาที)
function calculateETA(distanceMeters: number): number {
  const km = distanceMeters / 1000;
  const minutes = Math.round((km / 30) * 60) + 2;
  return Math.max(1, minutes);
}

export default function HomePage() {
  // พิกัดเริ่มต้น: ม.อุบลฯ - วารินชำราบ จ.อุบลราชธานี
  const [userLocation, setUserLocation] = useState<[number, number]>([15.1185, 104.9020]);

  // จัดเก็บรายการร้านจริง 63 ร้านรอบวาริน-อุบลฯ
  const [shops, setShops] = useState<ShopItem[]>(() => {
    return REAL_SHOPS.map((s) => ({
      ...s,
      dist_meters: calculateDistanceMeters(15.1185, 104.9020, s.latitude, s.longitude),
    })).sort((a, b) => (a.dist_meters || 0) - (b.dist_meters || 0));
  });

  // สถานะการค้นหาและฟิลเตอร์
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedShop, setSelectedShop] = useState<ShopItem | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [markerStyle, setMarkerStyle] = useState<"pokemon" | "grab">("pokemon");
  const [transportMode, setTransportMode] = useState<TransportMode>("car");
  const [isArcOpen, setIsArcOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false); // โหมดนำทางในแอป (ไม่เด้งออกภายนอก)

  // ข้อมูลการคำนวณเส้นทางถนนจริง (OSRM)
  const [roadDistanceKm, setRoadDistanceKm] = useState<number | null>(null);
  const [roadDurationMin, setRoadDurationMin] = useState<number | null>(null);

  // ระบบผู้ใช้ Auth (3 บทบาท: user / shop_owner / admin)
  const { user, role, openAuthModal } = useAuth();

  // ฟิลเตอร์เปิดอยู่ตอนนี้ & เปิด 24 ชั่วโมง
  const [isOpenNowFilter, setIsOpenNowFilter] = useState(false);
  const [is24HoursFilter, setIs24HoursFilter] = useState(false);

  // ควบคุม Drawer & Modals
  const [activeTab, setActiveTab] = useState<NavTab>("map");
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isSOSModalOpen, setIsSOSModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [savedDrawerTab, setSavedDrawerTab] = useState<"saved" | "nearby">("saved");
  const [isNearbyStripOpen, setIsNearbyStripOpen] = useState(true);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [savedShops, setSavedShops] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("fixcar_saved_shop_ids");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {}
    }
    return [];
  });

  const handleToggleSaveShop = (shopId: string) => {
    setSavedShops((prev) => {
      const next = prev.includes(shopId) ? prev.filter((id) => id !== shopId) : [shopId, ...prev];
      try {
        localStorage.setItem("fixcar_saved_shop_ids", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // โมดอลใหม่
  const [isVoiceSearchOpen, setIsVoiceSearchOpen] = useState(false);
  const [isFairPriceOpen, setIsFairPriceOpen] = useState(false);
  const [isChecklistOpen, setIsChecklistOpen] = useState(false);
  const [isMaintenanceOpen, setIsMaintenanceOpen] = useState(false);
  const [isOfflineOpen, setIsOfflineOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [isGameSplashOpen, setIsGameSplashOpen] = useState(false);

  // ตรวจสอบเพื่อเปิด Game Splash Screen ครั้งแรก
  useEffect(() => {
    if (typeof window !== "undefined") {
      const seen = sessionStorage.getItem("fixcar_game_intro_seen");
      if (!seen) {
        setIsGameSplashOpen(true);
        sessionStorage.setItem("fixcar_game_intro_seen", "true");
      }
    }
  }, []);

  // ตรวจจับสถานะการเชื่อมต่อเน็ต
  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleOnline = () => setIsOffline(false);
      const handleOffline = () => setIsOffline(true);
      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);
      setIsOffline(!navigator.onLine);
      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      };
    }
  }, []);

  // Mouse Drag Controller สำหรับแถบ Filter Chips ด้านบน (หยุดที่ขอบ ไม่ไหลทะลุขอบ และไม่ชน onClick)
  const chipsContainerRef = useRef<HTMLDivElement>(null);
  const dragInfoRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    hasDragged: false,
  });

  const handleChipsMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 || !chipsContainerRef.current) return;
    dragInfoRef.current = {
      isDown: true,
      startX: e.pageX,
      scrollLeft: chipsContainerRef.current.scrollLeft,
      hasDragged: false,
    };
  };

  const handleChipsMouseMove = (e: React.MouseEvent) => {
    if (!dragInfoRef.current.isDown || !chipsContainerRef.current) return;
    const deltaX = e.pageX - dragInfoRef.current.startX;
    if (Math.abs(deltaX) > 5) {
      dragInfoRef.current.hasDragged = true;
    }
    const container = chipsContainerRef.current;
    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    // เคลื่อนที่แบบ 1:1 และ clamp แข็งที่ 0 และ maxScroll เมื่อสุดจะหยุดทันทีไม่ไถลต่อ
    const targetScroll = dragInfoRef.current.scrollLeft - deltaX;
    container.scrollLeft = Math.max(0, Math.min(maxScroll, targetScroll));
  };

  const handleChipsMouseUp = () => {
    if (dragInfoRef.current.isDown) {
      dragInfoRef.current.isDown = false;
      setTimeout(() => {
        dragInfoRef.current.hasDragged = false;
      }, 50);
    }
  };

  const handleChipsClickCapture = (e: React.MouseEvent) => {
    if (dragInfoRef.current.hasDragged) {
      e.stopPropagation();
      e.preventDefault();
    }
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (dragInfoRef.current.isDown) {
        dragInfoRef.current.isDown = false;
        setTimeout(() => {
          dragInfoRef.current.hasDragged = false;
        }, 50);
      }
    };
    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => window.removeEventListener("mouseup", handleGlobalMouseUp);
  }, []);

  // ข้อความในช่อง Ask AI ด้านล่าง
  const [aiPromptInput, setAiPromptInput] = useState("");

  const [gpsStatus, setGpsStatus] = useState<"idle" | "granted" | "denied" | "locating">("idle");
  const [gpsErrorMsg, setGpsErrorMsg] = useState("");

  // ดึงพิกัด GPS จริงจากเบราว์เซอร์ (รองรับทั้งมือถือ iOS, Android และคอมพิวเตอร์)
  const requestCurrentLocation = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setGpsErrorMsg("เบราว์เซอร์นี้ไม่รองรับระบบระบุตำแหน่ง GPS");
      return;
    }

    setIsLocating(true);
    setGpsStatus("locating");
    setGpsErrorMsg("");

    const applyCoords = (lat: number, lng: number, sourceName = "GPS") => {
      const newCoords: [number, number] = [lat, lng];
      setUserLocation(newCoords);
      setIsLocating(false);
      setGpsStatus("granted");

      // คำนวณระยะทางใหม่ทันที
      setShops((prev) =>
        prev
          .map((s) => ({
            ...s,
            dist_meters: calculateDistanceMeters(newCoords[0], newCoords[1], s.latitude, s.longitude),
          }))
          .sort((a, b) => (a.dist_meters || 0) - (b.dist_meters || 0))
      );
    };

    // ระบบสำรองผ่าน IP Geolocation หาก GPS มือถือถูกปิดกั้น
    const tryIpFallback = async () => {
      try {
        const res = await fetch("https://ipwho.is/");
        const data = await res.json();
        if (data && data.latitude && data.longitude) {
          applyCoords(data.latitude, data.longitude, "IP");
          return true;
        }
      } catch (e) {
        console.warn("IP Geolocation fallback failed:", e);
      }
      return false;
    };

    // พยายามขอพิกัดด้วย highAccuracy ก่อน
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        applyCoords(pos.coords.latitude, pos.coords.longitude, "HighAccuracy GPS");
      },
      (err) => {
        console.warn("GPS High Accuracy failed with code:", err.code, err.message);

        // ถ้าผู้ใช้ปฏิเสธการให้สิทธิ์ (PERMISSION_DENIED: code 1)
        if (err.code === 1) {
          setIsLocating(false);
          setGpsStatus("denied");
          setGpsErrorMsg("⚠️ Safari ไม่อนุญาตเข้าถึงพิกัด: กรุณาแตะปุ่ม 'กข' หรือ 'AA' ที่แถบ URL -> 'การตั้งค่าเว็บไซต์' -> 'ตำแหน่งที่ตั้ง' -> เลือก 'อนุญาต' (หรือแตะปุ่ม 'จุดเดโม' เพื่อใช้งานทันที)");
          return;
        }

        // หาก timeout หรือหาดาวเทียมไม่เจอ ลองดึงแบบ Low Accuracy (Cell/WiFi)
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            applyCoords(pos.coords.latitude, pos.coords.longitude, "Network GPS");
          },
          async (lowErr) => {
            console.warn("GPS Low Accuracy also failed:", lowErr.message);
            const ipSuccess = await tryIpFallback();
            if (!ipSuccess) {
              // พิกัดสำรองหน้า ม.อุบลฯ
              applyCoords(15.1185, 104.9020, "Default Ubon");
              setGpsErrorMsg("ไม่สามารถรับสัญญาณ GPS ได้ในขณะนี้ ระบบเลือกตำแหน่งหน้า ม.อุบลฯ ให้อัตโนมัติ");
            }
          },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  // โหลดเฉพาะอู่ที่ผ่านการอนุมัติ (Approved) จาก Shared Store + Supabase
  useEffect(() => {
    const syncLocalApprovedShops = () => {
      const approved = getApprovedShops()
        .map((s) => ({
          ...s,
          dist_meters: calculateDistanceMeters(
            userLocation[0],
            userLocation[1],
            s.latitude,
            s.longitude
          ),
        }))
        .sort((a, b) => (a.dist_meters || 0) - (b.dist_meters || 0));

      setShops(approved);
      setSelectedShop((prev) => (prev ? approved.find((item) => item.id === prev.id) || null : null));
    };

    async function fetchShops() {
      // โหลดจาก Shared Store ทันทีเพื่อให้ข้อมูลที่เจ้าของอู่/แอดมินอัปเดตแสดงทันที
      syncLocalApprovedShops();

      try {
        const { data, error } = await supabase.rpc("get_nearby_shops", {
          user_lat: userLocation[0],
          user_lng: userLocation[1],
          radius_meters: 500000,
        });
        if (!error && data && data.length > 0) {
          const localApproved = getApprovedShops();
          const merged = localApproved.map((localShop) => {
            const remote = data.find(
              (rs: ShopItem) => rs.name === localShop.name || rs.id === localShop.id
            );
            return {
              ...remote,
              ...localShop,
              dist_meters: calculateDistanceMeters(
                userLocation[0],
                userLocation[1],
                localShop.latitude,
                localShop.longitude
              ),
            };
          }).sort((a, b) => (a.dist_meters || 0) - (b.dist_meters || 0));

          setShops(merged);
        }
      } catch (err) {
        console.warn("Supabase notice:", err);
      }
    }

    fetchShops();
    window.addEventListener(STORE_UPDATE_EVENT, syncLocalApprovedShops);
    window.addEventListener("storage", syncLocalApprovedShops);
    return () => {
      window.removeEventListener(STORE_UPDATE_EVENT, syncLocalApprovedShops);
      window.removeEventListener("storage", syncLocalApprovedShops);
    };
  }, [userLocation]);

  // กรองร้านตามคำค้นหาและหมวดหมู่ รวมถึงตัวกรองเปิดอยู่ตอนนี้ / 24 ชม.
  const filteredShops = useMemo(() => {
    let list = shops;
    if (selectedCategory) {
      if (selectedCategory === "เติมลม") {
        list = list.filter(
          (s) =>
            s.category === "ยาง" ||
            s.name.includes("ยาง") ||
            s.name.includes("ลม") ||
            s.address.includes("ยาง")
        );
      } else if (selectedCategory === "EV") {
        list = list.filter(
          (s) =>
            s.category === "EV" ||
            s.name.toLowerCase().includes("ev") ||
            s.name.includes("ไฟฟ้า")
        );
      } else {
        list = list.filter((s) => s.category === selectedCategory);
      }
    }
    if (is24HoursFilter) {
      list = list.filter(
        (s) =>
          s.open_status?.includes("24") ||
          s.open_hours?.includes("24") ||
          s.name?.includes("24")
      );
    }
    if (isOpenNowFilter) {
      list = list.filter(
        (s) =>
          (s.open_status?.includes("เปิด") || s.open_status?.includes("24")) &&
          !s.open_status?.includes("ปิด")
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (s) =>
          s.name?.toLowerCase().includes(q) ||
          s.address?.toLowerCase().includes(q) ||
          s.category?.toLowerCase().includes(q) ||
          s.facebook_name?.toLowerCase().includes(q) ||
          s.phone?.includes(q)
      );
    }
    return list;
  }, [shops, searchQuery, selectedCategory, is24HoursFilter, isOpenNowFilter]);

  // การเลือกอู่ซ่อม
  const handleSelectShop = (shop: ShopItem) => {
    setSelectedShop(shop);
    setIsArcOpen(false);
    setIsNavigating(false);
  };

  // การเปลี่ยน Tab นำทางด้านล่าง
  const handleNavTabChange = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab === "ai") setIsAIModalOpen(true);
    else if (tab === "sos") setIsSOSModalOpen(true);
    else if (tab === "saved") setIsSavedDrawerOpen(true);
    else if (tab === "mycar") setIsMaintenanceOpen(true);
    else if (tab === "center_action") {
      if (isNavigating || isArcOpen) {
        setIsNavigating(false);
        setIsArcOpen(false);
      } else {
        setIsArcOpen(true);
      }
    } else if (tab === "map") {
      setSelectedShop(null);
      setIsArcOpen(false);
      setIsNavigating(false);
    }
  };

  // ประมวลผลผลลัพธ์จาก Voice Search ภาษาไทย
  const handleApplyVoiceSearch = (result: {
    queryText: string;
    category?: string;
    is24Hours?: boolean;
    isOpenNow?: boolean;
    isNearby?: boolean;
  }) => {
    if (result.category) {
      setSelectedCategory(result.category);
    }
    if (result.is24Hours) {
      setIs24HoursFilter(true);
    }
    if (result.isOpenNow) {
      setIsOpenNowFilter(true);
    }
    if (result.isNearby && shops.length > 0) {
      const closest = shops[0];
      if (closest) {
        setSelectedShop(closest);
      }
    }
    if (!result.category && result.queryText) {
      setSearchQuery(result.queryText);
    }
  };

  // ส่งคำถามจากช่องลอย Ask AI ไปยัง Gemini Modal
  const handleTriggerAI = (customText?: string) => {
    setIsAIModalOpen(true);
  };

  // รีวิวอู่ (บันทึกลง Shared Store เพื่อให้ทั้งหน้าผู้ใช้และหน้า Admin ตรวจสอบได้ทันที)
  const handleReviewSubmitted = (
    shopId: string,
    newRating: number,
    comment: string,
    authorName?: string
  ) => {
    addReviewToShop(shopId, {
      author: authorName || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "ผู้ใช้ FixCar",
      rating: newRating,
      comment,
    });
    const refreshed = getApprovedShops()
      .map((s) => ({
        ...s,
        dist_meters: calculateDistanceMeters(userLocation[0], userLocation[1], s.latitude, s.longitude),
      }))
      .sort((a, b) => (a.dist_meters || 0) - (b.dist_meters || 0));
    setShops(refreshed);
    const updatedTarget = refreshed.find((s) => s.id === shopId) || null;
    if (updatedTarget) setSelectedShop(updatedTarget);
  };

  return (
    <div className="relative w-screen h-dvh overflow-hidden bg-slate-950 font-sans">
      {/* Full-Screen Responsive Container */}
      <div className="relative w-full h-full overflow-hidden bg-slate-100 flex flex-col">

        {/* ============================================================ */}
        {/* 1. แผนที่ Leaflet พื้นหลัง (OpenStreetMap Humanitarian Tiles) */}
        {/* ============================================================ */}
        <div className="absolute inset-0 w-full h-full z-0">
          <Map
            userLocation={userLocation}
            shops={filteredShops}
            selectedShop={selectedShop}
            onSelectShop={handleSelectShop}
            markerStyle={markerStyle}
            transportMode={transportMode}
            onRouteCalculated={(distMeters, durSec) => {
              setRoadDistanceKm(Number((distMeters / 1000).toFixed(1)));
              setRoadDurationMin(Math.max(1, Math.round(durSec / 60)));
            }}
          />
        </div>

        {/* ============================================================ */}
        {/* 2. TOP FLOATING SEARCH CAPSULE & CATEGORY CHIPS (ภาพ Screen 1 & 2) */}
        {/* ============================================================ */}
        <header className="relative z-20 w-full px-4 md:px-8 pt-4 pointer-events-none flex flex-col items-center gap-2.5">
          {isNavigating && selectedShop ? (
            /* In-App Live GPS Navigation Banner (นำทางในแอปเราเอง ไม่เด้งออก) */
            <div className="w-full max-w-2xl mx-auto bg-[#1a73e8] text-white rounded-3xl p-3.5 shadow-[0_8px_30px_rgba(26,115,232,0.4)] pointer-events-auto border border-blue-400/40 space-y-2.5 animate-in slide-in-from-top-4 duration-300">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0 shadow-inner">
                    <Navigation size={22} className="fill-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black bg-white/20 px-2 py-0.5 rounded-full text-white">
                        นำทางในแอป OSRM
                      </span>
                      <span className="text-xs font-black text-amber-300">
                        ~{roadDurationMin || 5} นาที ({roadDistanceKm || 1.2} กม.)
                      </span>
                    </div>
                    <h4 className="text-xs font-black text-white leading-tight mt-0.5 truncate">
                      มุ่งหน้า: {selectedShop.name}
                    </h4>
                    <p className="text-[10px] text-blue-100 truncate">
                      {selectedShop.address}
                    </p>
                  </div>
                </div>

                {/* Stop Navigation Button */}
                <button
                  onClick={() => setIsNavigating(false)}
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 active:scale-95 flex items-center justify-center text-white shrink-0 transition"
                  title="หยุดนำทาง"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Quick Action Pills in Header: โทรหาช่าง & ดูข้อมูลร้าน */}
              <div className="flex items-center gap-2 pt-1 border-t border-blue-400/30">
                {selectedShop.phone && !selectedShop.phone.includes("xxx") && (
                  <a
                    href={`tel:${selectedShop.phone}`}
                    className="flex-1 py-1.5 px-3 bg-white/20 hover:bg-white/30 active:scale-95 rounded-xl text-xs font-black text-white flex items-center justify-center gap-1.5 transition"
                  >
                    <Phone size={13} className="fill-white" />
                    <span>โทรหาช่าง ({selectedShop.phone})</span>
                  </a>
                )}
                <button
                  onClick={() => setIsNavigating(false)}
                  className="py-1.5 px-4 bg-white text-[#1a73e8] hover:bg-blue-50 active:scale-95 rounded-xl text-xs font-black flex items-center justify-center gap-1 shadow-sm transition ml-auto"
                >
                  <span>ข้อมูลร้าน</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Main Search Pill Capsule + Live Search Results Dropdown */}
              <div className="relative w-full max-w-2xl mx-auto pointer-events-auto">
                <div className="w-full bg-white/95 backdrop-blur-2xl rounded-full shadow-[0_8px_30px_rgba(15,23,42,0.12)] border border-slate-200/80 px-3.5 py-2.5 flex items-center gap-2.5 transition-all focus-within:ring-2 focus-within:ring-[#1a73e8]/35 focus-within:border-[#1a73e8]/40">
                  {/* Official FixCar Brand Mark */}
                  <img
                    src="/icons/fixcar-logo.svg"
                    alt="FixCar"
                    className="w-7 h-7 rounded-xl shrink-0 shadow-xs"
                  />

                  {/* Live Search Input */}
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      value={searchQuery}
                      onFocus={() => setIsSearchFocused(true)}
                      onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setIsSearchFocused(true);
                      }}
                      placeholder="ค้นหาชื่ออู่, ปะยาง, แบตเตอรี่, มอเตอร์ไซค์..."
                      className="w-full bg-transparent text-xs font-bold text-gray-900 placeholder:text-gray-400 placeholder:font-medium outline-none"
                    />
                  </div>

                  {/* Clear Button if text typed */}
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-slate-100"
                    >
                      <X size={14} />
                    </button>
                  )}

                  {/* Microphone Button (Speech / Voice AI) */}
                  <button
                    type="button"
                    onClick={() => setIsVoiceSearchOpen(true)}
                    className="p-1.5 text-[#1a73e8] hover:bg-blue-50 active:scale-95 transition rounded-full bg-blue-50/60"
                    title="ค้นหาด้วยเสียงภาษาไทย"
                  >
                    <Mic size={16} />
                  </button>

                  {/* Role Portal Shortcut for Shop Owner / Admin */}
                  {user && role === "shop_owner" && (
                    <Link
                      href="/owner"
                      className="px-2.5 py-1 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center gap-1 text-[11px] font-black shrink-0 shadow-xs active:scale-95 transition"
                      title="เปิดหน้าจัดการร้านสำหรับเจ้าของอู่ (/owner)"
                    >
                      <Wrench size={12} />
                      <span>จัดการอู่</span>
                    </Link>
                  )}

                  {user && role === "admin" && (
                    <Link
                      href="/admin"
                      className="px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1 text-[11px] font-black shrink-0 shadow-xs active:scale-95 transition"
                      title="เปิดหน้าผู้ดูแลระบบ (/admin)"
                    >
                      <Shield size={12} />
                      <span>Admin Panel</span>
                    </Link>
                  )}

                  {/* Member Profile Badge or Login Button */}
                  {user ? (
                    <button
                      type="button"
                      onClick={() => setIsMaintenanceOpen(true)}
                      className="pl-1 pr-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 border border-blue-200/80 text-[#1a73e8] flex items-center gap-1.5 text-[11px] font-bold shrink-0 active:scale-95 transition"
                      title={`โปรไฟล์ (${ROLE_META[role].shortLabel}): ${user.user_metadata?.full_name || user.email}`}
                    >
                      <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#1a73e8] to-indigo-600 text-white flex items-center justify-center font-black text-[10px] shrink-0">
                        {(user.user_metadata?.full_name?.[0] || user.email?.[0] || "U").toUpperCase()}
                      </span>
                      <span className="max-w-[80px] truncate hidden sm:inline">
                        {user.user_metadata?.full_name || user.email?.split("@")[0] || "สมาชิก"}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openAuthModal()}
                      className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#1a73e8] flex items-center gap-1 text-[11px] font-bold shrink-0 transition"
                      title="เข้าสู่ระบบ (ผู้ใช้ทั่วไป / เจ้าของอู่ / แอดมิน)"
                    >
                      <LogIn size={13} />
                      <span>เข้าสู่ระบบ</span>
                    </button>
                  )}

                  {/* Quick SOS Alert Indicator */}
                  <button
                    type="button"
                    onClick={() => setIsSOSModalOpen(true)}
                    className="relative w-8 h-8 rounded-full bg-gradient-to-tr from-red-500 to-rose-600 flex items-center justify-center text-white shadow-md active:scale-90 transition font-black text-[11px] shrink-0"
                    title="แจ้งเหตุฉุกเฉินเร่งด่วน SOS"
                  >
                    <span>SOS</span>
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 border border-white animate-ping" />
                  </button>
                </div>

                {/* Live Search Autocomplete Dropdown */}
                {searchQuery.trim() && isSearchFocused && (
                  <div className="absolute left-0 right-0 top-full mt-2 bg-white/98 backdrop-blur-2xl rounded-3xl shadow-[0_16px_45px_rgba(15,23,42,0.2)] border border-slate-200/90 overflow-hidden z-40 max-h-72 overflow-y-auto no-scrollbar">
                    <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-600">
                        ผลการค้นหา &ldquo;{searchQuery}&rdquo; ({filteredShops.length} แห่ง)
                      </span>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setIsSearchFocused(false);
                        }}
                        className="text-slate-400 hover:text-slate-700 font-bold"
                      >
                        ปิดรายการ
                      </button>
                    </div>
                    {filteredShops.length === 0 ? (
                      <div className="p-5 text-center text-xs text-slate-500">
                        ไม่พบอู่ที่ตรงกับคำค้นหา ลองกดถาม <strong>ช่าง AI</strong> ด้านล่างเพื่อวิเคราะห์อาการเสียได้ครับ
                      </div>
                    ) : (
                      filteredShops.slice(0, 6).map((shop) => (
                        <button
                          key={shop.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSelectShop(shop);
                            setIsSearchFocused(false);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-blue-50/70 border-b border-slate-100 last:border-none flex items-center justify-between gap-3 transition"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={shop.image_url || "/shops/shop-1_photo1.jpg"}
                              alt={shop.name}
                              className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-black text-slate-900 truncate">{shop.name}</p>
                              <div className="flex items-center gap-1.5 text-[10px] mt-0.5">
                                <span className="font-bold text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded">
                                  {shop.category}
                                </span>
                                <span className="font-bold text-emerald-600">{shop.open_status}</span>
                                <span className="text-amber-500 font-black">★ {shop.rating_avg}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-black text-[#1a73e8] block">
                              {shop.dist_meters ? `${(shop.dist_meters / 1000).toFixed(1)} กม.` : "-"}
                            </span>
                            <span className="text-[10px] text-slate-400">กดดูร้าน</span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Clean Horizontal Filter Bar (w-max mx-auto inside overflow-x-auto prevents left-clipping!) */}
              <div
                ref={chipsContainerRef}
                onMouseDown={handleChipsMouseDown}
                onMouseMove={handleChipsMouseMove}
                onMouseUp={handleChipsMouseUp}
                onClickCapture={handleChipsClickCapture}
                className="w-full overflow-x-auto no-scrollbar py-1 pointer-events-auto cursor-grab active:cursor-grabbing select-none"
              >
                <div className="flex items-center gap-1.5 w-max mx-auto px-2">
                {/* 1. Open Now Toggle Filter */}
                <button
                  onClick={() => setIsOpenNowFilter((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-full text-xs font-black shrink-0 transition-all flex items-center gap-1.5 shadow-sm active:scale-95 ${
                    isOpenNowFilter
                      ? "bg-emerald-600 text-white border border-emerald-600 shadow-emerald-600/25"
                      : "bg-white/95 text-emerald-700 hover:bg-emerald-50 border border-emerald-200/80"
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isOpenNowFilter ? "bg-white" : "bg-emerald-500"} animate-pulse`} />
                  <span>เปิดอยู่ตอนนี้</span>
                </button>

                {/* 3. Category Chips (หมวดหมู่อู่ซ่อมรถ — Official Vector Icons) */}
                {[
                  { label: "อู่ทั้งหมด", cat: "", icon: <Store size={13} /> },
                  { label: "อู่ซ่อมทั่วไป", cat: "เครื่องยนต์", icon: <Wrench size={13} /> },
                  { label: "ปะยาง", cat: "ยาง", icon: <Disc size={13} /> },
                  { label: "เติมลมยาง", cat: "เติมลม", icon: <Gauge size={13} /> },
                  { label: "แบตเตอรี่", cat: "แบตเตอรี่", icon: <BatteryCharging size={13} /> },
                  { label: "ช่างมอไซค์", cat: "จักรยานยนต์", icon: <Bike size={13} /> },
                  { label: "รถยนต์ EV", cat: "EV", icon: <Zap size={13} /> },
                ].map((chip) => {
                  const isSelected = selectedCategory === chip.cat;
                  return (
                    <button
                      key={chip.label}
                      onClick={() => setSelectedCategory(isSelected && chip.cat !== "" ? "" : chip.cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 shadow-sm active:scale-95 ${isSelected
                          ? "bg-slate-900 text-white border border-slate-900 shadow-slate-900/25"
                          : "bg-white/95 backdrop-blur-md text-slate-700 hover:bg-slate-50 border border-slate-200/90"
                        }`}
                    >
                      <span className={isSelected ? "text-blue-300" : "text-[#1a73e8]"}>{chip.icon}</span>
                      <span>{chip.label}</span>
                    </button>
                  );
                })}

                {/* 4. 24 Hours Toggle Filter */}
                <button
                  onClick={() => setIs24HoursFilter((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-full text-xs font-black shrink-0 transition-all flex items-center gap-1.5 shadow-sm active:scale-95 ${
                    is24HoursFilter
                      ? "bg-slate-900 text-amber-300 border border-slate-800 shadow-slate-950/30"
                      : "bg-white/95 text-slate-800 hover:bg-slate-100 border border-slate-200/90"
                  }`}
                >
                  <Clock size={13} className={is24HoursFilter ? "text-amber-300" : "text-indigo-600"} />
                  <span>เปิด 24 ชม.</span>
                </button>

                {/* 5. Live Weather Badge (สภาพอากาศสด) */}
                <LiveWeatherBadge
                  userLocation={userLocation}
                  onFilterRainShops={() => setSelectedCategory("ยาง")}
                />

                {/* 6. GPS Actual Location Chip */}
                <button
                  onClick={requestCurrentLocation}
                  disabled={isLocating}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300/80 text-xs font-black rounded-full shrink-0 flex items-center gap-1.5 active:scale-95 transition shadow-sm"
                  title="ดึงพิกัดจริงจาก GPS มือถือ"
                >
                  <LocateFixed size={13} className={isLocating ? "animate-spin text-emerald-600" : "text-emerald-600"} />
                  <span>{isLocating ? "ค้นหา..." : "พิกัดจริง"}</span>
                </button>

                {/* 7. Quick Demo Location: Ubon U */}
                <button
                  onClick={() => {
                    const coords: [number, number] = [15.1185, 104.9020];
                    setUserLocation(coords);
                    setGpsStatus("granted");
                    setShops((prev) =>
                      prev
                        .map((s) => ({
                          ...s,
                          dist_meters: calculateDistanceMeters(coords[0], coords[1], s.latitude, s.longitude),
                        }))
                        .sort((a, b) => (a.dist_meters || 0) - (b.dist_meters || 0))
                    );
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-black shrink-0 transition active:scale-95 flex items-center gap-1.5 shadow-sm ${
                    userLocation[0] === 15.1185 && userLocation[1] === 104.9020
                      ? "bg-[#1a73e8] text-white shadow-blue-500/25 border border-[#1a73e8]"
                      : "bg-white/95 backdrop-blur-md text-slate-700 hover:bg-slate-50 border border-slate-200/90"
                  }`}
                  title="จำลองพิกัด มหาวิทยาลัยอุบลราชธานี"
                >
                  <MapPin size={13} />
                  <span>ม.อุบลฯ</span>
                </button>

                {/* 8. Quick Demo Location: Gate 3 */}
                <button
                  onClick={() => {
                    const coords: [number, number] = [15.1160, 104.9113];
                    setUserLocation(coords);
                    setGpsStatus("granted");
                    setShops((prev) =>
                      prev
                        .map((s) => ({
                          ...s,
                          dist_meters: calculateDistanceMeters(coords[0], coords[1], s.latitude, s.longitude),
                        }))
                        .sort((a, b) => (a.dist_meters || 0) - (b.dist_meters || 0))
                    );
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-black shrink-0 transition active:scale-95 flex items-center gap-1.5 shadow-sm ${
                    userLocation[0] === 15.1160 && userLocation[1] === 104.9113
                      ? "bg-[#1a73e8] text-white shadow-blue-500/25 border border-[#1a73e8]"
                      : "bg-white/95 backdrop-blur-md text-slate-700 hover:bg-slate-50 border border-slate-200/90"
                  }`}
                  title="จำลองพิกัด ประตู 3 ม.อุบลฯ"
                >
                  <Compass size={13} />
                  <span>ประตู 3</span>
                </button>
                </div>
              </div>
            </>
          )}

          {/* GPS Alert Notification if any */}
          {gpsErrorMsg && (
            <div className="w-full max-w-2xl mx-auto mt-1.5 p-2 bg-amber-400 text-slate-950 text-[11px] rounded-2xl font-bold shadow-md flex items-center justify-between gap-2 border border-amber-500 pointer-events-auto animate-in fade-in">
              <div className="flex items-center gap-1.5">
                <AlertTriangle size={14} className="shrink-0" />
                <span>{gpsErrorMsg}</span>
              </div>
              <button onClick={() => setGpsErrorMsg("")} className="font-black px-1">✕</button>
            </div>
          )}
        </header>

        {/* ============================================================ */}
        {/* 3. RIGHT-SIDE FLOATING ACTION CONTROLS (ภาพ Screen 1 & 2) */}
        {/* ============================================================ */}
        <div className="absolute right-4 md:right-6 top-34 z-20 flex flex-col gap-2.5 pointer-events-auto">
          {/* Button 1: Compass / GPS Locate */}
          <button
            onClick={requestCurrentLocation}
            className="w-11 h-11 bg-white/95 backdrop-blur-xl rounded-full shadow-[0_4px_16px_rgba(0,0,0,0.12)] border border-gray-100 flex items-center justify-center text-[#1a73e8] hover:bg-blue-50 active:scale-90 transition"
            title="ระบุตำแหน่งของคุณ (GPS)"
          >
            <LocateFixed size={20} className={isLocating ? "animate-spin" : "stroke-[2.5]"} />
          </button>

          {/* Button 2: Directions / Route Toggle */}
          <button
            onClick={() => {
              if (selectedShop) {
                setIsArcOpen(true);
              } else if (filteredShops.length > 0) {
                setSelectedShop(filteredShops[0]);
                setIsArcOpen(true);
              }
            }}
            className={`w-11 h-11 rounded-full shadow-[0_4px_16px_rgba(0,0,0,0.12)] border flex items-center justify-center transition active:scale-90 ${selectedShop
                ? "bg-[#1a73e8] text-white border-[#1a73e8]"
                : "bg-white/95 backdrop-blur-xl text-gray-700 border-gray-100 hover:bg-slate-50"
              }`}
            title="ดูเส้นทางนำทาง OSRM"
          >
            <Navigation size={20} className={selectedShop ? "fill-white" : "text-[#1a73e8] stroke-[2.5]"} />
          </button>

          {/* Button 3: Toggle Rating Labels on Map Pins */}
          <button
            onClick={() => setMarkerStyle((prev) => (prev === "pokemon" ? "grab" : "pokemon"))}
            className="w-11 h-11 bg-white/95 backdrop-blur-xl rounded-full shadow-[0_4px_16px_rgba(0,0,0,0.12)] border border-gray-100 flex items-center justify-center text-gray-700 hover:bg-slate-50 active:scale-90 transition"
            title="สลับการแสดงคะแนนดาวใต้หมุดแผนที่"
          >
            <Layers size={19} className={markerStyle === "grab" ? "text-[#1a73e8]" : "text-slate-600"} />
          </button>
        </div>

        {/* ============================================================ */}
        {/* 4. BOTTOM FLOATING NEARBY CAROUSEL + "ASK AI" CAPSULE */}
        {/* ============================================================ */}
        {!selectedShop && !isArcOpen && (
          <div className="fixed bottom-[78px] inset-x-0 z-20 flex flex-col items-center gap-2 pointer-events-none px-3 max-w-2xl mx-auto animate-in slide-in-from-bottom-3 duration-200">
            {/* Collapsible Nearby Shops Quick Strip */}
            <div className="w-full flex flex-col items-center gap-1.5">
              <div className="w-full flex items-center justify-between px-1 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => setIsNearbyStripOpen((prev) => !prev)}
                  className="px-3 py-1 rounded-full bg-slate-900/90 hover:bg-slate-900 text-white backdrop-blur-md text-[11px] font-black shadow-md flex items-center gap-1.5 transition"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>อู่ใกล้คุณ ({filteredShops.length} แห่ง)</span>
                  <span className="text-[10px] text-slate-300 ml-0.5">
                    {isNearbyStripOpen ? "ซ่อน ▾" : "แสดง ▴"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSavedDrawerTab("nearby");
                    setIsSavedDrawerOpen(true);
                  }}
                  className="px-3 py-1 rounded-full bg-white/95 hover:bg-white text-[#1a73e8] border border-slate-200 text-[11px] font-black shadow-sm transition"
                >
                  ดูรายการทั้งหมด →
                </button>
              </div>

              {isNearbyStripOpen && filteredShops.length > 0 && (
                <div className="w-full overflow-x-auto no-scrollbar flex items-center gap-2.5 py-1 pointer-events-auto">
                  {filteredShops.slice(0, 6).map((shop) => {
                    const firstPrice = shop.services?.[0];
                    return (
                      <button
                        key={shop.id}
                        type="button"
                        onClick={() => handleSelectShop(shop)}
                        className="w-56 shrink-0 text-left bg-white/95 hover:bg-white backdrop-blur-xl rounded-2xl p-2.5 shadow-[0_6px_20px_rgba(15,23,42,0.12)] border border-slate-200/80 flex items-center gap-2.5 active:scale-[0.98] transition group"
                      >
                        <img
                          src={shop.image_url || "/shops/shop-1_photo1.jpg"}
                          alt={shop.name}
                          className="w-13 h-13 rounded-xl object-cover border border-slate-100 shrink-0 bg-slate-100"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-1 text-[10px]">
                            <span className="font-black text-[#1a73e8]">
                              {shop.dist_meters ? `${(shop.dist_meters / 1000).toFixed(1)} กม.` : "ใกล้คุณ"}
                            </span>
                            <span className="font-black text-amber-500">★ {shop.rating_avg}</span>
                          </div>
                          <h4 className="text-xs font-black text-slate-900 truncate group-hover:text-[#1a73e8] transition-colors">
                            {shop.name}
                          </h4>
                          <div className="flex items-center justify-between gap-1 text-[10px]">
                            <span className="text-emerald-700 font-bold truncate">
                              {shop.open_status || "เปิดอยู่"}
                            </span>
                            {firstPrice ? (
                              <span className="text-amber-700 font-black bg-amber-50 px-1.5 py-0.2 rounded shrink-0">
                                เริ่ม ฿{firstPrice.minPrice}
                              </span>
                            ) : (
                              <span className="text-slate-400 truncate">{shop.category}</span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* AI Prompt Capsule */}
            <div
              onClick={() => handleTriggerAI()}
              className="w-full max-w-xl bg-white/95 backdrop-blur-2xl rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-slate-200/80 px-4 py-2 flex items-center justify-between gap-2.5 pointer-events-auto cursor-pointer hover:bg-white active:scale-[0.99] transition group"
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-600 flex items-center justify-center text-white shrink-0 shadow-sm">
                  <Sparkles size={14} className="animate-pulse" />
                </div>
                <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900 transition-colors truncate">
                  รถมีอาการผิดปกติ? กดให้ช่าง AI วิเคราะห์สาเหตุและแนะนำอู่...
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <div className="px-3 py-1 rounded-full bg-[#1a73e8] group-hover:bg-[#1557b0] text-white text-[11px] font-black flex items-center gap-1 shadow-sm transition">
                  <span>วิเคราะห์</span>
                  <Send size={12} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* 5. SEMICIRCULAR TRANSPORT MODE ARC SELECTOR (ภาพ Screen 2 & 4) */}
        {/* ============================================================ */}
        <TransportArcSelector
          isOpen={isArcOpen}
          selectedMode={transportMode}
          onSelectMode={(mode) => setTransportMode(mode)}
          onClose={() => {
            setIsArcOpen(false);
            setIsNavigating(false);
          }}
          roadDistanceKm={roadDistanceKm}
          roadDurationMin={roadDurationMin}
        />

        {/* ============================================================ */}
        {/* 6. RICH SHOP DETAIL BOTTOM SHEET (Dakshina Chitra Heritage) */}
        {/* ============================================================ */}
        <ShopDetailSheet
          shop={selectedShop}
          isOpen={selectedShop !== null && !isNavigating}
          onClose={() => setSelectedShop(null)}
          userDistanceMeters={selectedShop?.dist_meters}
          roadDistanceKm={roadDistanceKm}
          roadDurationMin={roadDurationMin}
          onStartNavigation={() => {
            setIsNavigating(true);
            setIsArcOpen(true);
          }}
          onOpenReviewModal={() => setIsReviewModalOpen(true)}
          isSaved={selectedShop ? savedShops.includes(selectedShop.id) : false}
          onToggleSave={handleToggleSaveShop}
        />

        {/* ============================================================ */}
        {/* 7. BOTTOM NAVIGATION BAR (Google Maps Redesign Style) */}
        {/* ============================================================ */}
        <GrabBottomNav
          activeTab={activeTab}
          onTabChange={handleNavTabChange}
          isArcOpen={isArcOpen}
          isNavigating={isNavigating}
          onToggleArc={() => {
            if (isNavigating || isArcOpen) {
              setIsNavigating(false);
              setIsArcOpen(false);
            } else {
              setIsArcOpen(true);
            }
          }}
          onCancelNavigation={() => {
            setIsNavigating(false);
            setIsArcOpen(false);
          }}
          savedCount={savedShops.length}
        />

        {/* ============================================================ */}
        {/* 8. DRAWER: SAVED SHOPS & NEARBY DIRECTORY */}
        {/* ============================================================ */}
        <Drawer.Root open={isSavedDrawerOpen} onOpenChange={setIsSavedDrawerOpen}>
          <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-black/45 z-40 backdrop-blur-xs" />
            <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[82vh] fixed inset-x-0 bottom-0 z-50 p-5 shadow-2xl outline-none max-w-xl w-full mx-auto">
              <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab" />
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Bookmark size={20} className="text-[#1a73e8]" />
                  <h3 className="text-base font-black text-gray-900">อู่ที่บันทึกไว้ &amp; อู่ใกล้ฉัน</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSavedDrawerOpen(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Sub-tabs: Saved vs All Nearby */}
              <div className="flex bg-slate-100 p-1 rounded-2xl mt-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setSavedDrawerTab("saved")}
                  className={`flex-1 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition ${
                    savedDrawerTab === "saved"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Bookmark size={13} className={savedDrawerTab === "saved" ? "text-rose-500 fill-rose-500" : ""} />
                  <span>บันทึกไว้ ({savedShops.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSavedDrawerTab("nearby")}
                  className={`flex-1 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition ${
                    savedDrawerTab === "nearby"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <MapPin size={13} className={savedDrawerTab === "nearby" ? "text-[#1a73e8]" : ""} />
                  <span>อู่ใกล้ฉันทั้งหมด ({filteredShops.length})</span>
                </button>
              </div>

              <div className="overflow-y-auto space-y-2.5 pt-3 flex-1 no-scrollbar">
                {(() => {
                  const listToShow =
                    savedDrawerTab === "saved"
                      ? shops.filter((s) => savedShops.includes(s.id))
                      : filteredShops;

                  if (listToShow.length === 0) {
                    return (
                      <div className="py-12 px-4 text-center space-y-2 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                        <Bookmark size={32} className="mx-auto text-slate-300" />
                        <p className="text-xs font-black text-slate-700">
                          {savedDrawerTab === "saved"
                            ? "ยังไม่มีอู่ที่คุณกดบันทึกไว้"
                            : "ไม่พบอู่ซ่อมรถตามตัวกรองที่เลือก"}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {savedDrawerTab === "saved"
                            ? "แตะเลือกร้านบนแผนที่แล้วกดปุ่ม 'บันทึก' มุมขวาบนของการ์ดร้าน เพื่อเก็บอู่ประจำไว้ติดต่อฉุกเฉิน"
                            : "ลองล้างตัวกรองหมวดหมู่ด้านบนเพื่อดูร้านทั้งหมด"}
                        </p>
                        {savedDrawerTab === "saved" && (
                          <button
                            type="button"
                            onClick={() => setSavedDrawerTab("nearby")}
                            className="mt-2 px-4 py-2 bg-[#1a73e8] text-white rounded-xl text-xs font-black"
                          >
                            ดูรายชื่ออู่ใกล้ฉันทั้งหมด
                          </button>
                        )}
                      </div>
                    );
                  }

                  return listToShow.map((shop) => (
                    <div
                      key={shop.id}
                      onClick={() => {
                        handleSelectShop(shop);
                        setIsSavedDrawerOpen(false);
                      }}
                      className="p-3 bg-slate-50 hover:bg-blue-50/60 border border-slate-200/80 rounded-2xl cursor-pointer transition flex items-center justify-between gap-3 group active:scale-[0.99]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={shop.image_url || "/shops/shop-1_photo1.jpg"}
                          alt={shop.name}
                          className="w-13 h-13 rounded-xl object-cover border border-slate-200 shrink-0 bg-white"
                        />
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-white border border-gray-200 text-gray-700 rounded-md">
                              {shop.category}
                            </span>
                            <span className="text-[10px] text-emerald-600 font-bold">
                              {shop.open_status || "เปิดอยู่"}
                            </span>
                            <span className="text-[10px] text-amber-500 font-black">★ {shop.rating_avg}</span>
                          </div>
                          <h4 className="text-xs font-black text-gray-900 leading-tight group-hover:text-[#1a73e8] transition-colors truncate">
                            {shop.name}
                          </h4>
                          <p className="text-[11px] text-gray-500 truncate max-w-[230px]">{shop.address}</p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 flex items-center gap-2">
                        <div>
                          <p className="text-xs font-black text-[#1a73e8]">
                            {shop.dist_meters ? (shop.dist_meters / 1000).toFixed(1) : "0.5"} กม.
                          </p>
                          <p className="text-[10px] text-gray-400">~{calculateETA(shop.dist_meters || 1000)} นาที</p>
                        </div>
                        <ChevronRight size={16} className="text-gray-400 group-hover:text-[#1a73e8] transition-transform" />
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>

        {/* ============================================================ */}
        {/* 9. MODALS & POPUPS */}
        {/* ============================================================ */}
        <AIDiagnosticModal
          isOpen={isAIModalOpen}
          onClose={() => setIsAIModalOpen(false)}
          onApplyFilter={(cat) => {
            setSelectedCategory(cat);
            setSearchQuery("");
          }}
        />

        <SOSModal
          isOpen={isSOSModalOpen}
          onClose={() => setIsSOSModalOpen(false)}
          userLocation={userLocation}
        />

        <ReviewModal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          shop={selectedShop}
          onReviewSubmitted={handleReviewSubmitted}
        />

        {/* 10. NEW FEATURE MODALS */}
        <VoiceSearchModal
          isOpen={isVoiceSearchOpen}
          onClose={() => setIsVoiceSearchOpen(false)}
          onApplyVoiceSearch={handleApplyVoiceSearch}
        />

        <FairPriceModal
          isOpen={isFairPriceOpen}
          onClose={() => setIsFairPriceOpen(false)}
        />

        <PreTripChecklistModal
          isOpen={isChecklistOpen}
          onClose={() => setIsChecklistOpen(false)}
        />

        <MaintenanceLogModal
          isOpen={isMaintenanceOpen}
          onClose={() => setIsMaintenanceOpen(false)}
          onOpenChecklist={() => setIsChecklistOpen(true)}
          onOpenFairPrice={() => setIsFairPriceOpen(true)}
        />

        <OfflineEmergencyModal
          isOpen={isOfflineOpen}
          onClose={() => setIsOfflineOpen(false)}
        />

        {/* 11. PWA INSTALL BANNER */}
        <PWAInstallBanner />

        {/* 12. GAME SPLASH / LOADING SCREEN */}
        <GameSplashScreen
          isOpen={isGameSplashOpen}
          onComplete={() => setIsGameSplashOpen(false)}
        />

        {/* 13. OFFLINE EMERGENCY BANNER NOTIFICATION */}
        {isOffline && (
          <div className="fixed top-3 inset-x-3 z-50 max-w-xl mx-auto bg-rose-600 text-white px-3.5 py-2.5 rounded-2xl shadow-xl flex items-center justify-between text-xs font-bold border border-rose-400/50 animate-bounce">
            <div className="flex items-center gap-2">
              <WifiOff size={16} />
              <span>ไม่มีสัญญาณอินเทอร์เน็ต</span>
            </div>
            <button
              onClick={() => setIsOfflineOpen(true)}
              className="px-2.5 py-1 bg-white text-rose-600 rounded-xl text-[11px] font-black active:scale-95 transition shadow-sm"
            >
              โทรขอความช่วยเหลือ
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
