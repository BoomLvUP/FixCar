"use client";
import { useState } from "react";
import { Drawer } from "vaul";
import {
  PlusCircle,
  MapPin,
  Phone,
  Building2,
  Tag,
  Check,
  X,
  LocateFixed,
  Link2,
  Sparkles,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { ShopItem } from "@/data/realShops";

export default function AddShopModal({
  isOpen,
  onClose,
  userLocation,
  onShopAdded,
}: {
  isOpen: boolean;
  onClose: () => void;
  userLocation: [number, number];
  onShopAdded: (shop: ShopItem) => void;
}) {
  const [gmapsInput, setGmapsInput] = useState("");
  const [isParsingLink, setIsParsingLink] = useState(false);
  const [parseNotice, setParseNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<"เครื่องยนต์" | "แบตเตอรี่" | "ยาง" | "EV" | "จักรยานยนต์">("เครื่องยนต์");
  const [phone, setPhone] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState(userLocation[0]);
  const [lng, setLng] = useState(userLocation[1]);
  const [ratingAvg, setRatingAvg] = useState(5.0);
  const [previewImageUrl, setPreviewImageUrl] = useState("");
  const [resolvedGmapsUrl, setResolvedGmapsUrl] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUseCurrentGPS = () => {
    setLat(userLocation[0]);
    setLng(userLocation[1]);
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(Number(pos.coords.latitude.toFixed(6)));
          setLng(Number(pos.coords.longitude.toFixed(6)));
        },
        () => {},
        { enableHighAccuracy: false, timeout: 5000 }
      );
    }
  };

  const parseGoogleMapsLink = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      setParseNotice({ type: "error", message: "กรุณาวางลิงก์ Google Maps ก่อนกดดึงข้อมูล" });
      return;
    }

    setIsParsingLink(true);
    setParseNotice(null);

    try {
      const res = await fetch("/api/parse-gmaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await res.json();

      if (!res.ok || !data?.success || !data?.shop) {
        setParseNotice({
          type: "error",
          message: data?.error || "ไม่สามารถดึงข้อมูลจากลิงก์นี้ได้ กรุณาตรวจสอบลิงก์อีกครั้ง",
        });
        return;
      }

      const s = data.shop;
      if (s.name) setName(s.name);
      if (s.category) setCategory(s.category);
      if (s.address) setAddress(s.address);
      if (s.phone) setPhone(s.phone);
      if (s.facebook_url) setFacebookUrl(s.facebook_url);
      if (typeof s.latitude === "number") setLat(s.latitude);
      if (typeof s.longitude === "number") setLng(s.longitude);
      if (typeof s.rating_avg === "number") setRatingAvg(s.rating_avg);
      if (s.image_url) setPreviewImageUrl(s.image_url);
      if (s.google_maps_url) setResolvedGmapsUrl(s.google_maps_url);

      setParseNotice({
        type: "success",
        message: s.name
          ? `ดึงข้อมูล "${s.name}" และพิกัดสำเร็จ! ตรวจสอบหรือเพิ่มเบอร์โทรแล้วกดบันทึกได้เลย`
          : "ดึงพิกัดจากลิงก์สำเร็จ! กรุณาตรวจสอบชื่อร้านแล้วกดบันทึกได้เลย",
      });
    } catch {
      setParseNotice({
        type: "error",
        message: "เกิดข้อผิดพลาดในการเชื่อมต่อเพื่อดึงข้อมูลลิงก์",
      });
    } finally {
      setIsParsingLink(false);
    }
  };

  const resetForm = () => {
    setGmapsInput("");
    setParseNotice(null);
    setName("");
    setPhone("");
    setFacebookUrl("");
    setAddress("");
    setRatingAvg(5.0);
    setPreviewImageUrl("");
    setResolvedGmapsUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    const newShop: ShopItem = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      category,
      phone: phone.trim(),
      address: address.trim() || "อ.วารินชำราบ จ.อุบลราชธานี",
      rating_avg: ratingAvg || 5.0,
      open_status: "เปิดอยู่",
      latitude: Number(lat),
      longitude: Number(lng),
      ...(previewImageUrl ? { image_url: previewImageUrl, photos: [previewImageUrl] } : {}),
      ...(resolvedGmapsUrl ? { google_maps_url: resolvedGmapsUrl } : {}),
      ...(facebookUrl.trim() ? { facebook_url: facebookUrl.trim(), facebook_name: name.trim() } : {}),
    };

    // บันทึกลงฐานข้อมูล Supabase ผ่าน API Route
    try {
      const res = await fetch("/api/shops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newShop.name,
          category: newShop.category,
          phone: newShop.phone,
          address: newShop.address,
          rating_avg: newShop.rating_avg,
          open_status: newShop.open_status,
          latitude: newShop.latitude,
          longitude: newShop.longitude,
        }),
      });
      const data = await res.json();
      if (data?.shop?.id) {
        newShop.id = data.shop.id;
      }
    } catch (err) {
      console.warn("Supabase insert notice:", err);
    }

    onShopAdded(newShop);
    setIsSubmitting(false);
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      resetForm();
      onClose();
    }, 1500);
  };

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-[3px]" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[92vh] fixed inset-x-0 bottom-0 z-50 p-6 shadow-2xl outline-none max-w-xl w-full mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/30">
                <PlusCircle size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-tight">ปักหมุดเพิ่มอู่ซ่อมใหม่</h2>
                <p className="text-xs text-gray-500">วางลิงก์ Google Maps เพื่อให้แอปกดดึงข้อมูลร้านให้อัตโนมัติ</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="overflow-y-auto pt-4 space-y-3.5 flex-1 no-scrollbar">
            {success ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
                  <Check size={32} />
                </div>
                <h3 className="text-base font-bold text-gray-900">เพิ่มร้านซ่อมสำเร็จ!</h3>
                <p className="text-xs text-gray-500">หมุดเสายิมของร้านได้ปรากฏขึ้นบนแผนที่เรียบร้อยแล้ว</p>
              </div>
            ) : (
              <>
                {/* Google Maps Smart Link Auto-Fill Box */}
                <div className="p-3.5 bg-gradient-to-br from-blue-50 via-indigo-50/60 to-sky-50 border border-blue-200/90 rounded-2xl space-y-2.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-black text-[#1a73e8] flex items-center gap-1.5">
                      <Sparkles size={14} className="text-[#1a73e8]" />
                      <span>วางลิงก์ Google Maps เพื่อดึงข้อมูลอัตโนมัติ</span>
                    </label>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-white text-blue-700 rounded-full border border-blue-200">
                      รองรับลิงก์แชร์มือถือ
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative flex-1 min-w-0">
                      <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500" size={15} />
                      <input
                        type="text"
                        value={gmapsInput}
                        onChange={(e) => setGmapsInput(e.target.value)}
                        onPaste={(e) => {
                          const pasted = e.clipboardData.getData("text");
                          if (pasted && (pasted.includes("google.") || pasted.includes("goo.gl"))) {
                            setTimeout(() => parseGoogleMapsLink(pasted), 50);
                          }
                        }}
                        placeholder="วางลิงก์ https://maps.app.goo.gl/... หรือ google.com/maps/..."
                        className="w-full pl-9 pr-3 py-2 bg-white border border-blue-200 rounded-xl text-xs text-gray-900 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-[#1a73e8]"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={isParsingLink || !gmapsInput.trim()}
                      onClick={() => parseGoogleMapsLink(gmapsInput)}
                      className="px-3.5 py-2 bg-[#1a73e8] hover:bg-[#1557b0] disabled:opacity-50 text-white text-xs font-black rounded-xl shadow-sm transition active:scale-95 shrink-0 flex items-center gap-1.5"
                    >
                      {isParsingLink ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>กำลังดึง...</span>
                        </>
                      ) : (
                        <span>ดึงข้อมูล</span>
                      )}
                    </button>
                  </div>

                  {parseNotice && (
                    <div
                      className={`p-2.5 rounded-xl text-[11px] font-semibold flex items-start gap-1.5 ${
                        parseNotice.type === "success"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}
                    >
                      {parseNotice.type === "success" ? (
                        <Check size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle size={14} className="text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <span>{parseNotice.message}</span>
                    </div>
                  )}

                  {previewImageUrl && (
                    <div className="flex items-center gap-2.5 p-2 bg-white/90 rounded-xl border border-blue-100">
                      <img
                        src={previewImageUrl}
                        alt="ตัวอย่างหน้าร้าน"
                        referrerPolicy="no-referrer"
                        className="w-14 h-10 rounded-lg object-cover border border-gray-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-gray-800 truncate">ดึงรูปภาพหน้าร้านจาก Google Maps แล้ว</p>
                        <p className="text-[10px] text-gray-500">คะแนนเรตติ้ง: ★ {ratingAvg}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">ชื่อร้าน / อู่ซ่อมรถ *</label>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="เช่น อู่ช่างเอก วารินการช่าง"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">ประเภทความเชี่ยวชาญ *</label>
                  <div className="relative">
                    <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(
                          e.target.value as "เครื่องยนต์" | "แบตเตอรี่" | "ยาง" | "EV" | "จักรยานยนต์"
                        )
                      }
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    >
                      <option value="เครื่องยนต์">🔧 เครื่องยนต์และช่วงล่าง</option>
                      <option value="จักรยานยนต์">🛵 ซ่อมจักรยานยนต์ / มอเตอร์ไซค์</option>
                      <option value="แบตเตอรี่">🔋 แบตเตอรี่และไดนาโม</option>
                      <option value="ยาง">🛞 ยางและปะยางด่วน</option>
                      <option value="EV">⚡ รถยนต์ไฟฟ้า EV</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">เบอร์โทรศัพท์ติดต่อ</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="เช่น 089-xxx-xxxx"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">ลิงก์เพจ Facebook ร้าน (ถ้ามี)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1877F2] text-white text-[10px] font-black flex items-center justify-center">
                      f
                    </span>
                    <input
                      type="url"
                      value={facebookUrl}
                      onChange={(e) => setFacebookUrl(e.target.value)}
                      placeholder="เช่น https://www.facebook.com/..."
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">ที่อยู่ / จุดสังเกต</label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="เช่น ริมถนนสถลมาร์ค ตรงข้ามปั๊ม ปตท."
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>

                {/* GPS Pinning */}
                <div className="p-3 bg-slate-50 border border-gray-200 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-700">พิกัดแผนที่ (Latitude, Longitude)</span>
                    <button
                      type="button"
                      onClick={handleUseCurrentGPS}
                      className="text-[11px] font-bold text-emerald-700 flex items-center gap-1 hover:underline"
                    >
                      <LocateFixed size={13} /> ใช้ตำแหน่งฉัน
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <input
                      type="number"
                      step="any"
                      value={lat}
                      onChange={(e) => setLat(parseFloat(e.target.value))}
                      className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs"
                      placeholder="Latitude"
                    />
                    <input
                      type="number"
                      step="any"
                      value={lng}
                      onChange={(e) => setLng(parseFloat(e.target.value))}
                      className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs"
                      placeholder="Longitude"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !name.trim()}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm rounded-2xl shadow-lg shadow-emerald-600/30 transition active:scale-[0.98]"
                >
                  {isSubmitting ? "กำลังบันทึกข้อมูล..." : "บันทึกและปักหมุดขึ้นแผนที่"}
                </button>
              </>
            )}
          </form>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
