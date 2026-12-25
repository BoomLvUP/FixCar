"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Shield,
  CheckCircle2,
  XCircle,
  Hourglass,
  Trash2,
  Edit3,
  Search,
  Star,
  MessageSquare,
  ArrowLeft,
  LogOut,
  Lock,
  ExternalLink,
  Store,
  AlertTriangle,
  Save,
  X,
  Phone,
  Clock,
  MapPin,
  Flag,
  History,
  Download,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { ShopItem, ShopReview } from "@/data/realShops";
import {
  getAllManagedShops,
  getAllReviewsForAdmin,
  getShopReports,
  getAdminAuditLogs,
  approveShopByAdmin,
  rejectShopByAdmin,
  updateManagedShop,
  deleteShopByAdmin,
  deleteReviewByAdmin,
  resolveShopReport,
  appendAdminAuditLog,
  ShopReport,
  AdminAuditEntry,
  STORE_UPDATE_EVENT,
} from "@/lib/shopStore";

const CATEGORIES: Array<ShopItem["category"]> = [
  "เครื่องยนต์",
  "จักรยานยนต์",
  "ยาง",
  "แบตเตอรี่",
  "EV",
];

const OPEN_STATUSES = ["เปิดอยู่", "เปิด 24 ชม.", "ปิดชั่วคราว", "ปิดถาวร"];

