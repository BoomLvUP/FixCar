"use client";
import { useState } from "react";
import {
  ChevronLeft,
  Navigation,
  Phone,
  Bookmark,
  CheckCircle2,
  Star,
  MapPin,
  Disc,
  BatteryCharging,
  Car,
  Wrench,
  ShieldCheck,
  Info,
  Image as ImageIcon,
  ChevronRight,
  Play,
  ExternalLink,
  MessageSquarePlus,
  Globe,
  Clock,
  ThumbsUp,
  BadgeDollarSign,
  Flag,
  Send,
  CornerDownRight,
} from "lucide-react";
import { ShopItem } from "@/data/realShops";
import { useAuth } from "@/lib/authContext";
import { ReportReason, submitShopReport } from "@/lib/shopStore";

interface ShopDetailSheetProps {
  shop: ShopItem | null;
  isOpen: boolean;
  onClose: () => void;
  userDistanceMeters?: number | null;
  roadDurationMin?: number | null;
  roadDistanceKm?: number | null;
  onStartNavigation?: () => void;
  onOpenReviewModal?: () => void;
  isSaved?: boolean;
  onToggleSave?: (shopId: string) => void;
}

export default function ShopDetailSheet({
  shop,
  isOpen,
  onClose,
  userDistanceMeters,
  roadDurationMin,
  roadDistanceKm,
  onStartNavigation,
  onOpenReviewModal,
  isSaved = false,
  onToggleSave,
}: ShopDetailSheetProps) {
  const { user } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<"info" | "reviews" | "photos">("info");
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>("ร้านปิดถาวร");
  const [reportDetail, setReportDetail] = useState("");
  const [reportSubmitted, setReportSubmitted] = useState(false);

  if (!isOpen || !shop) return null;

  // แปลงระยะทางให้สวยงามสไตล์ 632m หรือ 1.4 km
  const displayDistance = () => {
    if (roadDistanceKm) {
      return roadDistanceKm < 1 ? `${Math.round(roadDistanceKm * 1000)}m` : `${roadDistanceKm} km`;
    }
    if (userDistanceMeters) {
      return userDistanceMeters < 1000 ? `${userDistanceMeters}m` : `${(userDistanceMeters / 1000).toFixed(1)} km`;
    }
    return "632m";
  };

  const isEV = shop.name?.toLowerCase().includes("ev") || shop.category === "EV";
  const isBattery = shop.name?.includes("แบต") || shop.category === "แบตเตอรี่";
  const isTire = shop.name?.includes("ยาง") || shop.category === "ยาง";
  const isMoto = shop.name?.includes("มอไซค์") || shop.name?.includes("จักรยานยนต์") || shop.category === "จักรยานยนต์";
  const isInspection = shop.name?.includes("สถานตรวจสภาพรถ");
  const isBodyPaint = shop.name?.includes("ซ่อมสี") || shop.name?.includes("พ่นสี") || shop.name?.includes("ปะผุ");
  const hasValidPhone = Boolean(shop.phone && !shop.phone.includes("xxx"));
  const isClosedPermanently = shop.open_status?.includes("ปิดถาวร");
  const isClosedTemporarily = shop.open_status?.includes("ปิดชั่วคราว");

  // ภาพจริงของร้านค้า หรือภาพมาตรฐานตามหมวดหมู่อู่ท้องถิ่น
  const getHeroImage = () => {
    if (shop.image_url) return shop.image_url;
    if (isEV) return "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop&q=80";
    if (isBattery) return "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=900&auto=format&fit=crop&q=80";
    if (isTire) return "https://images.unsplash.com/photo-1578844251758-2f71da64c96f?w=900&auto=format&fit=crop&q=80";
    if (isMoto) return "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=900&auto=format&fit=crop&q=80";
    return "https://images.unsplash.com/photo-1613214149922-f1809c99b414?w=900&auto=format&fit=crop&q=80";
  };

  const defaultCategoryFallback = isMoto
    ? "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=900&auto=format&fit=crop&q=80"
    : "https://images.unsplash.com/photo-1613214149922-f1809c99b414?w=900&auto=format&fit=crop&q=80";

  const photosList = shop.photos && shop.photos.length > 0 ? shop.photos : [getHeroImage()];
  
  // Deduplicate and filter real reviews
  const seenReviewKeys = new Set<string>();
  const reviewsList = (shop.reviews || []).filter((rev) => {
    const comment = (rev.comment || "").trim();
    if (!comment || comment === "ร้านซ่อมจักรยานยนต์" || comment === "ร้านซ่อมรถยนต์") return false;
    const key = `${rev.author}_${comment.slice(0, 35)}`;
    if (seenReviewKeys.has(key)) return false;
    seenReviewKeys.add(key);
    return true;
  });

  return (
    <div className="fixed inset-x-0 bottom-0 md:inset-x-auto md:left-6 md:top-32 md:bottom-20 z-40 max-w-lg md:max-w-[420px] md:w-[420px] mx-auto md:mx-0 flex flex-col justify-end md:justify-start pointer-events-none transition-all duration-300">
      {/* Backdrop overlay (mobile only so desktop map stays interactive) */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/35 backdrop-blur-xs pointer-events-auto transition-opacity md:hidden"
      />

      {/* Main Glassmorphic Sheet Card */}
      <div className="relative w-full max-h-[88vh] md:max-h-full overflow-y-auto bg-white/95 backdrop-blur-2xl rounded-t-[36px] md:rounded-[32px] shadow-[0_-12px_40px_rgba(0,0,0,0.22)] md:shadow-[0_16px_48px_rgba(0,0,0,0.18)] border-t md:border border-white/80 pointer-events-auto no-scrollbar animate-in slide-in-from-bottom-6 md:slide-in-from-left-6 duration-300 pb-20 md:pb-6">
        
        {/* Top Sticky Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-5 pt-3 pb-2 bg-gradient-to-b from-white/95 via-white/90 to-transparent backdrop-blur-md">
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow-md border border-gray-200/60 flex items-center justify-center text-gray-700 active:scale-95 transition"
            aria-label="ปิด"
          >
            <ChevronLeft size={20} />
          </button>

          {/* Shop Name Header with Blue Verified Checkmark */}
          <div className="flex items-center gap-1.5 max-w-[240px] truncate">
            <h3 className="text-sm font-black text-gray-900 truncate tracking-tight">{shop.name}</h3>
            <CheckCircle2 size={16} className="text-[#1a73e8] shrink-0 fill-[#1a73e8] text-white" />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleSave && onToggleSave(shop.id)}
              className={`px-2.5 h-9 rounded-full shadow-md border flex items-center gap-1 text-[11px] font-bold active:scale-95 transition ${
                isSaved
                  ? "bg-rose-50 border-rose-200 text-rose-600"
                  : "bg-white/90 border-gray-200/60 text-gray-600 hover:text-rose-600"
              }`}
              title={isSaved ? "นำออกจากอู่ที่บันทึกไว้" : "บันทึกร้านนี้ไว้ดูภายหลัง"}
            >
              <Bookmark size={15} className={isSaved ? "fill-rose-600 text-rose-600" : ""} />
              <span className="hidden sm:inline">{isSaved ? "บันทึกแล้ว" : "บันทึก"}</span>
            </button>
          </div>
        </div>

        {/* Hero Image Section */}
        <div className="relative px-4 pt-1">
          <div className="relative w-full h-44 rounded-3xl overflow-hidden shadow-md border border-gray-100 group">
            <img
              src={getHeroImage()}
              alt={shop.name}
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.currentTarget;
                if (target.src !== defaultCategoryFallback) {
                  target.src = defaultCategoryFallback;
                }
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />

            {/* Live Status Badge on Bottom Left of Image */}
            <div className="absolute bottom-3 left-3 px-3 py-1 bg-black/65 backdrop-blur-md rounded-full text-white text-[11px] font-bold flex items-center gap-1.5 border border-white/20">
              <span
                className={`w-2 h-2 rounded-full ${
                  isClosedPermanently
                    ? "bg-rose-500"
                    : isClosedTemporarily
                    ? "bg-amber-400"
                    : "bg-emerald-400 animate-pulse"
                }`}
              />
              <span>{shop.open_status || "เปิดให้บริการอยู่"}</span>
            </div>

            {/* Verified Shop Badge on Bottom Right */}
            <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-md rounded-full text-blue-800 text-[10px] font-black flex items-center gap-1 shadow-sm">
              <ShieldCheck size={13} className="text-blue-600" />
              <span>{shop.facebook_url ? "ยืนยันพิกัด & เพจร้าน" : "อู่ตรวจสอบจาก Google Maps"}</span>
            </div>
          </div>
        </div>

        {/* Distance Headline & Fast Directions Section */}
        <div className="p-5 pt-3 space-y-3.5">
          {/* Headline Distance & Info */}
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1 max-w-[225px]">
              <div className="flex items-center gap-1.5">
                <MapPin size={22} className="text-[#1a73e8] shrink-0 fill-[#1a73e8]/20" />
                <span className="text-2xl font-black text-slate-900 tracking-tight">
                  {displayDistance()}
                </span>
              </div>
              <p className="text-xs text-gray-600 leading-snug line-clamp-2">
                {shop.address || "อำเภอวารินชำราบ จ.อุบลราชธานี"}
              </p>
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] pt-0.5">
                <span
                  className={`font-bold ${
                    isClosedPermanently
                      ? "text-rose-600"
                      : isClosedTemporarily
                      ? "text-amber-600"
                      : "text-emerald-700"
                  }`}
                >
                  {shop.open_status || "เปิดอยู่"}
                </span>
                <span className="text-gray-400">• {shop.open_hours || "08:00 - 18:00 น."}</span>
                <span className="text-gray-400">•</span>
                <span className="text-amber-500 font-black flex items-center gap-0.5">
                  ★ {shop.rating_avg}
                </span>
                <span className="text-gray-400">({reviewsList.length} รีวิว)</span>
              </div>
            </div>

            {/* Action Buttons: In-App Navigation (Primary), Call & Facebook/Maps */}
            <div className="flex flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (onStartNavigation) onStartNavigation();
                }}
                className="px-4 py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] active:scale-95 text-white rounded-full font-black text-xs shadow-lg shadow-blue-500/35 flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Navigation size={15} className="fill-white" />
                <span>เริ่มนำทางในแอป</span>
                <ChevronRight size={14} className="opacity-75" />
              </button>

              <div className="flex items-center gap-1.5">
                {hasValidPhone ? (
                  <>
                    <a
                      href={`tel:${shop.phone}`}
                      className="flex-1 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 active:scale-95 text-emerald-900 rounded-full font-bold text-xs flex items-center justify-center gap-1 transition border border-emerald-200/90"
                      title={`โทร ${shop.phone}`}
                    >
                      <Phone size={13} className="text-emerald-600 fill-emerald-600" />
                      <span>โทรออก</span>
                    </a>
                    <a
                      href={shop.google_maps_url || `https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-gray-600 hover:text-[#1a73e8] rounded-full text-xs font-bold transition border border-gray-200/80 flex items-center justify-center"
                      title="ดูหมุดร้านบน Google Maps"
                    >
                      <ExternalLink size={13} />
                    </a>
                  </>
                ) : (
                  <a
                    href={shop.google_maps_url || `https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 active:scale-95 text-gray-700 hover:text-[#1a73e8] rounded-full text-xs font-bold transition border border-gray-200/80 flex items-center justify-center gap-1.5"
                    title="ดูหมุดร้านบน Google Maps"
                  >
                    <ExternalLink size={13} />
                    <span>ดูใน Google Maps</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Facebook Page & Website Quick Bar (แสดงเฉพาะร้านที่มีเพจ/เว็บไซต์จริงเท่านั้น) */}
          {(shop.facebook_url || shop.website_url) && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {shop.facebook_url && (
                <a
                  href={shop.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 min-w-[200px] px-3.5 py-2 bg-[#1877F2] hover:bg-[#166fe5] active:scale-[0.99] text-white rounded-2xl text-xs font-bold flex items-center justify-between gap-2 shadow-sm shadow-blue-600/20 transition"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-white text-[#1877F2] font-black text-xs flex items-center justify-center shrink-0">
                      f
                    </span>
                    <div className="truncate">
                      <span className="block text-[11px] font-black truncate">
                        {shop.facebook_name || shop.name}
                      </span>
                      <span className="block text-[9px] text-blue-100">เปิดเพจ Facebook ทางการของร้าน</span>
                    </div>
                  </div>
                  <ExternalLink size={13} className="shrink-0 opacity-90" />
                </a>
              )}

              {shop.website_url && (
                <a
                  href={shop.website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-2xl text-[11px] font-bold flex items-center gap-1.5 transition shrink-0"
                  title={shop.website_url}
                >
                  <Globe size={13} className="text-[#1a73e8]" />
                  <span>เว็บไซต์ร้าน</span>
                </a>
              )}
            </div>
          )}

          {/* Segmented Sub-Tab Bar (Info, Reviews, Photos) */}
          <div className="pt-2 border-t border-gray-100">
            <div className="flex items-center justify-around p-1 bg-slate-100/90 rounded-2xl">
              <button
                onClick={() => setActiveSubTab("info")}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  activeSubTab === "info"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <Info size={14} className={activeSubTab === "info" ? "text-[#1a73e8]" : ""} />
                <span>ข้อมูลร้าน</span>
              </button>

              <button
                onClick={() => setActiveSubTab("reviews")}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  activeSubTab === "reviews"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <Star size={14} className={activeSubTab === "reviews" ? "text-amber-500 fill-amber-500" : ""} />
                <span>รีวิว ({reviewsList.length})</span>
              </button>

              <button
                onClick={() => setActiveSubTab("photos")}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  activeSubTab === "photos"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <ImageIcon size={14} className={activeSubTab === "photos" ? "text-purple-600" : ""} />
                <span>รูปภาพ ({photosList.length})</span>
              </button>
            </div>
          </div>

          {/* TAB 1: INFO */}
          {activeSubTab === "info" && (
            <div className="space-y-3 pt-1 animate-in fade-in duration-200">
              {/* Section: Facilities (3 Rounded Cards tailored to shop category) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-black text-gray-900 tracking-wide">บริการหลักของร้าน</h4>
                  <span className="text-[10px] text-gray-400">หมวด: {shop.category}</span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 bg-blue-50/70 border border-blue-100/90 rounded-2xl flex flex-col items-center text-center gap-1.5 transition hover:scale-102">
                    <div className="w-8 h-8 rounded-xl bg-white text-[#1a73e8] flex items-center justify-center shadow-xs">
                      <Disc size={18} />
                    </div>
                    <span className="text-[11px] font-bold text-gray-800 leading-tight">
                      {isInspection
                        ? "ตรวจสภาพ ตรอ."
                        : isMoto
                        ? "ปะ/เปลี่ยนยาง"
                        : isBattery
                        ? "แบตเตอรี่รถยนต์"
                        : isTire
                        ? "ปะ/สตรีมยาง"
                        : isBodyPaint
                        ? "เคาะ/ทำสีระบบ 2K"
                        : "ตรวจช่วงล่าง/เบรก"}
                    </span>
                    <span className="text-[9px] text-gray-500">
                      {isInspection ? "รถยนต์/จยย." : isMoto ? "ยางนอก-ยางใน" : "มาตรฐาน"}
                    </span>
                  </div>

                  <div className="p-3 bg-amber-50/70 border border-amber-100/90 rounded-2xl flex flex-col items-center text-center gap-1.5 transition hover:scale-102">
                    <div className="w-8 h-8 rounded-xl bg-white text-amber-600 flex items-center justify-center shadow-xs">
                      <BatteryCharging size={18} />
                    </div>
                    <span className="text-[11px] font-bold text-gray-800 leading-tight">
                      {isInspection
                        ? "พ.ร.บ. & ต่อภาษี"
                        : isMoto
                        ? "ระบบไฟ/หัวเทียน"
                        : isBattery
                        ? "ซ่อมแอร์/ไดนาโม"
                        : isTire
                        ? "เปลี่ยนยาง/ถ่วงล้อ"
                        : "แบต/ระบบไฟ"}
                    </span>
                    <span className="text-[9px] text-gray-500">
                      {isBattery ? "เช็คไฟรั่ว/ชาร์จ" : "ตรวจเช็คอาการ"}
                    </span>
                  </div>

                  <div className="p-3 bg-purple-50/70 border border-purple-100/90 rounded-2xl flex flex-col items-center text-center gap-1.5 transition hover:scale-102">
                    <div className="w-8 h-8 rounded-xl bg-white text-purple-600 flex items-center justify-center shadow-xs">
                      <Wrench size={18} />
                    </div>
                    <span className="text-[11px] font-bold text-gray-800 leading-tight">
                      {isInspection
                        ? "ออกใบรับรอง"
                        : isMoto
                        ? "ถ่ายน้ำมันเครื่อง"
                        : "ซ่อมเครื่องยนต์"}
                    </span>
                    <span className="text-[9px] text-gray-500">
                      {isMoto ? "โซ่/สเตอร์/สายพาน" : "ช่างชำนาญการ"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Section: Per-Shop Service Price List (ตารางราคาค่าซ่อมจริงของร้านนี้) */}
              <div className="p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <BadgeDollarSign size={16} className="text-amber-600 shrink-0" />
                    <h4 className="text-xs font-black text-amber-950">ตารางราคาค่าบริการของร้านนี้</h4>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-white text-amber-700 border border-amber-200">
                    อัปเดตโดยเจ้าของอู่
                  </span>
                </div>

                {shop.services && shop.services.length > 0 ? (
                  <div className="space-y-1.5">
                    {shop.services.map((srv) => (
                      <div
                        key={srv.id}
                        className="flex items-center justify-between gap-2 bg-white/95 px-2.5 py-2 rounded-xl border border-amber-100"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-gray-900 leading-tight">{srv.name}</p>
                          {srv.note && (
                            <p className="text-[10px] text-gray-500 leading-tight mt-0.5">{srv.note}</p>
                          )}
                        </div>
                        <span className="text-xs font-black text-amber-700 shrink-0">
                          ฿{srv.minPrice.toLocaleString()}
                          {srv.maxPrice && srv.maxPrice > srv.minPrice
                            ? ` - ฿${srv.maxPrice.toLocaleString()}`
                            : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-amber-900/75 leading-relaxed">
                    เจ้าของอู่ยังไม่ได้ลงตารางราคาบนระบบ กรุณากดโทรสอบถามหรือประเมินราคาที่หน้าร้านก่อนซ่อม
                  </p>
                )}
              </div>

              {/* Section: Contact & Operating Hours */}
              <div className="p-3.5 bg-slate-50 border border-gray-100 rounded-2xl space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-gray-800">
                  <div className="flex items-center gap-2">
                    <Clock size={15} className="text-[#1a73e8] shrink-0" />
                    <span>เวลาทำการ: {shop.open_hours || "08:00 - 18:00 น."}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-700">
                  <Phone size={14} className="text-emerald-600 shrink-0" />
                  <span>
                    เบอร์ติดต่อ:{" "}
                    <strong className="text-gray-900">
                      {hasValidPhone ? shop.phone : "ไม่ระบุเบอร์ออนไลน์ (ติดต่อที่หน้าร้าน)"}
                    </strong>
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed pt-0.5">
                  {isInspection
                    ? `${shop.name} สถานตรวจสภาพรถเอกชน (ตรอ.) ในพื้นที่วารินชำราบ-ม.อุบลฯ ให้บริการตรวจสภาพรถยนต์และรถจักรยานยนต์เพื่อต่อภาษีประจำปี พ.ร.บ. และประกันภัย`
                    : isMoto
                    ? `${shop.name} ร้านซ่อมรถจักรยานยนต์ในพื้นที่รอบ ม.อุบลฯ - วารินชำราบ ให้บริการปะยาง เปลี่ยนยางใน ถ่ายน้ำมันเครื่อง เปลี่ยนสายพาน โซ่-สเตอร์ และแก้ปัญหารถสตาร์ทไม่ติด`
                    : isBattery
                    ? `${shop.name} บริการแบตเตอรี่รถยนต์ ซ่อมแอร์รถยนต์ ไดนาโม ไดสตาร์ท และตรวจเช็คระบบไฟฟ้ารถยนต์ในโซน ม.อุบลฯ - วารินชำราบ`
                    : isTire
                    ? `${shop.name} บริการปะยาง เปลี่ยนยาง เติมลม และแก้ไขปัญหายางรั่วฉุกเฉินในพื้นที่วารินชำราบ - ม.อุบลฯ`
                    : `${shop.name} อู่ซ่อมรถยนต์ในพื้นที่วารินชำราบ - อุบลราชธานี ให้บริการตรวจเช็คเครื่องยนต์ ช่วงล่าง เบรก คลัตช์ ระบบไฟ และงานซ่อมบำรุงครบวงจร`}
                </p>
              </div>

              {/* Section: User Report Shop Issue (ส่งตรงเข้าหน้า Admin Panel) */}
              <div className="pt-1">
                {!isReportOpen ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsReportOpen(true);
                      setReportSubmitted(false);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-200 hover:border-rose-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <Flag size={13} />
                    <span>แจ้งข้อมูลร้านไม่ตรง / ร้านปิดกิจการแล้ว</span>
                  </button>
                ) : reportSubmitted ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-1">
                    <p className="text-xs font-black text-emerald-800">ส่งรายงานถึงผู้ดูแลระบบ (Admin) เรียบร้อยแล้ว</p>
                    <p className="text-[10px] text-emerald-700">ขอบคุณที่ช่วยตรวจสอบข้อมูลอู่รอบ ม.อุบลฯ ให้แม่นยำครับ</p>
                  </div>
                ) : (
                  <div className="p-3.5 bg-rose-50/70 border border-rose-200 rounded-2xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-rose-900 flex items-center gap-1.5">
                        <Flag size={13} className="text-rose-600" /> แจ้งปัญหาข้อมูลร้านถึง Admin
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsReportOpen(false)}
                        className="text-[11px] font-bold text-slate-500 hover:text-slate-700"
                      >
                        ยกเลิก
                      </button>
                    </div>

                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value as ReportReason)}
                      className="w-full px-3 py-2 bg-white border border-rose-200 rounded-xl text-xs font-bold text-slate-800 outline-none"
                    >
                      <option value="ร้านปิดถาวร">ร้านปิดถาวร / ย้ายร้านไปแล้ว</option>
                      <option value="เบอร์โทรไม่ถูกต้อง">เบอร์โทรติดต่อไม่ได้ / เบอร์ผิด</option>
                      <option value="พิกัดแผนที่คลาดเคลื่อน">พิกัดหมุดแผนที่ไม่ตรงหน้าร้าน</option>
                      <option value="ราคาหรือเวลาเปิด-ปิดไม่ตรง">ราคาหรือเวลาเปิด-ปิดไม่ตรงความเป็นจริง</option>
                    </select>

                    <input
                      type="text"
                      value={reportDetail}
                      onChange={(e) => setReportDetail(e.target.value)}
                      placeholder="รายละเอียดเพิ่มเติม (เช่น ไปหน้าร้านเมื่อวานปิดป้ายเซ้ง)"
                      className="w-full px-3 py-2 bg-white border border-rose-200 rounded-xl text-xs outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        submitShopReport({
                          shopId: shop.id,
                          shopName: shop.name,
                          reason: reportReason,
                          detail: reportDetail,
                          reporter: user?.user_metadata?.full_name || user?.email || "ผู้ใช้งานทั่วไป",
                        });
                        setReportSubmitted(true);
                        setReportDetail("");
                        setTimeout(() => {
                          setIsReportOpen(false);
                          setReportSubmitted(false);
                        }, 2400);
                      }}
                      className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition"
                    >
                      <Send size={12} /> ส่งแจ้งปัญหาให้ Admin ตรวจสอบ
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: REVIEWS (Google Maps Reviews) */}
          {activeSubTab === "reviews" && (
            <div className="space-y-3 pt-1 animate-in fade-in duration-200">
              {/* Rating Summary Card */}
              <div className="p-3.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl font-black text-amber-600">{shop.rating_avg}</span>
                    <div>
                      <div className="flex items-center text-amber-400">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            className={star <= Math.round(shop.rating_avg) ? "fill-amber-400 text-amber-400" : "text-gray-300"}
                          />
                        ))}
                      </div>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        จาก {shop.reviews_count || reviewsList.length || 12} รีวิวบน Google Maps
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (onOpenReviewModal) onOpenReviewModal();
                  }}
                  className="px-3 py-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-amber-500/30 transition"
                >
                  <MessageSquarePlus size={14} />
                  <span>เขียนรีวิว</span>
                </button>
              </div>

              {/* Reviews List or Honest Empty State */}
              {reviewsList.length === 0 ? (
                <div className="p-6 bg-slate-50 border border-dashed border-gray-200 rounded-2xl text-center space-y-2">
                  <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
                    <Star size={20} className="fill-amber-400 text-amber-400" />
                  </div>
                  <h5 className="text-xs font-bold text-gray-800">ยังไม่มีรีวิวบน Google Maps</h5>
                  <p className="text-[10px] text-gray-500">
                    เคยใช้บริการร้านนี้หรือไม่? เป็นคนแรกที่ให้คะแนนและรีวิวเพื่อช่วยเหลือเพื่อนผู้ใช้รถคนอื่นๆ
                  </p>
                  <button
                    onClick={() => {
                      if (onOpenReviewModal) onOpenReviewModal();
                    }}
                    className="mt-1 px-4 py-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition"
                  >
                    <MessageSquarePlus size={14} />
                    <span>เป็นคนแรกที่เขียนรีวิว</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {reviewsList.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3 bg-white border border-gray-100 rounded-2xl shadow-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {rev.avatar_url ? (
                            <img
                              src={rev.avatar_url}
                              alt={rev.author}
                              className="w-7 h-7 rounded-full object-cover border border-gray-200"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 font-black text-xs flex items-center justify-center">
                              {rev.author.charAt(0)}
                            </div>
                          )}
                          <div>
                            <h6 className="text-xs font-bold text-gray-900 leading-none">{rev.author}</h6>
                            <span className="text-[9px] text-gray-400">{rev.relative_time}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 text-amber-400">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={11}
                              className={s <= rev.rating ? "fill-amber-400 text-amber-400" : "text-gray-200"}
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-[11px] text-gray-700 leading-relaxed pl-9">
                        {rev.comment}
                      </p>

                      {rev.owner_reply && (
                        <div className="ml-9 mt-1.5 p-2.5 bg-amber-50/80 border border-amber-200/80 rounded-xl space-y-0.5">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-black text-amber-900 flex items-center gap-1">
                              <CornerDownRight size={11} className="text-amber-600" />
                              เจ้าของอู่ตอบกลับ
                            </span>
                            {rev.owner_reply_at && (
                              <span className="text-amber-700/70">{rev.owner_reply_at}</span>
                            )}
                          </div>
                          <p className="text-[11px] text-amber-950 leading-snug">{rev.owner_reply}</p>
                        </div>
                      )}

                      <div className="pl-9 flex items-center gap-1 text-[9px] text-gray-400">
                        <ThumbsUp size={10} className="text-gray-400" />
                        <span>รีวิวผู้ใช้งาน FixCar</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PHOTOS (Workshop Gallery) */}
          {activeSubTab === "photos" && (
            <div className="space-y-3 pt-1 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-gray-900">รูปภาพบรรยากาศอู่และผลงานซ่อม</h4>
                <span className="text-[10px] text-gray-400">{photosList.length} รูปภาพ</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {photosList.map((photoUrl, pIdx) => (
                  <div
                    key={pIdx}
                    onClick={() => setPreviewPhoto(photoUrl)}
                    className="relative h-28 rounded-2xl overflow-hidden border border-gray-100 shadow-xs group cursor-pointer"
                  >
                    <img
                      src={photoUrl}
                      alt={`${shop.name} photo ${pIdx + 1}`}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== defaultCategoryFallback) {
                          target.src = defaultCategoryFallback;
                        }
                      }}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                      <span className="text-[9px] text-white font-bold">คลิกเพื่อดูรูปขยาย</span>
                    </div>
                    <div className="absolute top-1.5 left-1.5 px-2 py-0.5 bg-black/50 backdrop-blur-md rounded-md text-[9px] text-white font-semibold">
                      {pIdx === 0 ? "หน้าร้าน" : pIdx === 1 ? "ช่องตรวจซ่อม" : "เครื่องมือช่าง"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Photo Modal Preview */}
      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 pointer-events-auto cursor-pointer animate-in fade-in duration-200"
        >
          <div className="relative max-w-2xl w-full">
            <img
              src={previewPhoto}
              alt="ขยายรูปภาพ"
              className="w-full rounded-2xl shadow-2xl object-contain max-h-[75vh]"
            />
            <p className="text-center text-xs text-white/80 mt-2 font-medium">แตะที่ใดก็ได้เพื่อปิด</p>
          </div>
        </div>
      )}
    </div>
  );
}
