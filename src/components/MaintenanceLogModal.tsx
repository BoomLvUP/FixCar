"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Drawer } from "vaul";
import {
  Car,
  Plus,
  Calendar,
  Gauge,
  Wrench,
  AlertCircle,
  Bell,
  CheckCircle2,
  Trash2,
  Edit2,
  X,
  Sparkles,
  ChevronRight,
  Clock,
  CircleDollarSign,
  ClipboardCheck,
  LogOut,
  LogIn,
  UserCheck,
  Shield,
} from "lucide-react";
import { useAuth, ROLE_META } from "@/lib/authContext";

interface VehicleProfile {
  brand: string;
  model: string;
  plate: string;
  currentMileage: number;
}

interface ServiceRecord {
  id: string;
  date: string;
  serviceType: string;
  mileage: number;
  cost: number;
  shopName: string;
  notes: string;
}

interface MaintenanceLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenChecklist?: () => void;
  onOpenFairPrice?: () => void;
}

export default function MaintenanceLogModal({
  isOpen,
  onClose,
  onOpenChecklist,
  onOpenFairPrice,
}: MaintenanceLogModalProps) {
  const { user, role, openAuthModal, signOut, requireAuth } = useAuth();
  const [profile, setProfile] = useState<VehicleProfile | null>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("fixcar_vehicle_profile");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // If it was the old default mock, ignore it so user can add fresh
          if (parsed.brand === "Toyota" && parsed.plate === "กข 1234 อุบลราชธานี") {
            return null;
          }
          return parsed;
        } catch (e) {}
      }
    }
    return null;
  });

  const [records, setRecords] = useState<ServiceRecord[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("fixcar_service_records");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {}
      }
    }
    return [];
  });

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isAddingRecord, setIsAddingRecord] = useState(false);

  // New Record Form State
  const [formType, setFormType] = useState("เปลี่ยนถ่ายน้ำมันเครื่อง");
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formMileage, setFormMileage] = useState(0);
  const [formCost, setFormCost] = useState("");
  const [formShop, setFormShop] = useState("");
  const [formNotes, setFormNotes] = useState("");

  // Edit/Add Profile Form State
  const [editBrand, setEditBrand] = useState("");
  const [editModel, setEditModel] = useState("");
  const [editPlate, setEditPlate] = useState("");
  const [editMileage, setEditMileage] = useState(0);

  // Sync to LocalStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (profile) {
        localStorage.setItem("fixcar_vehicle_profile", JSON.stringify(profile));
      } else {
        localStorage.removeItem("fixcar_vehicle_profile");
      }
    }
  }, [profile]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("fixcar_service_records", JSON.stringify(records));
    }
  }, [records]);

  // Handle Save Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBrand.trim()) return;

    const updated: VehicleProfile = {
      brand: editBrand.trim(),
      model: editModel.trim(),
      plate: editPlate.trim(),
      currentMileage: Number(editMileage) || 0,
    };
    setProfile(updated);
    setIsEditingProfile(false);
  };

  // Handle Add Record
  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const currentVehicleMileage = profile?.currentMileage || 0;
    const newRec: ServiceRecord = {
      id: `rec-${Date.now()}`,
      date: formDate,
      serviceType: formType,
      mileage: Number(formMileage) || currentVehicleMileage,
      cost: Number(formCost) || 0,
      shopName: formShop.trim() || "อู่ทั่วไป",
      notes: formNotes.trim(),
    };

    setRecords((prev) => [newRec, ...prev]);

    // Update vehicle mileage if higher
    if (profile && newRec.mileage > profile.currentMileage) {
      setProfile((p) => (p ? { ...p, currentMileage: newRec.mileage } : null));
    }

    setIsAddingRecord(false);
    setFormNotes("");
    setFormCost("");
    setFormShop("");
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  // Calculate Reminders
  const currentMileage = profile?.currentMileage || 0;
  const lastOilChange = records.find((r) => r.serviceType.includes("น้ำมันเครื่อง"));
  const oilNextMileage = lastOilChange ? lastOilChange.mileage + 10000 : currentMileage + 10000;
  const oilDistanceRemaining = oilNextMileage - currentMileage;

  const lastTireRotation = records.find((r) => r.serviceType.includes("ยาง"));
  const tireNextMileage = lastTireRotation ? lastTireRotation.mileage + 10000 : currentMileage + 10000;
  const tireDistanceRemaining = tireNextMileage - currentMileage;

  const totalExpense = records.reduce((sum, r) => sum + r.cost, 0);

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[92vh] fixed inset-x-0 bottom-0 z-50 p-5 shadow-2xl outline-none max-w-2xl w-full mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <Car size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900 leading-tight">รถของฉัน & สมุดบันทึกซ่อม</h2>
                <p className="text-xs text-gray-500">บันทึกประวัติและเตือนรอบเช็กระยะ</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 pr-0.5 no-scrollbar space-y-4 pt-3 pb-8">
            {/* Account Status & Login / Logout Bar */}
            {user ? (
              <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#1a73e8] to-indigo-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                      {(user.user_metadata?.full_name?.[0] || user.email?.[0] || "U").toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-black text-gray-900 truncate">
                          {user.user_metadata?.full_name || user.email?.split("@")[0] || "สมาชิก FixCar"}
                        </span>
                        <span
                          className={`inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full border shrink-0 ${ROLE_META[role].badgeClass}`}
                        >
                          <UserCheck size={10} /> {ROLE_META[role].shortLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await signOut();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 text-xs font-bold flex items-center gap-1.5 shrink-0 active:scale-95 transition"
                  >
                    <LogOut size={13} />
                    <span>ออกจากระบบ</span>
                  </button>
                </div>

                {role === "shop_owner" && (
                  <Link
                    href="/owner"
                    onClick={onClose}
                    className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black flex items-center justify-center gap-1.5 transition shadow-xs"
                  >
                    <Wrench size={14} />
                    <span>เปิดหน้าจัดการอู่ของฉัน (Shop Owner Dashboard)</span>
                  </Link>
                )}

                {role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={onClose}
                    className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 transition shadow-xs"
                  >
                    <Shield size={14} />
                    <span>เปิดหน้าผู้ดูแลระบบ (Admin Panel)</span>
                  </Link>
                )}
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-800">ใช้งานในฐานะผู้เยี่ยมชม (Guest)</p>
                  <p className="text-[11px] text-gray-500 truncate">เข้าสู่ระบบเพื่อผูกบัญชีผู้ใช้งานและจัดการข้อมูลรถ</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openAuthModal();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 active:scale-95 transition shadow-xs"
                >
                  <LogIn size={13} />
                  <span>เข้าสู่ระบบ</span>
                </button>
              </div>
            )}

            {/* Quick Actions: Pre-Trip Safety Checklist & Fair Price Guide */}
            <div className="grid grid-cols-2 gap-2">
              {/* Tool 1: 5-Minute Safety Checklist */}
              <div
                onClick={() => onOpenChecklist && onOpenChecklist()}
                className="bg-gradient-to-br from-indigo-50 to-blue-50/60 border border-indigo-100/90 rounded-2xl p-3 flex flex-col justify-between gap-2 shadow-xs cursor-pointer hover:bg-indigo-100/50 active:scale-[0.98] transition group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                    <ClipboardCheck size={16} />
                  </div>
                  <span className="text-[9px] font-bold text-indigo-700 bg-indigo-100 px-1.5 py-0.5 rounded-full">
                    Checklist
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900 group-hover:text-indigo-600 transition-colors">
                    ตรวจรถ 5 นาที
                  </h4>
                  <p className="text-[10px] text-gray-500 line-clamp-1">เก๋ง • มอเตอร์ไซค์ • รถ EV • กระบะ</p>
                </div>
              </div>

              {/* Tool 2: Fair Price Guide */}
              <div
                onClick={() => onOpenFairPrice && onOpenFairPrice()}
                className="bg-gradient-to-br from-amber-50 to-orange-50/60 border border-amber-200/70 rounded-2xl p-3 flex flex-col justify-between gap-2 shadow-xs cursor-pointer hover:bg-amber-100/50 active:scale-[0.98] transition group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                    <CircleDollarSign size={16} />
                  </div>
                  <span className="text-[9px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded-full">
                    Price Index
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900 group-hover:text-amber-600 transition-colors">
                    เทียบราคาค่าซ่อม
                  </h4>
                  <p className="text-[10px] text-gray-500 line-clamp-1">เรตราคาจริงรายอู่ รอบ ม.อุบลฯ</p>
                </div>
              </div>
            </div>

            {/* Vehicle Profile Section */}
            {!profile && !isEditingProfile ? (
              /* Empty State: Prompt user to add vehicle */
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-5 rounded-3xl shadow-lg text-center space-y-3 relative overflow-hidden">
                <div className="w-14 h-14 rounded-2xl bg-white/10 text-indigo-300 flex items-center justify-center mx-auto shadow-inner">
                  <Car size={32} />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">ยังไม่มีข้อมูลยานพาหนะ</h3>
                  <p className="text-xs text-slate-300 mt-1 max-w-[280px] mx-auto leading-relaxed">
                    เพิ่มข้อมูลรถยนต์หรือมอเตอร์ไซค์ของคุณ เพื่อเปิดระบบคำนวณและแจ้งเตือนรอบเช็กระยะ
                  </p>
                </div>
                <button
                  onClick={() => {
                    requireAuth("เพิ่มยานพาหนะของฉัน", () => {
                      setEditBrand("");
                      setEditModel("");
                      setEditPlate("");
                      setEditMileage(0);
                      setIsEditingProfile(true);
                    });
                  }}
                  className="w-full py-3 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-black rounded-xl shadow-md transition active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <Plus size={16} />
                  + เพิ่มยานพาหนะของฉัน
                </button>
              </div>
            ) : isEditingProfile ? (
              /* Add/Edit Vehicle Form */
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-4 rounded-3xl shadow-lg">
                <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-3">
                  <span className="text-xs font-black text-white">
                    {profile ? "แก้ไขข้อมูลยานพาหนะ" : "เพิ่มยานพาหนะใหม่"}
                  </span>
                  {profile && (
                    <button
                      onClick={() => setIsEditingProfile(false)}
                      className="text-slate-400 hover:text-white p-1"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-slate-300 block mb-0.5">
                        ยี่ห้อ (เช่น Honda, Toyota)
                      </label>
                      <input
                        type="text"
                        value={editBrand}
                        onChange={(e) => setEditBrand(e.target.value)}
                        placeholder="เช่น Honda"
                        required
                        className="w-full text-xs bg-white/10 border border-white/20 rounded-xl px-2.5 py-2 text-white outline-none focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-300 block mb-0.5">
                        รุ่น (เช่น City, Wave 110i)
                      </label>
                      <input
                        type="text"
                        value={editModel}
                        onChange={(e) => setEditModel(e.target.value)}
                        placeholder="เช่น City Hatchback"
                        className="w-full text-xs bg-white/10 border border-white/20 rounded-xl px-2.5 py-2 text-white outline-none focus:border-blue-400"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-slate-300 block mb-0.5">
                        ป้ายทะเบียน
                      </label>
                      <input
                        type="text"
                        value={editPlate}
                        onChange={(e) => setEditPlate(e.target.value)}
                        placeholder="เช่น กข 1234 กทม"
                        className="w-full text-xs bg-white/10 border border-white/20 rounded-xl px-2.5 py-2 text-white outline-none focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-300 block mb-0.5">
                        เลขไมล์ปัจจุบัน (กม.)
                      </label>
                      <input
                        type="number"
                        value={editMileage || ""}
                        onChange={(e) => setEditMileage(Number(e.target.value))}
                        placeholder="เช่น 25000"
                        className="w-full text-xs bg-white/10 border border-white/20 rounded-xl px-2.5 py-2 text-white outline-none focus:border-blue-400"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1.5">
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-black rounded-xl shadow-md transition active:scale-95"
                    >
                      {profile ? "บันทึกการแก้ไข" : "ยืนยันเพิ่มยานพาหนะ"}
                    </button>
                    {profile && (
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="px-3 py-2 bg-white/10 text-slate-300 text-xs font-semibold rounded-xl"
                      >
                        ยกเลิก
                      </button>
                    )}
                  </div>
                </form>
              </div>
            ) : profile ? (
              /* Vehicle Profile Display Card */
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-4 rounded-3xl shadow-lg relative overflow-hidden">
                <div className="absolute right -bottom-4 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">
                        ยานพาหนะของฉัน
                      </span>
                      <h3 className="text-lg font-black leading-snug">
                        {profile.brand} {profile.model}
                      </h3>
                      <p className="text-xs text-slate-300 font-medium">{profile.plate || "ไม่ระบุทะเบียน"}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditBrand(profile.brand);
                          setEditModel(profile.model);
                          setEditPlate(profile.plate);
                          setEditMileage(profile.currentMileage);
                          setIsEditingProfile(true);
                        }}
                        className="p-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-slate-200 transition"
                        title="แก้ไขข้อมูลรถ"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("ต้องการลบข้อมูลยานพาหนะนี้ใช่หรือไม่?")) {
                            setProfile(null);
                          }
                        }}
                        className="p-1.5 bg-white/10 hover:bg-rose-500/30 rounded-xl text-slate-300 hover:text-rose-300 transition"
                        title="ลบข้อมูลรถ"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block">เลขไมล์ปัจจุบัน</span>
                      <div className="text-base font-black text-amber-400 flex items-center gap-1">
                        <Gauge size={16} />
                        {profile.currentMileage.toLocaleString()} กม.
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-medium block">รวมค่าบำรุงรักษา</span>
                      <div className="text-sm font-black text-white">฿{totalExpense.toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Smart Maintenance Reminders (Only when profile exists) */}
            {profile && (
              <div className="space-y-2">
                <span className="text-xs font-black text-gray-900 flex items-center gap-1.5">
                  <Bell size={14} className="text-amber-500" />
                  การแจ้งเตือนรอบเช็กระยะถัดไป
                </span>

                <div className="grid grid-cols-2 gap-2">
                  {/* Oil Change Reminder */}
                  <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl">
                    <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
                      <Wrench size={13} className="text-amber-600 shrink-0" />
                      <span>น้ำมันเครื่อง</span>
                    </div>
                    <div className="text-xs font-black text-amber-700 mt-1">
                      {oilDistanceRemaining > 0 ? (
                        `อีก ${oilDistanceRemaining.toLocaleString()} กม.`
                      ) : (
                        <span className="text-rose-600">เลยกำหนดแล้ว!</span>
                      )}
                    </div>
                    <span className="text-[10px] text-amber-800/70 font-medium block mt-0.5">
                      ครบที่ {oilNextMileage.toLocaleString()} กม.
                    </span>
                  </div>

                  {/* Tire Rotation Reminder */}
                  <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-2xl">
                    <div className="flex items-center gap-1.5 text-blue-900 font-bold text-xs">
                      <Wrench size={13} className="text-blue-600 shrink-0" />
                      <span>สลับยาง/ถ่วงล้อ</span>
                    </div>
                    <div className="text-xs font-black text-blue-700 mt-1">
                      {tireDistanceRemaining > 0 ? (
                        `อีก ${tireDistanceRemaining.toLocaleString()} กม.`
                      ) : (
                        <span className="text-rose-600">เลยกำหนดแล้ว!</span>
                      )}
                    </div>
                    <span className="text-[10px] text-blue-800/70 font-medium block mt-0.5">
                      ครบที่ {tireNextMileage.toLocaleString()} กม.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Add Service Record Form or Button */}
            {!isAddingRecord ? (
              <button
                onClick={() => {
                  if (!profile) {
                    setIsEditingProfile(true);
                    return;
                  }
                  requireAuth("บันทึกประวัติการซ่อม", () => {
                    setFormMileage(profile.currentMileage);
                    setIsAddingRecord(true);
                  });
                }}
                className="w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-[#1a73e8] border border-blue-200 text-xs font-black rounded-2xl transition flex items-center justify-center gap-1.5 active:scale-98"
              >
                <Plus size={16} />
                + บันทึกรายการซ่อม/เช็กระยะใหม่
              </button>
            ) : (
              <form
                onSubmit={handleAddRecord}
                className="bg-gray-50 border border-gray-200 rounded-3xl p-4 space-y-3 animate-in fade-in"
              >
                <div className="flex items-center justify-between pb-1 border-b border-gray-200">
                  <span className="text-xs font-black text-gray-900">เพิ่มบันทึกการซ่อมใหม่</span>
                  <button
                    type="button"
                    onClick={() => setIsAddingRecord(false)}
                    className="p-1 text-gray-400 hover:text-gray-600"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">รายการบริการ</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full text-xs bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-gray-800 outline-none"
                  >
                    <option value="เปลี่ยนถ่ายน้ำมันเครื่อง">เปลี่ยนถ่ายน้ำมันเครื่อง</option>
                    <option value="เปลี่ยนแบตเตอรี่">เปลี่ยนแบตเตอรี่</option>
                    <option value="สลับยาง/ถ่วงล้อ">สลับยาง/ถ่วงล้อ</option>
                    <option value="เปลี่ยนยางชุดใหม่">เปลี่ยนยางชุดใหม่</option>
                    <option value="เปลี่ยนผ้าเบรก/เจียรจาน">เปลี่ยนผ้าเบรก/เจียรจาน</option>
                    <option value="ล้างแอร์/เติมน้ำยา">ล้างแอร์/เติมน้ำยา</option>
                    <option value="ซ่อมช่วงล่าง">ซ่อมช่วงล่าง</option>
                    <option value="เช็กระยะทั่วไป">เช็กระยะทั่วไป</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-gray-600 block mb-1">วันที่</label>
                    <input
                      type="date"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      required
                      className="w-full text-xs bg-white border border-gray-200 rounded-xl px-2 py-1.5 text-gray-800 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-600 block mb-1">เลขไมล์ (กม.)</label>
                    <input
                      type="number"
                      value={formMileage}
                      onChange={(e) => setFormMileage(Number(e.target.value))}
                      required
                      className="w-full text-xs bg-white border border-gray-200 rounded-xl px-2 py-1.5 text-gray-800 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-gray-600 block mb-1">ค่าใช้จ่าย (บาท)</label>
                    <input
                      type="number"
                      value={formCost}
                      onChange={(e) => setFormCost(e.target.value)}
                      placeholder="เช่น 1850"
                      className="w-full text-xs bg-white border border-gray-200 rounded-xl px-2 py-1.5 text-gray-800 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-600 block mb-1">ชื่ออู่/ศูนย์บริการ</label>
                    <input
                      type="text"
                      value={formShop}
                      onChange={(e) => setFormShop(e.target.value)}
                      placeholder="เช่น บี-ควิก"
                      className="w-full text-xs bg-white border border-gray-200 rounded-xl px-2 py-1.5 text-gray-800 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">หมายเหตุเพิ่มเติม</label>
                  <input
                    type="text"
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="เช่น น้ำมันเครื่อง 0W-20, รับประกัน 1 ปี"
                    className="w-full text-xs bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 text-gray-800 outline-none"
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#1a73e8] text-white text-xs font-bold rounded-xl shadow-sm"
                  >
                    บันทึกรายการ
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingRecord(false)}
                    className="px-3 py-2 bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl"
                  >
                    ยกเลิก
                  </button>
                </div>
              </form>
            )}

            {/* Service History Timeline */}
            <div className="space-y-2">
              <span className="text-xs font-black text-gray-900 block">
                ประวัติการบำรุงรักษา ({records.length} รายการ)
              </span>

              {records.length === 0 ? (
                <div className="py-8 text-center text-gray-400 text-xs font-medium bg-gray-50 rounded-2xl">
                  ยังไม่มีประวัติการซ่อม กดปุ่มด้านบนเพื่อเริ่มบันทึก
                </div>
              ) : (
                records.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3.5 bg-white border border-gray-200/80 rounded-2xl shadow-xs space-y-1.5 relative group"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-black text-gray-900 leading-snug">{rec.serviceType}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-gray-400 font-semibold mt-0.5">
                          <span className="flex items-center gap-0.5">
                            <Calendar size={11} /> {rec.date}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-0.5 text-indigo-600 font-bold">
                            <Gauge size={11} /> {rec.mileage.toLocaleString()} กม.
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-[#1a73e8]">
                          ฿{rec.cost.toLocaleString()}
                        </span>
                        <button
                          onClick={() => handleDeleteRecord(rec.id)}
                          className="text-gray-300 hover:text-rose-500 p-1"
                          title="ลบรายการ"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="pt-1 text-[11px] text-gray-600 flex items-center justify-between">
                      <span className="text-gray-500 font-medium">📍 {rec.shopName}</span>
                      {rec.notes && <span className="text-gray-400 italic text-[10px]">{rec.notes}</span>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
