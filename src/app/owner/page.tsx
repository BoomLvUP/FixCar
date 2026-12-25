"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Wrench,
  PlusCircle,
  Clock,
  Phone,
  MapPin,
  Image as ImageIcon,
  BadgeDollarSign,
  CheckCircle2,
  Hourglass,
  XCircle,
  ArrowLeft,
  LogOut,
  Trash2,
  Save,
  Link2,
  Sparkles,
  Loader2,
  LocateFixed,
  Upload,
  Lock,
  Building2,
  Edit3,
  Plus,
  MessageSquare,
  Star,
  Send,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { ShopItem, ShopServiceItem } from "@/data/realShops";
import {
  getShopsByOwner,
  submitNewShopByOwner,
  updateManagedShop,
  resubmitShopByOwner,
  replyToReviewByOwner,
  STORE_UPDATE_EVENT,
} from "@/lib/shopStore";

const CATEGORIES: Array<ShopItem["category"]> = [
  "เครื่องยนต์",
  "จักรยานยนต์",
  "ยาง",
  "แบตเตอรี่",
  "EV",
];

const OPEN_STATUSES = ["เปิดอยู่", "เปิด 24 ชม.", "ปิดชั่วคราว"];

async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("ไม่สามารถอ่านไฟล์รูปภาพได้"));
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => reject(new Error("ไฟล์รูปภาพไม่ถูกต้อง"));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function ShopOwnerDashboardPage() {
  const { user, role, isLoading, openAuthModal, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<"my_shops" | "add_shop" | "reviews">("my_shops");
  const [myShops, setMyShops] = useState<ShopItem[]>([]);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Edit Existing Shop Form State
  const [editOpenHours, setEditOpenHours] = useState("");
  const [editOpenStatus, setEditOpenStatus] = useState("เปิดอยู่");
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editServices, setEditServices] = useState<ShopServiceItem[]>([]);
  const [newSrvName, setNewSrvName] = useState("");
  const [newSrvMin, setNewSrvMin] = useState("");
  const [newSrvMax, setNewSrvMax] = useState("");
  const [newSrvNote, setNewSrvNote] = useState("");

  // Add New Shop Form State
  const [gmapsInput, setGmapsInput] = useState("");
  const [isParsingLink, setIsParsingLink] = useState(false);
  const [parseMsg, setParseMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<ShopItem["category"]>("จักรยานยนต์");
  const [newPhone, setNewPhone] = useState("");
  const [newOpenHours, setNewOpenHours] = useState("08:00 - 18:00 น.");
  const [newOpenStatus, setNewOpenStatus] = useState("เปิดอยู่");
  const [newAddress, setNewAddress] = useState("");
  const [newLat, setNewLat] = useState("15.118500");
  const [newLng, setNewLng] = useState("104.902000");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newGmapsUrl, setNewGmapsUrl] = useState("");
  const [newShopServices, setNewShopServices] = useState<ShopServiceItem[]>([
    { id: "init-1", name: "ปะยาง / เช็กลมยาง", minPrice: 80, maxPrice: 150, note: "รวมค่าแรง" },
  ]);
  const [draftSrvName, setDraftSrvName] = useState("");
  const [draftSrvMin, setDraftSrvMin] = useState("");
  const [draftSrvMax, setDraftSrvMax] = useState("");
  const [draftSrvNote, setDraftSrvNote] = useState("");

  const showToast = (type: "success" | "error", text: string) => {
    setToastMsg({ type, text });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadOwnerShops = useCallback(() => {
    if (!user?.email) {
      setMyShops([]);
      return;
    }
    const list = getShopsByOwner(user.email);
    setMyShops(list);
    if (list.length > 0 && !selectedShopId) {
      setSelectedShopId(list[0].id);
    }
  }, [user?.email, selectedShopId]);

  useEffect(() => {
    loadOwnerShops();
    window.addEventListener(STORE_UPDATE_EVENT, loadOwnerShops);
    window.addEventListener("storage", loadOwnerShops);
    return () => {
      window.removeEventListener(STORE_UPDATE_EVENT, loadOwnerShops);
      window.removeEventListener("storage", loadOwnerShops);
    };
  }, [loadOwnerShops]);

  const selectedShop = myShops.find((s) => s.id === selectedShopId) || null;

  useEffect(() => {
    if (selectedShop) {
      setEditOpenHours(selectedShop.open_hours || "08:00 - 18:00 น.");
      setEditOpenStatus(selectedShop.open_status || "เปิดอยู่");
      setEditPhone(selectedShop.phone || "");
      setEditAddress(selectedShop.address || "");
      setEditImageUrl(selectedShop.image_url || "");
      setEditServices(selectedShop.services ? [...selectedShop.services] : []);
    }
  }, [selectedShop?.id, selectedShop?.updated_at]);

  const handleParseGmaps = async () => {
    if (!gmapsInput.trim()) {
      setParseMsg({ type: "error", text: "กรุณาวางลิงก์ Google Maps ก่อนกดดึงข้อมูล" });
      return;
    }
    setIsParsingLink(true);
    setParseMsg(null);
    try {
      const res = await fetch("/api/parse-gmaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: gmapsInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.shop) {
        setParseMsg({ type: "error", text: data?.error || "ไม่สามารถดึงข้อมูลจากลิงก์นี้ได้" });
        return;
      }
      const s = data.shop;
      if (s.name) setNewName(s.name);
      if (s.category) setNewCategory(s.category);
      if (s.address) setNewAddress(s.address);
      if (s.phone) setNewPhone(s.phone);
      if (typeof s.latitude === "number") setNewLat(String(s.latitude));
      if (typeof s.longitude === "number") setNewLng(String(s.longitude));
      if (s.image_url) setNewImageUrl(s.image_url);
      if (s.google_maps_url) setNewGmapsUrl(s.google_maps_url);
      setParseMsg({ type: "success", text: `ดึงข้อมูล "${s.name || "พิกัดร้าน"}" สำเร็จ!` });
    } catch {
      setParseMsg({ type: "error", text: "เชื่อมต่อเพื่อดึงข้อมูลลิงก์ไม่สำเร็จ" });
    } finally {
      setIsParsingLink(false);
    }
  };

  const handleUseCurrentGPS = () => {
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setNewLat(pos.coords.latitude.toFixed(6));
          setNewLng(pos.coords.longitude.toFixed(6));
          showToast("success", "ดึงพิกัด GPS ปัจจุบันสำเร็จ");
        },
        () => showToast("error", "ไม่สามารถดึง GPS ได้ กรุณากรอกพิกัดด้วยตนเอง"),
        { timeout: 5000 }
      );
    }
  };

  const handleSaveShopEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShop) return;
    updateManagedShop(selectedShop.id, {
      open_hours: editOpenHours.trim() || "08:00 - 18:00 น.",
      open_status: editOpenStatus,
      phone: editPhone.trim(),
      address: editAddress.trim() || selectedShop.address,
      image_url: editImageUrl.trim() || selectedShop.image_url,
      photos: editImageUrl.trim() ? [editImageUrl.trim()] : selectedShop.photos,
      services: editServices,
    });
    showToast("success", `บันทึกข้อมูลและตารางราคาของ "${selectedShop.name}" เรียบร้อยแล้ว!`);
  };

  const handleAddEditService = () => {
    if (!newSrvName.trim() || !newSrvMin.trim()) return;
    const minVal = Math.max(0, Number(newSrvMin));
    const maxVal = newSrvMax.trim() ? Math.max(minVal, Number(newSrvMax)) : undefined;
    setEditServices((prev) => [
      ...prev,
      {
        id: `srv-${Date.now()}`,
        name: newSrvName.trim(),
        minPrice: minVal,
        maxPrice: maxVal,
        note: newSrvNote.trim() || undefined,
      },
    ]);
    setNewSrvName("");
    setNewSrvMin("");
    setNewSrvMax("");
    setNewSrvNote("");
  };

  const handleAddDraftService = () => {
    if (!draftSrvName.trim() || !draftSrvMin.trim()) return;
    const minVal = Math.max(0, Number(draftSrvMin));
    const maxVal = draftSrvMax.trim() ? Math.max(minVal, Number(draftSrvMax)) : undefined;
    setNewShopServices((prev) => [
      ...prev,
      {
        id: `draft-srv-${Date.now()}`,
        name: draftSrvName.trim(),
        minPrice: minVal,
        maxPrice: maxVal,
        note: draftSrvNote.trim() || undefined,
      },
    ]);
    setDraftSrvName("");
    setDraftSrvMin("");
    setDraftSrvMax("");
    setDraftSrvNote("");
  };

  const handleSubmitNewShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    const parsedLat = Number(newLat);
    const parsedLng = Number(newLng);
    if (!newName.trim() || Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
      showToast("error", "กรุณาระบุชื่อร้านและพิกัดละติจูด/ลองจิจูดให้ถูกต้อง");
      return;
    }

    const created = submitNewShopByOwner(
      {
        name: newName.trim(),
        category: newCategory,
        phone: newPhone.trim(),
        address: newAddress.trim() || "โซน ม.อุบลฯ อ.วารินชำราบ จ.อุบลราชธานี",
        open_status: newOpenStatus,
        open_hours: newOpenHours.trim() || "08:00 - 18:00 น.",
        latitude: parsedLat,
        longitude: parsedLng,
        image_url: newImageUrl.trim() || undefined,
        photos: newImageUrl.trim() ? [newImageUrl.trim()] : undefined,
        google_maps_url: newGmapsUrl.trim() || undefined,
        services: newShopServices,
      },
      user.email
    );

    // พยายามซิงก์ไปยัง API Supabase ด้วย (ถ้าออนไลน์)
    try {
      await fetch("/api/shops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: created.name,
          category: created.category,
          phone: created.phone,
          address: created.address,
          rating_avg: created.rating_avg,
          open_status: created.open_status,
          latitude: created.latitude,
          longitude: created.longitude,
        }),
      });
    } catch {}

    setNewName("");
    setNewPhone("");
    setNewAddress("");
    setNewImageUrl("");
    setNewGmapsUrl("");
    setGmapsInput("");
    setParseMsg(null);
    setSelectedShopId(created.id);
    setActiveTab("my_shops");
    showToast(
      "success",
      `ส่งคำขอลงทะเบียน "${created.name}" สำเร็จ! สถานะตอนนี้คือ "รอ Admin อนุมัติ" ก่อนแสดงบนแผนที่ผู้ใช้`
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 text-sm font-bold">
        กำลังตรวจสอบสิทธิ์ผู้ใช้งาน...
      </div>
    );
  }

  // Role Guard: ต้องเป็นบัญชี shop_owner เท่านั้น (อนุญาตให้กดเข้าสู่ระบบในฐานะเจ้าของอู่ได้ทันที)
  if (!user || (role !== "shop_owner" && role !== "admin")) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-200 p-7 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <Lock size={30} />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900">พื้นที่สำหรับเจ้าของอู่ซ่อมรถ (Shop Owner)</h1>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              หน้านี้สงวนสิทธิ์เฉพาะบัญชี <strong>เจ้าของอู่ (Shop Owner)</strong> สำหรับลงทะเบียนอู่ใหม่ แก้ไขข้อมูลหน้าร้าน และกรอกตารางราคาค่าซ่อมของร้านตัวเองเท่านั้น
            </p>
          </div>
          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() => openAuthModal("กรุณาเข้าสู่ระบบด้วยบัญชี เจ้าของอู่ (Shop Owner)", "shop_owner")}
              className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl text-xs font-black shadow-md transition active:scale-95"
            >
              เข้าสู่ระบบในฐานะเจ้าของอู่ (Shop Owner)
            </button>
            <Link
              href="/"
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              <ArrowLeft size={14} />
              <span>กลับหน้าแผนที่ผู้ใช้ทั่วไป (/)</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const approvedCount = myShops.filter((s) => s.approval_status === "approved").length;
  const pendingCount = myShops.filter((s) => s.approval_status === "pending").length;
  const rejectedCount = myShops.filter((s) => s.approval_status === "rejected").length;
  const ownerReviews = myShops.flatMap((shop) =>
    (shop.reviews || [])
      .filter((r) => (r.comment || "").trim())
      .map((review) => ({ shopId: shop.id, shopName: shop.name, review }))
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-sm shrink-0">
              <Wrench size={20} />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-black text-slate-900 truncate">
                พอร์ทัลเจ้าของอู่ (Shop Owner Dashboard)
              </h1>
              <p className="text-[11px] text-slate-500 truncate">
                บัญชี: <strong>{user.user_metadata?.full_name || user.email}</strong> ({user.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1a73e8] border border-blue-200 text-xs font-black flex items-center gap-1.5 transition"
            >
              <ArrowLeft size={14} />
              <span>หน้าแผนที่หลัก</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                await signOut();
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">ออกจากระบบ</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-5">
        {toastMsg && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm border ${
              toastMsg.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {toastMsg.type === "success" ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            <span>{toastMsg.text}</span>
          </div>
        )}

        {/* Owner Welcome Hero Banner */}
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white rounded-3xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-block text-[10px] font-black uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              Shop Owner Workspace
            </span>
            <h2 className="text-base sm:text-lg font-black">
              สวัสดีคุณ {user.user_metadata?.full_name || user.email?.split("@")[0]} 👋
            </h2>
            <p className="text-xs text-amber-50">
              จัดการเวลาทำการ รูปหน้าร้าน ตารางราคาค่าซ่อม และตอบกลับรีวิวลูกค้าของอู่คุณได้แบบเรียลไทม์
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("add_shop")}
            className="px-4 py-2.5 bg-white text-amber-900 hover:bg-amber-50 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 shadow-sm shrink-0 active:scale-95 transition"
          >
            <PlusCircle size={15} />
            <span>ลงทะเบียนเพิ่มอู่ใหม่</span>
          </button>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs">
            <p className="text-[11px] font-bold text-slate-500">อู่ทั้งหมดของฉัน</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{myShops.length}</p>
          </div>
          <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200">
            <p className="text-[11px] font-bold text-emerald-700">อนุมัติแล้ว (แสดงบนแผนที่)</p>
            <p className="text-2xl font-black text-emerald-700 mt-1">{approvedCount}</p>
          </div>
          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200">
            <p className="text-[11px] font-bold text-amber-800">รอ Admin อนุมัติ</p>
            <p className="text-2xl font-black text-amber-700 mt-1">{pendingCount}</p>
          </div>
          <div className="bg-rose-50 rounded-2xl p-4 border border-rose-200">
            <p className="text-[11px] font-bold text-rose-700">ไม่ผ่านอนุมัติ</p>
            <p className="text-2xl font-black text-rose-700 mt-1">{rejectedCount}</p>
          </div>
        </div>

        {/* Main Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("my_shops")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 transition ${
              activeTab === "my_shops"
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            <Edit3 size={15} />
            <span>จัดการอู่ของฉัน &amp; ตารางราคา ({myShops.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("add_shop")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 transition ${
              activeTab === "add_shop"
                ? "bg-amber-500 text-white shadow-sm"
                : "bg-white text-amber-800 border border-amber-300 hover:bg-amber-50"
            }`}
          >
            <PlusCircle size={15} />
            <span>+ ลงทะเบียนเพิ่มอู่ใหม่ (ส่ง Admin อนุมัติ)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 transition ${
              activeTab === "reviews"
                ? "bg-[#1a73e8] text-white shadow-sm"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            <MessageSquare size={15} />
            <span>รีวิวลูกค้า &amp; ตอบกลับ ({ownerReviews.length})</span>
          </button>
        </div>

        {/* TAB 1: MY SHOPS & PRICE EDITOR */}
        {activeTab === "my_shops" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left List of Owner's Shops */}
            <div className="lg:col-span-4 space-y-2.5">
              <h2 className="text-xs font-black text-slate-500 uppercase tracking-wider px-1">
                รายชื่ออู่ในความดูแลของคุณ
              </h2>
              {myShops.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-6 text-center space-y-3">
                  <Building2 size={32} className="mx-auto text-slate-300" />
                  <p className="text-xs font-bold text-slate-600">คุณยังไม่มีอู่ซ่อมรถในระบบ</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("add_shop")}
                    className="px-4 py-2 bg-amber-500 text-white rounded-xl text-xs font-black"
                  >
                    + ลงทะเบียนเพิ่มอู่แรกของคุณ
                  </button>
                </div>
              ) : (
                myShops.map((shop) => {
                  const isSelected = shop.id === selectedShopId;
                  return (
                    <button
                      key={shop.id}
                      type="button"
                      onClick={() => setSelectedShopId(shop.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition space-y-1.5 ${
                        isSelected
                          ? "bg-amber-50/70 border-amber-400 shadow-sm ring-2 ring-amber-400/20"
                          : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {shop.category}
                        </span>
                        {shop.approval_status === "approved" && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            <CheckCircle2 size={11} /> อนุมัติแล้ว
                          </span>
                        )}
                        {shop.approval_status === "pending" && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                            <Hourglass size={11} /> รอ Admin อนุมัติ
                          </span>
                        )}
                        {shop.approval_status === "rejected" && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                            <XCircle size={11} /> ไม่ผ่านอนุมัติ
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5 pt-0.5">
                        {shop.image_url && (
                          <img
                            src={shop.image_url}
                            alt={shop.name}
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="text-xs font-black text-slate-900 leading-snug truncate">{shop.name}</h3>
                          <p className="text-[11px] text-slate-500 truncate">{shop.address}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                        <span>ตารางราคา: {(shop.services || []).length} รายการ</span>
                        <span>{shop.open_status}</span>
                      </div>
                      {shop.approval_status === "rejected" && shop.rejection_reason && (
                        <p className="text-[10px] text-rose-600 bg-rose-50 px-2 py-1 rounded-lg">
                          เหตุผล: {shop.rejection_reason}
                        </p>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Right Panel: Edit Shop Info + Photo + Service Price Table */}
            <div className="lg:col-span-8">
              {selectedShop ? (
                <form
                  onSubmit={handleSaveShopEdit}
                  className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="text-base font-black text-slate-900">{selectedShop.name}</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        แก้ไขเวลาเปิด-ปิด เบอร์ติดต่อ รูปหน้าร้าน และตารางราคาค่าซ่อมของร้านนี้
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {selectedShop.approval_status === "rejected" && (
                        <button
                          type="button"
                          onClick={() => {
                            updateManagedShop(selectedShop.id, {
                              open_hours: editOpenHours.trim() || "08:00 - 18:00 น.",
                              open_status: editOpenStatus,
                              phone: editPhone.trim(),
                              address: editAddress.trim() || selectedShop.address,
                              image_url: editImageUrl.trim() || selectedShop.image_url,
                              services: editServices,
                            });
                            resubmitShopByOwner(selectedShop.id);
                            showToast(
                              "success",
                              `ส่ง "${selectedShop.name}" เข้าคิวให้ Admin ตรวจสอบใหม่อีกครั้งแล้ว!`
                            );
                          }}
                          className="px-3.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition"
                        >
                          <RefreshCw size={14} />
                          <span>ส่งตรวจสอบใหม่</span>
                        </button>
                      )}
                      <button
                        type="submit"
                        className="px-4 py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm active:scale-95 transition shrink-0"
                      >
                        <Save size={15} />
                        <span>บันทึกข้อมูลร้าน</span>
                      </button>
                    </div>
                  </div>

                  {/* Basic Info: Open Hours, Status, Phone, Address */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1 mb-1">
                        <Clock size={13} className="text-[#1a73e8]" /> เวลาเปิด-ปิดทำการ
                      </label>
                      <input
                        type="text"
                        value={editOpenHours}
                        onChange={(e) => setEditOpenHours(e.target.value)}
                        placeholder="เช่น 08:00 - 18:30 น. (เปิดทุกวัน)"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:bg-white focus:border-[#1a73e8]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">สถานะเปิดให้บริการวันนี้</label>
                      <select
                        value={editOpenStatus}
                        onChange={(e) => setEditOpenStatus(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:bg-white focus:border-[#1a73e8]"
                      >
                        {OPEN_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1 mb-1">
                        <Phone size={13} className="text-emerald-600" /> เบอร์โทรศัพท์ร้าน
                      </label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="เช่น 085-413-5300"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:bg-white focus:border-[#1a73e8]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1 mb-1">
                        <MapPin size={13} className="text-rose-500" /> ที่อยู่ / จุดสังเกตหน้าร้าน
                      </label>
                      <input
                        type="text"
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:bg-white focus:border-[#1a73e8]"
                      />
                    </div>
                  </div>

                  {/* Storefront Photo Editor */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <ImageIcon size={15} className="text-purple-600" /> รูปภาพหน้าร้าน
                      </label>
                      <label className="px-3 py-1.5 bg-white hover:bg-purple-50 text-purple-700 border border-purple-200 rounded-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition">
                        <Upload size={13} />
                        <span>อัปโหลดรูปจากเครื่อง</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const dataUrl = await compressImageFileToDataUrl(file);
                              setEditImageUrl(dataUrl);
                              showToast("success", "อัปโหลดรูปหน้าร้านเรียบร้อย กดปุ่มบันทึกข้อมูลร้านเพื่อยืนยัน");
                            } catch {
                              showToast("error", "ไม่สามารถอ่านไฟล์รูปนี้ได้");
                            }
                          }}
                        />
                      </label>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 items-center">
                      {editImageUrl && (
                        <img
                          src={editImageUrl}
                          alt="หน้าร้าน"
                          className="w-28 h-20 rounded-xl object-cover border border-slate-200 shrink-0 bg-white"
                        />
                      )}
                      <input
                        type="text"
                        value={editImageUrl}
                        onChange={(e) => setEditImageUrl(e.target.value)}
                        placeholder="หรือวาง URL รูปภาพหน้าร้าน เช่น /shops/shop-6_photo1.jpg"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  {/* Per-Shop Service Price Table Editor */}
                  <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                          <BadgeDollarSign size={16} className="text-amber-600" />
                          ตารางราคาค่าซ่อมของร้านนี้ ({editServices.length} รายการ)
                        </h3>
                        <p className="text-[11px] text-amber-800/80">
                          รายการราคาเหล่านี้จะแสดงให้ลูกค้าเห็นโดยตรงบนการ์ดร้านของคุณในหน้าแผนที่
                        </p>
                      </div>
                    </div>

                    {/* Existing Service Rows */}
                    <div className="space-y-2">
                      {editServices.length === 0 ? (
                        <div className="p-4 bg-white/80 rounded-xl text-center text-xs text-slate-400 border border-dashed border-amber-200">
                          ยังไม่มีรายการราคาค่าซ่อม เพิ่มรายการแรกด้านล่างได้เลยครับ
                        </div>
                      ) : (
                        editServices.map((srv) => (
                          <div
                            key={srv.id}
                            className="flex items-center justify-between gap-2 bg-white px-3 py-2.5 rounded-xl border border-amber-200/80"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900">{srv.name}</p>
                              {srv.note && <p className="text-[10px] text-slate-500">{srv.note}</p>}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs font-black text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                                ฿{srv.minPrice.toLocaleString()}
                                {srv.maxPrice && srv.maxPrice > srv.minPrice
                                  ? ` - ฿${srv.maxPrice.toLocaleString()}`
                                  : ""}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditServices((prev) => prev.filter((item) => item.id !== srv.id))
                                }
                                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                                title="ลบรายการราคา"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Add New Service Row */}
                    <div className="pt-2 border-t border-amber-200/70 grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={newSrvName}
                        onChange={(e) => setNewSrvName(e.target.value)}
                        placeholder="ชื่อบริการ เช่น ปะยางใน / ถ่ายน้ำมันเครื่อง"
                        className="sm:col-span-4 px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs outline-none focus:border-amber-500"
                      />
                      <input
                        type="number"
                        min={0}
                        value={newSrvMin}
                        onChange={(e) => setNewSrvMin(e.target.value)}
                        placeholder="ราคาเริ่ม (฿)"
                        className="sm:col-span-2 px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs outline-none focus:border-amber-500"
                      />
                      <input
                        type="number"
                        min={0}
                        value={newSrvMax}
                        onChange={(e) => setNewSrvMax(e.target.value)}
                        placeholder="สูงสุด (฿)"
                        className="sm:col-span-2 px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs outline-none focus:border-amber-500"
                      />
                      <input
                        type="text"
                        value={newSrvNote}
                        onChange={(e) => setNewSrvNote(e.target.value)}
                        placeholder="หมายเหตุ (เช่น รวมค่าแรง)"
                        className="sm:col-span-2 px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddEditService}
                        className="sm:col-span-2 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1 transition"
                      >
                        <Plus size={14} /> เพิ่มราคา
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs text-slate-400">
                  เลือกอู่ซ่อมรถทางซ้ายเพื่อแก้ไขข้อมูลและตารางราคา
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: REGISTER NEW SHOP (SUBMIT FOR ADMIN APPROVAL) */}
        {activeTab === "add_shop" && (
          <form
            onSubmit={handleSubmitNewShop}
            className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5 max-w-3xl"
          >
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-black text-slate-900">ลงทะเบียนเพิ่มอู่ซ่อมรถใหม่</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                อู่ที่ลงทะเบียนใหม่จะถูกส่งไปยังคิว <strong>รอผู้ดูแลระบบ (Admin) อนุมัติ</strong> เพื่อป้องกันร้านปลอมก่อนแสดงบนแผนที่ฝั่งผู้ใช้
              </p>
            </div>

            {/* Google Maps Quick Import */}
            <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-2">
              <label className="text-xs font-black text-blue-900 flex items-center gap-1.5">
                <Link2 size={14} className="text-[#1a73e8]" />
                วางลิงก์ Google Maps ของร้าน (ดึงชื่อร้าน &amp; พิกัดอัตโนมัติ)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={gmapsInput}
                  onChange={(e) => setGmapsInput(e.target.value)}
                  placeholder="https://maps.app.goo.gl/... หรือ https://www.google.com/maps/place/..."
                  className="flex-1 px-3 py-2 bg-white border border-blue-200 rounded-xl text-xs outline-none focus:border-[#1a73e8]"
                />
                <button
                  type="button"
                  onClick={handleParseGmaps}
                  disabled={isParsingLink}
                  className="px-4 py-2 bg-[#1a73e8] hover:bg-[#1557b0] disabled:opacity-60 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0"
                >
                  {isParsingLink ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  <span>ดึงข้อมูล</span>
                </button>
              </div>
              {parseMsg && (
                <p
                  className={`text-[11px] font-bold ${
                    parseMsg.type === "success" ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {parseMsg.text}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">ชื่ออู่ซ่อมรถ *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="เช่น อู่ช่างเอก ซ่อมมอเตอร์ไซค์ หน้า ม.อุบลฯ"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-[#1a73e8]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">หมวดหมู่งานซ่อม *</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as ShopItem["category"])}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:bg-white focus:border-[#1a73e8]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">เบอร์โทรศัพท์ร้าน *</label>
                <input
                  type="tel"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="เช่น 089-123-4567"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-[#1a73e8]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">เวลาเปิด-ปิดทำการ</label>
                <input
                  type="text"
                  value={newOpenHours}
                  onChange={(e) => setNewOpenHours(e.target.value)}
                  placeholder="เช่น 08:00 - 18:00 น."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-[#1a73e8]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">ที่อยู่ / จุดสังเกตหน้าร้าน</label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="เช่น ตรงข้ามประตู 1 ม.อุบลฯ ถ.สถลมาร์ค ต.เมืองศรีไค อ.วารินชำราบ"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-[#1a73e8]"
                />
              </div>
            </div>

            {/* GPS Lat / Lng */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <MapPin size={14} className="text-rose-500" /> พิกัดแผนที่ร้าน (GPS)
                </span>
                <button
                  type="button"
                  onClick={handleUseCurrentGPS}
                  className="px-3 py-1 bg-white hover:bg-blue-50 text-[#1a73e8] border border-blue-200 rounded-lg text-[11px] font-bold flex items-center gap-1"
                >
                  <LocateFixed size={12} /> ใช้พิกัด GPS ปัจจุบัน
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newLat}
                  onChange={(e) => setNewLat(e.target.value)}
                  placeholder="Latitude เช่น 15.118500"
                  className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                />
                <input
                  type="text"
                  required
                  value={newLng}
                  onChange={(e) => setNewLng(e.target.value)}
                  placeholder="Longitude เช่น 104.902000"
                  className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>
            </div>

            {/* Photo Upload for New Shop */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800">รูปภาพหน้าร้าน (ไม่บังคับ)</span>
                <label className="px-3 py-1 bg-white hover:bg-purple-50 text-purple-700 border border-purple-200 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer">
                  <Upload size={12} /> เลือกไฟล์รูป
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await compressImageFileToDataUrl(f);
                      setNewImageUrl(url);
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="วางลิงก์รูปภาพ หรืออัปโหลดไฟล์ด้านบน"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
              />
            </div>

            {/* Initial Service Price List */}
            <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-3">
              <h3 className="text-xs font-black text-amber-950">ตารางราคาค่าบริการเริ่มต้นของร้าน</h3>
              <div className="space-y-1.5">
                {newShopServices.map((srv) => (
                  <div
                    key={srv.id}
                    className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-amber-200/70 text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{srv.name}</span>
                      {srv.note && <span className="text-[10px] text-slate-500 ml-2">({srv.note})</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-amber-700">
                        ฿{srv.minPrice}
                        {srv.maxPrice && srv.maxPrice > srv.minPrice ? ` - ฿${srv.maxPrice}` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setNewShopServices((prev) => prev.filter((item) => item.id !== srv.id))
                        }
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={draftSrvName}
                  onChange={(e) => setDraftSrvName(e.target.value)}
                  placeholder="ชื่อบริการ เช่น ถ่ายน้ำมันเครื่อง"
                  className="sm:col-span-4 px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={draftSrvMin}
                  onChange={(e) => setDraftSrvMin(e.target.value)}
                  placeholder="ราคาเริ่ม (฿)"
                  className="sm:col-span-2 px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={draftSrvMax}
                  onChange={(e) => setDraftSrvMax(e.target.value)}
                  placeholder="สูงสุด (฿)"
                  className="sm:col-span-2 px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs"
                />
                <input
                  type="text"
                  value={draftSrvNote}
                  onChange={(e) => setDraftSrvNote(e.target.value)}
                  placeholder="หมายเหตุ"
                  className="sm:col-span-2 px-3 py-2 bg-white border border-amber-200 rounded-xl text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddDraftService}
                  className="sm:col-span-2 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black"
                >
                  + เพิ่ม
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl text-sm font-black shadow-md transition active:scale-[0.99]"
            >
              ส่งคำขอลงทะเบียนอู่ใหม่ (รอ Admin ตรวจสอบอนุมัติ)
            </button>
          </form>
        )}

        {/* TAB 3: OWNER REVIEWS & REPLY TO CUSTOMERS */}
        {activeTab === "reviews" && (
          <div className="space-y-3">
            {ownerReviews.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
                <MessageSquare size={32} className="mx-auto text-slate-300" />
                <p className="text-sm font-bold text-slate-700">ยังไม่มีรีวิวลูกค้าสำหรับอู่ของคุณ</p>
                <p className="text-xs text-slate-500">
                  เมื่อลูกค้าเขียนรีวิวร้านของคุณจากหน้าแผนที่ รีวิวจะแสดงที่นี่เพื่อให้คุณตอบกลับได้ทันที
                </p>
              </div>
            ) : (
              ownerReviews.map(({ shopName, review }) => (
                <div
                  key={review.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          {shopName}
                        </span>
                        <span className="text-xs font-bold text-slate-900">{review.author}</span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-black text-amber-500">
                          <Star size={12} className="fill-amber-400 text-amber-400" /> {review.rating}
                        </span>
                        <span className="text-[10px] text-slate-400">{review.relative_time}</span>
                      </div>
                      <p className="text-xs text-slate-700 pt-1">&ldquo;{review.comment}&rdquo;</p>
                    </div>
                  </div>

                  {review.owner_reply && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900">
                      <span className="font-black text-emerald-800 block text-[10px] mb-0.5">
                        ข้อความตอบกลับของคุณ ({review.owner_reply_at || "ล่าสุด"}):
                      </span>
                      {review.owner_reply}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[review.id] ?? ""}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [review.id]: e.target.value }))
                      }
                      placeholder={
                        review.owner_reply
                          ? "พิมพ์ข้อความใหม่เพื่อแก้ไขคำตอบกลับ..."
                          : "พิมพ์คำขอบคุณหรือตอบกลับรีวิวลูกค้า..."
                      }
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-[#1a73e8]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const txt = (replyDrafts[review.id] || "").trim();
                        if (!txt) return;
                        replyToReviewByOwner(review.id, txt);
                        setReplyDrafts((prev) => ({ ...prev, [review.id]: "" }));
                        showToast("success", "บันทึกคำตอบกลับรีวิวเรียบร้อยแล้ว! แสดงบนหน้าร้านฝั่งผู้ใช้ทันที");
                      }}
                      className="px-4 py-2 bg-[#1a73e8] hover:bg-[#1557b0] text-white rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition"
                    >
                      <Send size={13} /> ตอบกลับ
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