export default function AdminPanelPage() {
  const { user, role, isLoading, openAuthModal, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<"pending" | "shops" | "reviews" | "reports" | "audit">("pending");
  const [shops, setShops] = useState<ShopItem[]>([]);
  const [reviews, setReviews] = useState<
    Array<{ shopId: string; shopName: string; shopCategory: string; review: ShopReview }>
  >([]);
  const [reports, setReports] = useState<ShopReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditEntry[]>([]);
  const [toastMsg, setToastMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Filters
  const [shopSearch, setShopSearch] = useState("");
  const [shopStatusFilter, setShopStatusFilter] = useState<"all" | "open" | "closed" | "rejected">("all");
  const [reviewSearch, setReviewSearch] = useState("");

  // Rejection Reason Input per shop
  const [rejectDrafts, setRejectDrafts] = useState<Record<string, string>>({});

  // Edit Shop Modal State
  const [editingShop, setEditingShop] = useState<ShopItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState<ShopItem["category"]>("เครื่องยนต์");
  const [editPhone, setEditPhone] = useState("");
  const [editOpenHours, setEditOpenHours] = useState("");
  const [editOpenStatus, setEditOpenStatus] = useState("เปิดอยู่");
  const [editAddress, setEditAddress] = useState("");

  const showToast = (type: "success" | "error", text: string) => {
    setToastMsg({ type, text });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const refreshData = useCallback(() => {
    setShops(getAllManagedShops());
    setReviews(getAllReviewsForAdmin());
    setReports(getShopReports());
    setAuditLogs(getAdminAuditLogs());
  }, []);

  useEffect(() => {
    refreshData();
    window.addEventListener(STORE_UPDATE_EVENT, refreshData);
    window.addEventListener("storage", refreshData);
    return () => {
      window.removeEventListener(STORE_UPDATE_EVENT, refreshData);
      window.removeEventListener("storage", refreshData);
    };
  }, [refreshData]);

  const pendingShops = useMemo(
    () => shops.filter((s) => s.approval_status === "pending"),
    [shops]
  );

  const approvedShops = useMemo(
    () => shops.filter((s) => (s.approval_status || "approved") === "approved"),
    [shops]
  );

  const closedShopsCount = useMemo(
    () =>
      shops.filter(
        (s) => s.open_status?.includes("ปิดถาวร") || s.open_status?.includes("ปิดชั่วคราว")
      ).length,
    [shops]
  );

  const filteredShops = useMemo(() => {
    let list = shops;
    if (shopStatusFilter === "open") {
      list = list.filter(
        (s) =>
          s.approval_status === "approved" &&
          !s.open_status?.includes("ปิดถาวร") &&
          !s.open_status?.includes("ปิดชั่วคราว")
      );
    } else if (shopStatusFilter === "closed") {
      list = list.filter(
        (s) => s.open_status?.includes("ปิดถาวร") || s.open_status?.includes("ปิดชั่วคราว")
      );
    } else if (shopStatusFilter === "rejected") {
      list = list.filter((s) => s.approval_status === "rejected");
    }

    if (shopSearch.trim()) {
      const q = shopSearch.toLowerCase().trim();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          (s.phone || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [shops, shopStatusFilter, shopSearch]);

  const filteredReviews = useMemo(() => {
    if (!reviewSearch.trim()) return reviews;
    const q = reviewSearch.toLowerCase().trim();
    return reviews.filter(
      (r) =>
        r.shopName.toLowerCase().includes(q) ||
        r.review.author.toLowerCase().includes(q) ||
        r.review.comment.toLowerCase().includes(q)
    );
  }, [reviews, reviewSearch]);

  const openEditModal = (shop: ShopItem) => {
    setEditingShop(shop);
    setEditName(shop.name);
    setEditCategory(shop.category);
    setEditPhone(shop.phone || "");
    setEditOpenHours(shop.open_hours || "08:00 - 18:00 น.");
    setEditOpenStatus(shop.open_status || "เปิดอยู่");
    setEditAddress(shop.address || "");
  };

  const handleSaveAdminEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingShop) return;
    const adminLabel = user?.user_metadata?.full_name || user?.email || "Admin";
    updateManagedShop(editingShop.id, {
      name: editName.trim() || editingShop.name,
      category: editCategory,
      phone: editPhone.trim(),
      open_hours: editOpenHours.trim(),
      open_status: editOpenStatus,
      address: editAddress.trim(),
    });
    appendAdminAuditLog({
      action: "EDIT_SHOP",
      targetName: editName.trim() || editingShop.name,
      detail: `แก้ไขข้อมูลร้าน (สถานะ: ${editOpenStatus}, โทร: ${editPhone.trim() || "-"})`,
      adminName: adminLabel,
    });
    showToast("success", `อัปเดตข้อมูล "${editName}" เรียบร้อยแล้ว`);
    setEditingShop(null);
  };

  const handleExportShopsCsv = () => {
    const headers = ["ID", "Name", "Category", "Status", "Approval", "Phone", "Rating", "Latitude", "Longitude"];
    const rows = shops.map((s) => [
      s.id,
      `"${(s.name || "").replace(/"/g, '""')}"`,
      s.category,
      s.open_status,
      s.approval_status || "approved",
      s.phone || "",
      s.rating_avg,
      s.latitude,
      s.longitude,
    ]);
    const csv = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fixcar_shops_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("success", "ดาวน์โหลดไฟล์รายงานข้อมูลอู่ (.CSV) สำเร็จ!");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 text-sm font-bold">
        กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...
      </div>
    );
  }

  // Strict Admin Role Guard
  if (!user || role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-200 p-7 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <Lock size={30} />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900">ระบบจัดการผู้ดูแล (Admin Panel)</h1>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              หน้านี้สงวนสิทธิ์เฉพาะบัญชี <strong>ผู้ดูแลระบบ (Admin)</strong> สำหรับอนุมัติ/ปฏิเสธอู่ซ่อมรถใหม่ จัดการอู่ที่ปิดกิจการ และตรวจสอบลบรีวิวเท่านั้น
            </p>
          </div>
          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() => openAuthModal("กรุณาเข้าสู่ระบบด้วยบัญชี ผู้ดูแลระบบ (Admin)", "admin")}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-black shadow-md transition active:scale-95"
            >
              เข้าสู่ระบบในฐานะ Admin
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/icons/fixcar-logo.svg"
              alt="FixCar"
              className="w-10 h-10 rounded-2xl shadow-sm shrink-0 border border-white/15"
            />
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-black text-white truncate">
                Admin Panel — ระบบควบคุมและอนุมัติข้อมูล FixCar
              </h1>
              <p className="text-[11px] text-slate-300 truncate">
                ผู้ดูแลระบบ: <strong>{user.user_metadata?.full_name || user.email}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-xs font-black flex items-center gap-1.5 transition shadow-xs"
            >
              <ArrowLeft size={14} />
              <span>หน้าแผนที่หลัก</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                await signOut();
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/30 text-xs font-bold flex items-center gap-1.5 transition"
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

        {/* Admin Control Center Hero Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-block text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
              System Governance &amp; Moderation
            </span>
            <h2 className="text-base sm:text-lg font-black">
              ศูนย์ควบคุมและตรวจสอบคุณภาพข้อมูลอู่ซ่อมรถ (Admin)
            </h2>
            <p className="text-xs text-slate-300">
              อนุมัติอู่ใหม่ ตรวจสอบรายงานจากผู้ใช้ จัดการรีวิว และส่งออกรายงานข้อมูลอู่รอบ ม.อุบลฯ–วารินชำราบ
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportShopsCsv}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 shadow-sm shrink-0 active:scale-95 transition"
          >
            <Download size={15} />
            <span>ดาวน์โหลดรายงาน (.CSV)</span>
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("pending")}
            className="text-left bg-amber-50 hover:bg-amber-100/80 rounded-2xl p-4 border border-amber-200 transition"
          >
            <p className="text-[11px] font-bold text-amber-800 flex items-center gap-1">
              <Hourglass size={13} /> คิวรออนุมัติอู่ใหม่
            </p>
            <p className="text-2xl font-black text-amber-700 mt-1">{pendingShops.length}</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("shops");
              setShopStatusFilter("open");
            }}
            className="text-left bg-emerald-50 hover:bg-emerald-100/80 rounded-2xl p-4 border border-emerald-200 transition"
          >
            <p className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
              <CheckCircle2 size={13} /> อู่อนุมัติแล้วบนแผนที่
            </p>
            <p className="text-2xl font-black text-emerald-700 mt-1">{approvedShops.length}</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("shops");
              setShopStatusFilter("closed");
            }}
            className="text-left bg-rose-50 hover:bg-rose-100/80 rounded-2xl p-4 border border-rose-200 transition"
          >
            <p className="text-[11px] font-bold text-rose-800 flex items-center gap-1">
              <AlertTriangle size={13} /> ปิดชั่วคราว / ปิดถาวร
            </p>
            <p className="text-2xl font-black text-rose-700 mt-1">{closedShopsCount}</p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className="text-left bg-blue-50 hover:bg-blue-100/80 rounded-2xl p-4 border border-blue-200 transition"
          >
            <p className="text-[11px] font-bold text-blue-800 flex items-center gap-1">
              <MessageSquare size={13} /> รีวิวทั้งหมดในระบบ
            </p>
            <p className="text-2xl font-black text-blue-700 mt-1">{reviews.length}</p>
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("pending")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 transition ${
              activeTab === "pending"
                ? "bg-amber-500 text-white shadow-sm"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            <Hourglass size={15} />
            <span>คิวรออนุมัติอู่ใหม่ ({pendingShops.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("shops")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 transition ${
              activeTab === "shops"
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            <Store size={15} />
            <span>จัดการอู่ทั้งหมด ({shops.length})</span>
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
            <span>จัดการรีวิว ({reviews.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reports")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 transition ${
              activeTab === "reports"
                ? "bg-rose-600 text-white shadow-sm"
                : "bg-white text-rose-700 border border-rose-200 hover:bg-rose-50"
            }`}
          >
            <Flag size={15} />
            <span>แจ้งปัญหาจากผู้ใช้ ({reports.filter((r) => r.status === "open").length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("audit")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 transition ${
              activeTab === "audit"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            <History size={15} />
            <span>ประวัติการทำงาน ({auditLogs.length})</span>
          </button>
        </div>

        {/* TAB 1: PENDING SHOP APPROVAL QUEUE */}
        {activeTab === "pending" && (
          <div className="space-y-3">
            {pendingShops.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
                <CheckCircle2 size={36} className="mx-auto text-emerald-500" />
                <h3 className="text-sm font-black text-slate-900">ไม่มีคำขออู่ใหม่ค้างรออนุมัติ</h3>
                <p className="text-xs text-slate-500">
                  เมื่อบัญชีเจ้าของอู่ (`/owner`) กดลงทะเบียนเพิ่มอู่ใหม่ รายการจะเด้งมาให้ตรวจสอบอนุมัติที่หน้านี้ทันที
                </p>
              </div>
            ) : (
              pendingShops.map((shop) => (
                <div
                  key={shop.id}
                  className="bg-white rounded-3xl border-2 border-amber-200 p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="flex gap-3.5 min-w-0">
                      {shop.image_url && (
                        <img
                          src={shop.image_url}
                          alt={shop.name}
                          className="w-24 h-20 rounded-2xl object-cover border border-slate-200 shrink-0"
                        />
                      )}
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            ⏳ รอตรวจสอบอนุมัติ
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                            {shop.category}
                          </span>
                          {shop.owner_email && (
                            <span className="text-[10px] text-slate-500">
                              ส่งโดย: <strong>{shop.owner_email}</strong>
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-black text-slate-900">{shop.name}</h3>
                        <p className="text-xs text-slate-600 flex items-center gap-1">
                          <MapPin size={13} className="text-rose-500 shrink-0" />
                          <span>{shop.address}</span>
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-0.5">
                          <span className="flex items-center gap-1">
                            <Phone size={12} className="text-emerald-600" /> {shop.phone || "ไม่ระบุเบอร์"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={12} className="text-blue-600" /> {shop.open_hours || "08:00 - 18:00 น."}
                          </span>
                          <a
                            href={
                              shop.google_maps_url ||
                              `https://www.google.com/maps?q=${shop.latitude},${shop.longitude}`
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#1a73e8] hover:underline font-bold flex items-center gap-1"
                          >
                            ตรวจพิกัด ({shop.latitude.toFixed(5)}, {shop.longitude.toFixed(5)})
                            <ExternalLink size={11} />
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Approve / Reject Controls */}
                    <div className="flex flex-col gap-2 shrink-0 md:w-72">
                      <button
                        type="button"
                        onClick={() => {
                          approveShopByAdmin(shop.id);
                          showToast(
                            "success",
                            `อนุมัติ "${shop.name}" เรียบร้อยแล้ว! อู่แสดงบนแผนที่ฝั่งผู้ใช้ทันที`
                          );
                        }}
                        className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition"
                      >
                        <CheckCircle2 size={15} />
                        <span>อนุมัติให้แสดงบนแผนที่</span>
                      </button>

                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={rejectDrafts[shop.id] || ""}
                          onChange={(e) =>
                            setRejectDrafts((prev) => ({ ...prev, [shop.id]: e.target.value }))
                          }
                          placeholder="เหตุผลที่ปฏิเสธ (เช่น พิกัดไม่ตรง)"
                          className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] outline-none focus:border-rose-400"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            rejectShopByAdmin(
                              shop.id,
                              rejectDrafts[shop.id] || "ข้อมูลหรือพิกัดร้านยังไม่ผ่านการตรวจสอบ"
                            );
                            showToast("error", `ปฏิเสธคำขอ "${shop.name}" เรียบร้อยแล้ว`);
                          }}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-black shrink-0 transition"
                        >
                          ปฏิเสธ
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Submitted Price Table Preview */}
                  {shop.services && shop.services.length > 0 && (
                    <div className="pt-3 border-t border-slate-100">
                      <p className="text-[11px] font-bold text-slate-500 mb-1.5">
                        รายการราคาบริการที่เจ้าของอู่กรอกไว้ ({shop.services.length} รายการ):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {shop.services.map((srv) => (
                          <span
                            key={srv.id}
                            className="text-[11px] bg-amber-50 border border-amber-200 text-amber-900 px-2.5 py-1 rounded-xl font-semibold"
                          >
                            {srv.name}: <strong>฿{srv.minPrice}</strong>
                            {srv.maxPrice && srv.maxPrice > srv.minPrice ? `–฿${srv.maxPrice}` : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: MANAGE ALL SHOPS */}
        {activeTab === "shops" && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-col sm:flex-row gap-2.5 items-center justify-between">
              <div className="relative flex-1 w-full">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={shopSearch}
                  onChange={(e) => setShopSearch(e.target.value)}
                  placeholder="ค้นหาชื่ออู่, หมวดหมู่, เบอร์โทร หรือที่อยู่..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-[#1a73e8]"
                />
              </div>
              <div className="flex gap-1.5 flex-wrap w-full sm:w-auto">
                {[
                  { id: "all", label: "ทั้งหมด" },
                  { id: "open", label: "เปิดใช้งาน" },
                  { id: "closed", label: "ปิดชั่วคราว/ถาวร" },
                  { id: "rejected", label: "ถูกปฏิเสธ" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setShopStatusFilter(f.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      shopStatusFilter === f.id
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredShops.map((shop) => {
                const isClosed =
                  shop.open_status?.includes("ปิดถาวร") || shop.open_status?.includes("ปิดชั่วคราว");
                return (
                  <div
                    key={shop.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {shop.category}
                        </span>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            shop.approval_status === "pending"
                              ? "bg-amber-100 text-amber-800"
                              : shop.approval_status === "rejected"
                              ? "bg-rose-100 text-rose-700"
                              : isClosed
                              ? "bg-rose-100 text-rose-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {shop.approval_status === "pending"
                            ? "รออนุมัติ"
                            : shop.approval_status === "rejected"
                            ? "ปฏิเสธแล้ว"
                            : shop.open_status}
                        </span>
                        <span className="text-[10px] text-amber-600 font-bold">
                          ★ {shop.rating_avg} ({(shop.reviews || []).length} รีวิว)
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-slate-900">{shop.name}</h3>
                      <p className="text-xs text-slate-500 truncate">{shop.address}</p>
                      <p className="text-[11px] text-slate-500">
                        โทร: {shop.phone || "-"} • เวลาทำการ: {shop.open_hours || "08:00 - 18:00 น."}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(shop)}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#1a73e8] border border-blue-200 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                      >
                        <Edit3 size={13} /> แก้ไข
                      </button>

                      {!isClosed ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateManagedShop(shop.id, { open_status: "ปิดถาวร" });
                            showToast("success", `อัปเดตสถานะ "${shop.name}" เป็น ปิดถาวร แล้ว`);
                          }}
                          className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold transition"
                        >
                          แจ้งปิดถาวร
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            updateManagedShop(shop.id, { open_status: "เปิดอยู่" });
                            showToast("success", `เปิดใช้งาน "${shop.name}" อีกครั้งเรียบร้อยแล้ว`);
                          }}
                          className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold transition"
                        >
                          เปิดใช้งานใหม่
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          deleteShopByAdmin(shop.id);
                          showToast("error", `ลบอู่ "${shop.name}" ออกจากระบบเรียบร้อยแล้ว`);
                        }}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                      >
                        <Trash2 size={13} /> ลบอู่
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: REVIEW MODERATION */}
        {activeTab === "reviews" && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 relative">
              <Search size={15} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={reviewSearch}
                onChange={(e) => setReviewSearch(e.target.value)}
                placeholder="ค้นหาชื่อร้าน, ชื่อผู้รีวิว หรือข้อความรีวิว..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-[#1a73e8]"
              />
            </div>

            {filteredReviews.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs text-slate-400">
                ไม่พบรายการรีวิวที่ตรงกับคำค้นหา
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredReviews.map(({ shopId, shopName, shopCategory, review }) => (
                  <div
                    key={`${shopId}-${review.id}`}
                    className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black text-[#1a73e8]">{shopName}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          {shopCategory}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-black text-amber-500">
                          <Star size={12} className="fill-amber-400 text-amber-400" /> {review.rating}
                        </span>
                        <span className="text-[10px] text-slate-400">{review.relative_time}</span>
                      </div>
                      <p className="text-xs font-bold text-slate-800">โดย: {review.author}</p>
                      <p className="text-xs text-slate-600 leading-relaxed">&ldquo;{review.comment}&rdquo;</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        deleteReviewByAdmin(shopId, review.id);
                        showToast("error", `ลบรีวิวของ "${review.author}" ออกจากร้าน "${shopName}" แล้ว`);
                      }}
                      className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 self-start sm:self-center transition"
                    >
                      <Trash2 size={14} /> ลบรีวิวนี้
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: USER SHOP REPORTS (รับแจ้งร้านปิด/เบอร์ผิดจากฝั่งผู้ใช้) */}
        {activeTab === "reports" && (
          <div className="space-y-3">
            {reports.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
                <Flag size={34} className="mx-auto text-slate-300" />
                <h3 className="text-sm font-black text-slate-800">ยังไม่มีรายงานแจ้งปัญหาจากผู้ใช้</h3>
                <p className="text-xs text-slate-500">
                  เมื่อผู้ใช้กด &ldquo;แจ้งข้อมูลร้านไม่ตรง / ร้านปิดกิจการแล้ว&rdquo; จากหน้าแผนที่ รายการจะส่งเข้ามาที่นี่ทันที
                </p>
              </div>
            ) : (
              reports.map((rep) => {
                const targetShop = shops.find((s) => s.id === rep.shopId);
                const adminLabel = user?.user_metadata?.full_name || user?.email || "Admin";
                return (
                  <div
                    key={rep.id}
                    className={`bg-white rounded-2xl border p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                      rep.status === "open" ? "border-rose-200 bg-rose-50/20" : "border-slate-200 opacity-75"
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            rep.status === "open"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {rep.status === "open" ? "รอดำเนินการ" : "ดำเนินการแล้ว"}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                          {rep.reason}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(rep.created_at).toLocaleString("th-TH")}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-slate-900">{rep.shopName}</h4>
                      <p className="text-xs text-slate-600">
                        ผู้แจ้ง: <strong>{rep.reporter}</strong>
                        {rep.detail ? ` — "${rep.detail}"` : ""}
                      </p>
                      {rep.resolutionNote && (
                        <p className="text-[11px] text-emerald-700 font-semibold">
                          ผลการดำเนินการ: {rep.resolutionNote}
                        </p>
                      )}
                    </div>

                    {rep.status === "open" && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {targetShop && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(targetShop)}
                              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#1a73e8] border border-blue-200 rounded-xl text-xs font-bold transition"
                            >
                              แก้ไขร้านนี้
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updateManagedShop(targetShop.id, { open_status: "ปิดถาวร" });
                                resolveShopReport(rep.id, "ปรับสถานะร้านเป็นปิดถาวรตามรายงานแล้ว", adminLabel);
                                showToast("success", `ปิดสถานะร้าน "${rep.shopName}" และปิดเคสแล้ว`);
                              }}
                              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition"
                            >
                              ปิดร้านถาวร &amp; ปิดเคส
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            resolveShopReport(rep.id, "ตรวจสอบข้อมูลและปิดเคสเรียบร้อยแล้ว", adminLabel);
                            showToast("success", `ปิดเคสแจ้งปัญหาของ "${rep.shopName}" เรียบร้อยแล้ว`);
                          }}
                          className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold transition"
                        >
                          ปิดเคส (ตรวจแล้ว)
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 5: ADMIN AUDIT LOG (ประวัติการทำงานตรวจสอบย้อนหลังได้) */}
        {activeTab === "audit" && (
          <div className="space-y-2.5">
            {auditLogs.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
                <History size={34} className="mx-auto text-slate-300" />
                <p className="text-sm font-bold text-slate-700">ยังไม่มีประวัติการทำงานของ Admin</p>
                <p className="text-xs text-slate-500">
                  ทุกการอนุมัติ ปฏิเสธ แก้ไข ลบอู่ ลบรีวิว และปิดเคสแจ้งปัญหาจะถูกบันทึกไว้ที่นี่อัตโนมัติ
                </p>
              </div>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {log.action}
                      </span>
                      <span className="text-xs font-black text-slate-900">{log.targetName}</span>
                    </div>
                    <p className="text-xs text-slate-600">{log.detail}</p>
                  </div>
                  <div className="text-[10px] text-slate-400 sm:text-right shrink-0">
                    <p className="font-bold text-slate-600">โดย: {log.adminName}</p>
                    <p>{new Date(log.timestamp).toLocaleString("th-TH")}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Edit Shop Modal */}
      {editingShop && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAdminEdit}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">แก้ไขข้อมูลอู่ซ่อมรถ (Admin)</h3>
              <button
                type="button"
                onClick={() => setEditingShop(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">ชื่อร้าน</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">หมวดหมู่</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as ShopItem["category"])}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">สถานะร้าน</label>
                  <select
                    value={editOpenStatus}
                    onChange={(e) => setEditOpenStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    {OPEN_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">เบอร์โทร</label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">เวลาเปิด-ปิด</label>
                  <input
                    type="text"
                    value={editOpenHours}
                    onChange={(e) => setEditOpenHours(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">ที่อยู่</label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingShop(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#1a73e8] hover:bg-[#1557b0] text-white rounded-xl text-xs font-black flex items-center gap-1.5"
              >
                <Save size={14} /> บันทึกการแก้ไข
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
