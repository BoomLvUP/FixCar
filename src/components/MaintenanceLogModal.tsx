"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Drawer } from "vaul";
import {
  Car,
  Bike,
  Zap,
  Truck,
  Plus,
  Calendar,
  Gauge,
  Wrench,
  Bell,
  Trash2,
  Edit2,
  X,
  CircleDollarSign,
  ClipboardCheck,
  LogOut,
  LogIn,
  UserCheck,
  Shield,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  FileCheck2,
  BatteryCharging,
} from "lucide-react";
import { useAuth, ROLE_META } from "@/lib/authContext";
import { getApprovedShops } from "@/lib/shopStore";
import type { VehicleChecklistType } from "@/components/PreTripChecklistModal";

export type GarageVehicleType = VehicleChecklistType; // "moto" | "car" | "ev" | "pickup"

export interface VehicleProfile {
  id: string;
  vehicleType: GarageVehicleType;
  name: string;
  brand?: string;
  model?: string;
  currentMileage: number;
  plate?: string;
  taxExpiryDate?: string;
  emergencySpec?: string;
}

export interface ServiceRecord {
  id: string;
  vehicleId: string;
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

interface ReminderRule {
  label: string;
  intervalKm: number;
  matchKeywords: string[];
  accentClass: string;
}

interface VehicleTypeConfig {
  id: GarageVehicleType;
  label: string;
  shortLabel: string;
  popularModels: string[];
  servicePresets: string[];
  specPlaceholders: string[];
  primaryReminder: ReminderRule;
  secondaryReminder: ReminderRule;
}

const VEHICLE_TYPE_CONFIGS: Record<GarageVehicleType, VehicleTypeConfig> = {
  moto: {
    id: "moto",
    label: "มอเตอร์ไซค์",
    shortLabel: "มอเตอร์ไซค์",
    popularModels: [
      "Honda Wave",
      "Honda Click / PCX",
      "Yamaha Grand Filano / Finn",
      "Honda Scoopy / Giorno",
      "มอเตอร์ไซค์ทั่วไป",
    ],
    servicePresets: [
      "เปลี่ยนถ่ายน้ำมันเครื่อง",
      "ปะยาง / เปลี่ยนยางนอก-ใน",
      "ตั้งโซ่-สเตอร์ / เช็กสายพาน",
      "เปลี่ยนแบตเตอรี่มอเตอร์ไซค์",
      "เปลี่ยนผ้าเบรก / น้ำมันเฟืองท้าย",
      "เช็กระยะทั่วไป",
    ],
    specPlaceholders: [
      "ยางหน้า 70/90-17 หลัง 80/90-17 • แบต 5Ah",
      "ยาง Tubeless ขอบ 12-14 • แบตแห้ง 5-7Ah",
    ],
    primaryReminder: {
      label: "ถ่ายน้ำมันเครื่อง",
      intervalKm: 3000,
      matchKeywords: ["น้ำมันเครื่อง", "เช็กระยะ"],
      accentClass: "amber",
    },
    secondaryReminder: {
      label: "โซ่-สเตอร์ / สายพาน & ยาง",
      intervalKm: 8000,
      matchKeywords: ["โซ่", "สเตอร์", "สายพาน", "ยาง"],
      accentClass: "blue",
    },
  },
  car: {
    id: "car",
    label: "รถเก๋ง / Eco Car",
    shortLabel: "รถเก๋ง",
    popularModels: [
      "Toyota Yaris / Ativ",
      "Honda City / Civic",
      "Mazda 2",
      "Nissan Almera",
      "รถเก๋งทั่วไป",
    ],
    servicePresets: [
      "เปลี่ยนถ่ายน้ำมันเครื่อง",
      "สลับยาง / ถ่วงล้อ",
      "เปลี่ยนแบตเตอรี่",
      "เปลี่ยนผ้าเบรก / เจียรจาน",
      "ล้างแอร์ / เปลี่ยนกรองแอร์",
      "เปลี่ยนยางชุดใหม่",
    ],
    specPlaceholders: [
      "ยาง 185/60 R15 • แบตเตอรี่ 45Ah (ขั้วซ้าย)",
      "ยาง 195/55 R16 • น้ำมันเครื่อง 0W-20",
    ],
    primaryReminder: {
      label: "ถ่ายน้ำมันเครื่อง",
      intervalKm: 10000,
      matchKeywords: ["น้ำมันเครื่อง", "เช็กระยะ"],
      accentClass: "amber",
    },
    secondaryReminder: {
      label: "สลับยาง / เช็กระบบเบรก",
      intervalKm: 10000,
      matchKeywords: ["ยาง", "เบรก"],
      accentClass: "blue",
    },
  },
  ev: {
    id: "ev",
    label: "รถยนต์ไฟฟ้า EV",
    shortLabel: "รถไฟฟ้า EV",
    popularModels: [
      "BYD Dolphin / Atto 3",
      "NETA V",
      "ORA Good Cat",
      "MG4",
      "รถยนต์ไฟฟ้า EV ทั่วไป",
    ],
    servicePresets: [
      "เช็กระยะระบบแบตเตอรี่ & หล่อเย็น",
      "สลับยาง / ถ่วงล้อ EV",
      "เปลี่ยนกรองแอร์ PM2.5",
      "เช็กผ้าเบรก & ช่วงล่าง",
      "เปลี่ยนแบตเตอรี่ลูกเล็ก 12V",
      "เปลี่ยนยาง EV เฉพาะทาง",
    ],
    specPlaceholders: [
      "ยาง EV 215/55 R17 • แบตเสริม 12V 45Ah",
      "หัวชาร์จ CCS2 • ลมยางมาตรฐาน 36 psi",
    ],
    primaryReminder: {
      label: "เช็กระบบแบตเตอรี่ & หล่อเย็น",
      intervalKm: 15000,
      matchKeywords: ["แบต", "หล่อเย็น", "เช็กระยะ", "ระบบไฟ"],
      accentClass: "emerald",
    },
    secondaryReminder: {
      label: "สลับยาง & เปลี่ยนกรองแอร์",
      intervalKm: 15000,
      matchKeywords: ["ยาง", "กรองแอร์", "แอร์"],
      accentClass: "blue",
    },
  },
  pickup: {
    id: "pickup",
    label: "กระบะ / SUV",
    shortLabel: "กระบะ/SUV",
    popularModels: [
      "Isuzu D-Max",
      "Toyota Revo",
      "Ford Ranger",
      "Mitsubishi Triton",
      "กระบะ / SUV ทั่วไป",
    ],
    servicePresets: [
      "เปลี่ยนถ่ายน้ำมันเครื่องดีเซล & กรองโซล่า",
      "สลับยางบรรทุก / ตั้งศูนย์",
      "เปลี่ยนแบตเตอรี่ดีเซล",
      "เช็กช่วงล่าง / ผ้าเบรก",
      "ถ่ายน้ำมันเฟืองท้าย / เกียร์",
      "เปลี่ยนยางชุดใหม่",
    ],
    specPlaceholders: [
      "ยาง 265/65 R17 • แบตเตอรี่ 75-85Ah",
      "น้ำมันเครื่องดีเซล 10W-30 / 5W-30 (7 ลิตร)",
    ],
    primaryReminder: {
      label: "น้ำมันเครื่องดีเซล & กรอง",
      intervalKm: 10000,
      matchKeywords: ["น้ำมันเครื่อง", "กรอง", "เช็กระยะ"],
      accentClass: "amber",
    },
    secondaryReminder: {
      label: "สลับยาง & เช็กช่วงล่าง/เบรก",
      intervalKm: 10000,
      matchKeywords: ["ยาง", "ช่วงล่าง", "เบรก"],
      accentClass: "blue",
    },
  },
};

const VEHICLE_TYPE_ORDER: GarageVehicleType[] = ["moto", "car", "ev", "pickup"];

const GARAGE_STORAGE_KEY = "fixcar_garage_vehicles_v2";
const ACTIVE_VEHICLE_ID_KEY = "fixcar_active_vehicle_id_v2";
const SERVICE_RECORDS_KEY = "fixcar_service_records_v2";

function renderVehicleIcon(type: GarageVehicleType, size = 16) {
  switch (type) {
    case "moto":
      return <Bike size={size} />;
    case "ev":
      return <Zap size={size} />;
    case "pickup":
      return <Truck size={size} />;
    case "car":
    default:
      return <Car size={size} />;
  }
}

function inferTypeFromText(text: string): GarageVehicleType {
  const lower = text.toLowerCase();
  if (/wave|pcx|click|scoopy|forza|fino|finn|aerox|nmax|filano|vespa|msx|cbr|มอเตอร์|มอไซค์/.test(lower)) {
    return "moto";
  }
  if (/byd|atto|dolphin|seal|tesla|neta|ora|deepal|aion|mg4|ev|ไฟฟ้า/.test(lower)) {
    return "ev";
  }
  if (/hilux|revo|vigo|d-max|dmax|ranger|triton|navara|fortuner|mu-x|everest|กระบะ/.test(lower)) {
    return "pickup";
  }
  return "car";
}

function computeDaysUntil(dateStr?: string): number | null {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function MaintenanceLogModal({
  isOpen,
  onClose,
  onOpenChecklist,
  onOpenFairPrice,
}: MaintenanceLogModalProps) {
  const { user, role, openAuthModal, signOut } = useAuth();

  // Load multi-vehicle garage with automatic migration from legacy single-vehicle storage
  const [vehicles, setVehicles] = useState<VehicleProfile[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const savedV2 = localStorage.getItem(GARAGE_STORAGE_KEY);
      if (savedV2) {
        const parsed = JSON.parse(savedV2);
        if (Array.isArray(parsed)) return parsed;
      }
      // Migrate legacy single profile if present
      const legacy = localStorage.getItem("fixcar_vehicle_profile");
      if (legacy) {
        const parsed = JSON.parse(legacy);
        if (parsed && parsed.brand && !(parsed.brand === "Toyota" && parsed.plate === "กข 1234 อุบลราชธานี")) {
          const fullName = `${parsed.brand || ""} ${parsed.model || ""}`.trim() || "รถของฉัน";
          const migrated: VehicleProfile = {
            id: "veh-legacy-1",
            vehicleType: parsed.vehicleType || inferTypeFromText(fullName),
            name: fullName,
            brand: parsed.brand,
            model: parsed.model,
            currentMileage: Number(parsed.currentMileage) || 0,
            plate: parsed.plate || "",
          };
          return [migrated];
        }
      }
    } catch {}
    return [];
  });

  const [activeVehicleId, setActiveVehicleId] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem(ACTIVE_VEHICLE_ID_KEY) || "";
  });

  const [records, setRecords] = useState<ServiceRecord[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const savedV2 = localStorage.getItem(SERVICE_RECORDS_KEY);
      if (savedV2) {
        const parsed = JSON.parse(savedV2);
        if (Array.isArray(parsed)) return parsed;
      }
      const legacy = localStorage.getItem("fixcar_service_records");
      if (legacy) {
        const parsed = JSON.parse(legacy);
        if (Array.isArray(parsed)) {
          return parsed.map((r: Omit<ServiceRecord, "vehicleId"> & { vehicleId?: string }) => ({
            ...r,
            vehicleId: r.vehicleId || "veh-legacy-1",
          }));
        }
      }
    } catch {}
    return [];
  });

  // Ensure activeVehicleId always points to a valid vehicle if vehicles exist
  const activeVehicle = useMemo(() => {
    if (vehicles.length === 0) return null;
    return vehicles.find((v) => v.id === activeVehicleId) || vehicles[0];
  }, [vehicles, activeVehicleId]);

  useEffect(() => {
    if (activeVehicle && activeVehicle.id !== activeVehicleId) {
      setActiveVehicleId(activeVehicle.id);
    }
  }, [activeVehicle, activeVehicleId]);

  // Persist garage & sync active vehicle type for PreTripChecklistModal
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(GARAGE_STORAGE_KEY, JSON.stringify(vehicles));
      if (activeVehicle) {
        localStorage.setItem(ACTIVE_VEHICLE_ID_KEY, activeVehicle.id);
        localStorage.setItem("fixcar_active_vehicle_type", activeVehicle.vehicleType);
        localStorage.setItem(
          "fixcar_vehicle_profile",
          JSON.stringify({
            vehicleType: activeVehicle.vehicleType,
            name: activeVehicle.name,
            brand: activeVehicle.name,
            model: "",
            plate: activeVehicle.plate || "",
            currentMileage: activeVehicle.currentMileage,
          })
        );
      } else {
        localStorage.removeItem(ACTIVE_VEHICLE_ID_KEY);
        localStorage.removeItem("fixcar_vehicle_profile");
      }
    } catch {}
  }, [vehicles, activeVehicle]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(SERVICE_RECORDS_KEY, JSON.stringify(records));
    } catch {}
  }, [records]);

  // Add/Edit Vehicle Form State (Tap-first minimal form)
  const [formMode, setFormMode] = useState<"closed" | "add" | "edit">("closed");
  const [editType, setEditType] = useState<GarageVehicleType>("moto");
  const [editName, setEditName] = useState<string>(VEHICLE_TYPE_CONFIGS.moto.popularModels[0]);
  const [editMileage, setEditMileage] = useState<number>(0);
  const [showOptionalFields, setShowOptionalFields] = useState<boolean>(false);
  const [editPlate, setEditPlate] = useState<string>("");
  const [editTaxDate, setEditTaxDate] = useState<string>("");
  const [editEmergencySpec, setEditEmergencySpec] = useState<string>("");

  // Quick inline mileage custom input state
  const [isEditingMileageInline, setIsEditingMileageInline] = useState<boolean>(false);
  const [inlineMileageValue, setInlineMileageValue] = useState<string>("");

  // Add Service Record Form State
  const [isAddingRecord, setIsAddingRecord] = useState<boolean>(false);
  const [formType, setFormType] = useState<string>("เปลี่ยนถ่ายน้ำมันเครื่อง");
  const [formDate, setFormDate] = useState<string>(() => new Date().toISOString().split("T")[0]);
  const [formMileage, setFormMileage] = useState<number>(0);
  const [formCost, setFormCost] = useState<string>("");
  const [formShop, setFormShop] = useState<string>("");
  const [formNotes, setFormNotes] = useState<string>("");

  // Nearby approved shop suggestions matching active vehicle type
  const suggestedShopNames = useMemo(() => {
    const allShops = getApprovedShops();
    const vType = activeVehicle?.vehicleType || "car";
    const matched = allShops.filter((s) => {
      if (vType === "moto") return s.category === "จักรยานยนต์" || s.category === "ยาง";
      if (vType === "ev") return s.category === "EV" || s.category === "ยาง" || s.category === "แบตเตอรี่";
      return s.category === "เครื่องยนต์" || s.category === "ยาง" || s.category === "แบตเตอรี่";
    });
    return (matched.length > 0 ? matched : allShops).slice(0, 5).map((s) => s.name);
  }, [activeVehicle, isOpen]);

  const openAddVehicleForm = (presetType: GarageVehicleType = "moto") => {
    setEditType(presetType);
    setEditName(VEHICLE_TYPE_CONFIGS[presetType].popularModels[0]);
    setEditMileage(0);
    setEditPlate("");
    setEditTaxDate("");
    setEditEmergencySpec("");
    setShowOptionalFields(false);
    setFormMode("add");
  };

  const openEditVehicleForm = (vehicle: VehicleProfile) => {
    setEditType(vehicle.vehicleType);
    setEditName(vehicle.name);
    setEditMileage(vehicle.currentMileage);
    setEditPlate(vehicle.plate || "");
    setEditTaxDate(vehicle.taxExpiryDate || "");
    setEditEmergencySpec(vehicle.emergencySpec || "");
    setShowOptionalFields(Boolean(vehicle.plate || vehicle.taxExpiryDate || vehicle.emergencySpec));
    setFormMode("edit");
  };

  const handleSelectFormType = (nextType: GarageVehicleType) => {
    const prevModels = VEHICLE_TYPE_CONFIGS[editType].popularModels;
    setEditType(nextType);
    // Auto-fill popular chip 1 if user hadn't typed a custom vehicle name
    if (!editName.trim() || prevModels.includes(editName)) {
      setEditName(VEHICLE_TYPE_CONFIGS[nextType].popularModels[0]);
    }
  };

  const handleSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = editName.trim() || VEHICLE_TYPE_CONFIGS[editType].popularModels[0];
    const cleanMileage = Math.max(0, Number(editMileage) || 0);

    if (formMode === "edit" && activeVehicle) {
      const updated: VehicleProfile = {
        ...activeVehicle,
        vehicleType: editType,
        name: cleanName,
        currentMileage: cleanMileage,
        plate: editPlate.trim(),
        taxExpiryDate: editTaxDate,
        emergencySpec: editEmergencySpec.trim(),
      };
      setVehicles((prev) => prev.map((v) => (v.id === activeVehicle.id ? updated : v)));
    } else {
      const newVehicle: VehicleProfile = {
        id: `veh-${Date.now()}`,
        vehicleType: editType,
        name: cleanName,
        currentMileage: cleanMileage,
        plate: editPlate.trim(),
        taxExpiryDate: editTaxDate,
        emergencySpec: editEmergencySpec.trim(),
      };
      setVehicles((prev) => [...prev, newVehicle]);
      setActiveVehicleId(newVehicle.id);
    }

    setFormMode("closed");
  };

  const handleDeleteActiveVehicle = () => {
    if (!activeVehicle) return;
    if (!confirm(`ต้องการลบ "${activeVehicle.name}" ออกจากรถของฉันใช่หรือไม่?`)) return;
    const targetId = activeVehicle.id;
    setVehicles((prev) => prev.filter((v) => v.id !== targetId));
    setRecords((prev) => prev.filter((r) => r.vehicleId !== targetId));
  };

  const handleQuickBumpMileage = (deltaKm: number) => {
    if (!activeVehicle) return;
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === activeVehicle.id
          ? { ...v, currentMileage: Math.max(0, v.currentMileage + deltaKm) }
          : v
      )
    );
  };

  const handleSaveInlineMileage = () => {
    if (!activeVehicle) return;
    const parsed = Math.max(0, Number(inlineMileageValue) || 0);
    setVehicles((prev) =>
      prev.map((v) => (v.id === activeVehicle.id ? { ...v, currentMileage: parsed } : v))
    );
    setIsEditingMileageInline(false);
  };

  const openAddRecordForm = () => {
    if (!activeVehicle) {
      openAddVehicleForm("moto");
      return;
    }
    const cfg = VEHICLE_TYPE_CONFIGS[activeVehicle.vehicleType];
    setFormType(cfg.servicePresets[0]);
    setFormDate(new Date().toISOString().split("T")[0]);
    setFormMileage(activeVehicle.currentMileage);
    setFormCost("");
    setFormShop("");
    setFormNotes("");
    setIsAddingRecord(true);
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVehicle) return;

    const recordMileage = Math.max(0, Number(formMileage) || activeVehicle.currentMileage);
    const newRec: ServiceRecord = {
      id: `rec-${Date.now()}`,
      vehicleId: activeVehicle.id,
      date: formDate || new Date().toISOString().split("T")[0],
      serviceType: formType.trim() || "เช็กระยะทั่วไป",
      mileage: recordMileage,
      cost: Math.max(0, Number(formCost) || 0),
      shopName: formShop.trim() || "บันทึกด้วยตนเอง",
      notes: formNotes.trim(),
    };

    setRecords((prev) => [newRec, ...prev]);

    if (recordMileage > activeVehicle.currentMileage) {
      setVehicles((prev) =>
        prev.map((v) => (v.id === activeVehicle.id ? { ...v, currentMileage: recordMileage } : v))
      );
    }

    setIsAddingRecord(false);
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  // Filter records for the active vehicle
  const activeRecords = useMemo(() => {
    if (!activeVehicle) return [];
    return records.filter(
      (r) => r.vehicleId === activeVehicle.id || (vehicles[0]?.id === activeVehicle.id && !r.vehicleId)
    );
  }, [records, activeVehicle, vehicles]);

  const totalExpense = useMemo(
    () => activeRecords.reduce((sum, r) => sum + (Number(r.cost) || 0), 0),
    [activeRecords]
  );

  // Compute smart vehicle-type-specific reminders
  const reminderStats = useMemo(() => {
    if (!activeVehicle) return null;
    const cfg = VEHICLE_TYPE_CONFIGS[activeVehicle.vehicleType];
    const currentKm = activeVehicle.currentMileage;

    const calcRule = (rule: ReminderRule) => {
      const lastMatch = activeRecords.find((r) =>
        rule.matchKeywords.some((kw) => r.serviceType.toLowerCase().includes(kw.toLowerCase()))
      );
      const baseKm = lastMatch ? lastMatch.mileage : currentKm;
      const nextDueKm = baseKm + rule.intervalKm;
      const remainingKm = nextDueKm - currentKm;
      const usedKm = Math.max(0, currentKm - baseKm);
      const progressPct = Math.min(100, Math.max(6, Math.round((usedKm / rule.intervalKm) * 100)));
      return {
        ...rule,
        baseKm,
        nextDueKm,
        remainingKm,
        progressPct,
        hasHistory: Boolean(lastMatch),
      };
    };

    return {
      config: cfg,
      primary: calcRule(cfg.primaryReminder),
      secondary: calcRule(cfg.secondaryReminder),
    };
  }, [activeVehicle, activeRecords]);

  const taxDaysLeft = computeDaysUntil(activeVehicle?.taxExpiryDate);

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[92vh] fixed inset-x-0 bottom-0 z-50 p-5 shadow-2xl outline-none max-w-2xl w-full mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-blue-50 text-[#1a73e8] border border-blue-100 flex items-center justify-center font-bold">
                {activeVehicle ? renderVehicleIcon(activeVehicle.vehicleType, 19) : <Car size={19} />}
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900 leading-tight">
                  รถของฉัน & สมุดบันทึกซ่อม
                </h2>
                <p className="text-xs text-slate-500">
                  รองรับรถหลายคัน • คำนวณรอบเช็กระยะตามประเภทรถอัตโนมัติ
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 pr-0.5 no-scrollbar space-y-3.5 pt-3 pb-8">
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
                  <p className="text-xs font-bold text-gray-800">โหมดบันทึกบนอุปกรณ์ (ไม่ต้องล็อกอินก็ใช้ได้)</p>
                  <p className="text-[11px] text-gray-500 truncate">
                    เพิ่มรถและเช็กระยะได้ทันที หรือเข้าสู่ระบบเพื่อใช้สิทธิ์ตามบทบาท
                  </p>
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

            {/* Quick Actions: Pre-Trip Safety Checklist (Auto-synced!) & Fair Price Guide */}
            <div className="grid grid-cols-2 gap-2">
              <div
                onClick={() => {
                  if (activeVehicle && typeof window !== "undefined") {
                    localStorage.setItem("fixcar_active_vehicle_type", activeVehicle.vehicleType);
                  }
                  if (onOpenChecklist) onOpenChecklist();
                }}
                className="bg-gradient-to-br from-indigo-50 to-blue-50/60 border border-indigo-100/90 rounded-2xl p-3 flex flex-col justify-between gap-2 shadow-xs cursor-pointer hover:bg-indigo-100/50 active:scale-[0.98] transition group"
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
                    <ClipboardCheck size={16} />
                  </div>
                  <span className="text-[9px] font-bold text-indigo-700 bg-indigo-100 px-1.5 py-0.5 rounded-full truncate">
                    {activeVehicle
                      ? `ซิงค์: ${VEHICLE_TYPE_CONFIGS[activeVehicle.vehicleType].shortLabel}`
                      : "Checklist"}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900 group-hover:text-indigo-600 transition-colors">
                    ตรวจรถ 5 นาที
                  </h4>
                  <p className="text-[10px] text-gray-500 line-clamp-1">
                    {activeVehicle
                      ? `เปิดรายการตรวจ ${VEHICLE_TYPE_CONFIGS[activeVehicle.vehicleType].shortLabel} ทันที`
                      : "เก๋ง • มอเตอร์ไซค์ • รถ EV • กระบะ"}
                  </p>
                </div>
              </div>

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

            {/* My Garage Vehicle Switcher Tabs (Multi-vehicle support) */}
            {vehicles.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {vehicles.map((veh) => {
                  const isSelected = activeVehicle?.id === veh.id && formMode !== "add";
                  return (
                    <button
                      key={veh.id}
                      type="button"
                      onClick={() => {
                        setActiveVehicleId(veh.id);
                        setFormMode("closed");
                        setIsEditingMileageInline(false);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 border transition active:scale-95 ${
                        isSelected
                          ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <span className={isSelected ? "text-blue-300" : "text-[#1a73e8]"}>
                        {renderVehicleIcon(veh.vehicleType, 14)}
                      </span>
                      <span className="max-w-[130px] truncate">{veh.name}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => openAddVehicleForm("moto")}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 shrink-0 border transition active:scale-95 ${
                    formMode === "add"
                      ? "bg-[#1a73e8] text-white border-[#1a73e8]"
                      : "bg-blue-50 text-[#1a73e8] border-blue-200 hover:bg-blue-100"
                  }`}
                >
                  <Plus size={14} />
                  <span>เพิ่มรถคันอื่น</span>
                </button>
              </div>
            )}

            {/* Vehicle Profile Card / Tap-First Form / Empty State */}
            {formMode !== "closed" ? (
              /* TAP-FIRST 2-STEP ADD / EDIT VEHICLE FORM */
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-4 rounded-3xl shadow-lg space-y-3.5">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
                  <div>
                    <span className="text-xs font-black text-white block">
                      {formMode === "edit" ? "แก้ไขข้อมูลยานพาหนะ" : "เพิ่มยานพาหนะใหม่ (แตะเลือกได้เลย)"}
                    </span>
                    <span className="text-[10.5px] text-slate-300">
                      เลือกประเภทรถและรุ่นยอดฮิตได้ทันที ไม่ต้องกรอกข้อมูลที่ไม่จำเป็น
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormMode("closed")}
                    className="text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-1.5 transition shrink-0"
                    title="ปิดฟอร์ม"
                  >
                    <X size={15} />
                  </button>
                </div>

                <form onSubmit={handleSaveVehicle} className="space-y-3.5">
                  {/* Step 1: 4 Vehicle Type Buttons */}
                  <div className="space-y-1.5">
                    <label className="text-[10.5px] font-black text-blue-200 block">
                      1. เลือกประเภทรถ (คำนวณรอบเช็กระยะตามประเภทอัตโนมัติ)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {VEHICLE_TYPE_ORDER.map((tId) => {
                        const cfg = VEHICLE_TYPE_CONFIGS[tId];
                        const isChosen = editType === tId;
                        return (
                          <button
                            key={tId}
                            type="button"
                            onClick={() => handleSelectFormType(tId)}
                            className={`p-2.5 rounded-2xl border text-left transition flex flex-col gap-1 active:scale-95 ${
                              isChosen
                                ? "bg-[#1a73e8] border-blue-400 text-white shadow-md"
                                : "bg-white/5 border-white/15 text-slate-200 hover:bg-white/10"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              {renderVehicleIcon(tId, 16)}
                              <span className="text-[9px] font-bold opacity-85">
                                {cfg.primaryReminder.intervalKm.toLocaleString()} กม.
                              </span>
                            </div>
                            <span className="text-[11px] font-black leading-tight">{cfg.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Popular Model 1-Tap Chips + Single Editable Name Input */}
                  <div className="space-y-1.5">
                    <label className="text-[10.5px] font-black text-blue-200 block">
                      2. แตะเลือกรุ่นยอดฮิต (หรือพิมพ์ชื่อเรียกสั้นๆ ด้านล่าง)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {VEHICLE_TYPE_CONFIGS[editType].popularModels.map((presetName) => {
                        const active = editName === presetName;
                        return (
                          <button
                            key={presetName}
                            type="button"
                            onClick={() => setEditName(presetName)}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition active:scale-95 ${
                              active
                                ? "bg-white text-slate-900 border-white shadow-xs"
                                : "bg-white/10 text-slate-200 border-white/15 hover:bg-white/15"
                            }`}
                          >
                            {presetName}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="ชื่อรถ หรือ รุ่นรถของคุณ"
                      className="w-full text-xs bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white placeholder:text-slate-400 outline-none focus:border-blue-400 mt-1"
                    />
                  </div>

                  {/* Mileage with Quick Tap Buttons (+5,000 / +10,000 / +30,000 or 0) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[10.5px] font-black text-blue-200">
                        เลขไมล์ปัจจุบัน (กม.) — ไม่บังคับเป๊ะ
                      </label>
                      <span className="text-[10px] text-slate-400">จำไม่ได้ปล่อย 0 ได้เลย</span>
                    </div>
                    <input
                      type="number"
                      min={0}
                      value={editMileage || ""}
                      onChange={(e) => setEditMileage(Math.max(0, Number(e.target.value) || 0))}
                      placeholder="ปล่อยว่าง / 0 ได้เลย (ระบบเริ่มนับรอบเช็กระยะจากครั้งถัดไปให้)"
                      className="w-full text-xs bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white placeholder:text-slate-400 outline-none focus:border-blue-400"
                    />
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {[5000, 10000, 30000].map((step) => (
                        <button
                          key={step}
                          type="button"
                          onClick={() => setEditMileage((prev) => (Number(prev) || 0) + step)}
                          className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[10.5px] font-black text-amber-300 active:scale-95 transition"
                        >
                          +{step.toLocaleString()} กม.
                        </button>
                      ))}
                      {editMileage > 0 && (
                        <button
                          type="button"
                          onClick={() => setEditMileage(0)}
                          className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-[10.5px] font-bold text-slate-300 transition"
                        >
                          ล้างเป็น 0
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Collapsible Optional Section: Plate, Tax/PRB Date, Tire/Battery Spec */}
                  <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowOptionalFields((prev) => !prev)}
                      className="w-full px-3 py-2.5 flex items-center justify-between text-left text-[11px] font-bold text-slate-200 hover:bg-white/5 transition"
                    >
                      <span>
                        {showOptionalFields ? "▾" : "▸"} ข้อมูลเพิ่มเติม (ไม่บังคับ: ทะเบียน • วันต่อ พ.ร.บ./ภาษี • เบอร์ยาง/แบต)
                      </span>
                      {showOptionalFields ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    {showOptionalFields && (
                      <div className="px-3 pb-3 pt-1 space-y-2.5 border-t border-white/10">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-slate-300 block mb-1">
                              ป้ายทะเบียน (ไม่บังคับ)
                            </label>
                            <input
                              type="text"
                              value={editPlate}
                              onChange={(e) => setEditPlate(e.target.value)}
                              placeholder="เช่น 1กข 4521 อุบลราชธานี"
                              className="w-full text-xs bg-white/10 border border-white/20 rounded-xl px-2.5 py-1.5 text-white placeholder:text-slate-400 outline-none focus:border-blue-400"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-300 block mb-1">
                              วันหมดอายุ พ.ร.บ. / ภาษี (เตือนล่วงหน้า)
                            </label>
                            <input
                              type="date"
                              value={editTaxDate}
                              onChange={(e) => setEditTaxDate(e.target.value)}
                              className="w-full text-xs bg-white/10 border border-white/20 rounded-xl px-2.5 py-1.5 text-white outline-none focus:border-blue-400"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-300 block mb-1">
                            สเปกอะไหล่ฉุกเฉิน: เบอร์ยาง / แบตเตอรี่ (ไว้ดูตอนโทรหาช่าง)
                          </label>
                          <input
                            type="text"
                            value={editEmergencySpec}
                            onChange={(e) => setEditEmergencySpec(e.target.value)}
                            placeholder={VEHICLE_TYPE_CONFIGS[editType].specPlaceholders[0]}
                            className="w-full text-xs bg-white/10 border border-white/20 rounded-xl px-2.5 py-1.5 text-white placeholder:text-slate-400 outline-none focus:border-blue-400"
                          />
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {VEHICLE_TYPE_CONFIGS[editType].specPlaceholders.map((sp) => (
                              <button
                                key={sp}
                                type="button"
                                onClick={() => setEditEmergencySpec(sp)}
                                className="text-[10px] px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 transition"
                              >
                                + {sp}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-black rounded-xl shadow-md transition active:scale-95"
                    >
                      {formMode === "edit" ? "บันทึกการแก้ไข" : "บันทึกยานพาหนะคันนี้"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormMode("closed")}
                      className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold rounded-xl transition"
                    >
                      ยกเลิก
                    </button>
                  </div>
                </form>
              </div>
            ) : !activeVehicle ? (
              /* EMPTY STATE WITH 1-TAP VEHICLE TYPE PRESETS (NO DOUBLE '+ +') */
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-5 rounded-3xl shadow-lg text-center space-y-3.5 relative overflow-hidden">
                <div className="w-13 h-13 rounded-2xl bg-white/10 text-blue-300 flex items-center justify-center mx-auto shadow-inner">
                  <Car size={28} />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">เลือกรถของคุณเพื่อเริ่มคำนวณรอบเช็กระยะ</h3>
                  <p className="text-xs text-slate-300 mt-1 max-w-[330px] mx-auto leading-relaxed">
                    แตะเลือกประเภทรถด้านล่าง ใช้เวลาแค่ 2 คลิก ไม่ต้องกรอกทะเบียนหรือข้อมูลยาวๆ
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-left">
                  {VEHICLE_TYPE_ORDER.map((tId) => {
                    const cfg = VEHICLE_TYPE_CONFIGS[tId];
                    return (
                      <button
                        key={tId}
                        type="button"
                        onClick={() => openAddVehicleForm(tId)}
                        className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 transition active:scale-95 flex flex-col gap-1"
                      >
                        <span className="text-blue-300">{renderVehicleIcon(tId, 17)}</span>
                        <span className="text-[11px] font-black text-white leading-tight">{cfg.label}</span>
                        <span className="text-[9.5px] text-slate-300">
                          รอบ {cfg.primaryReminder.intervalKm.toLocaleString()} กม.
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => openAddVehicleForm("moto")}
                  className="w-full py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-black rounded-xl shadow-md transition active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <Plus size={16} />
                  <span>เพิ่มยานพาหนะของฉัน</span>
                </button>
              </div>
            ) : (
              /* ACTIVE VEHICLE DISPLAY CARD WITH QUICK MILEAGE BUMPERS */
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-4 rounded-3xl shadow-lg relative overflow-hidden space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-[10px] font-black text-blue-200">
                        {renderVehicleIcon(activeVehicle.vehicleType, 12)}
                        {VEHICLE_TYPE_CONFIGS[activeVehicle.vehicleType].label}
                      </span>
                      {activeVehicle.plate && (
                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-slate-200">
                          {activeVehicle.plate}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-black leading-snug mt-1 truncate">{activeVehicle.name}</h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditVehicleForm(activeVehicle)}
                      className="p-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-slate-200 transition"
                      title="แก้ไขข้อมูลรถ"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteActiveVehicle}
                      className="p-1.5 bg-white/10 hover:bg-rose-500/30 rounded-xl text-slate-300 hover:text-rose-300 transition"
                      title="ลบรถคันนี้"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Optional Emergency Specs & Tax Expiry Badges (shown cleanly if filled) */}
                {(activeVehicle.emergencySpec || taxDaysLeft !== null) && (
                  <div className="flex flex-wrap gap-1.5">
                    {taxDaysLeft !== null && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10.5px] font-bold border ${
                          taxDaysLeft < 0
                            ? "bg-rose-500/25 border-rose-400/50 text-rose-200"
                            : taxDaysLeft <= 30
                            ? "bg-amber-500/25 border-amber-400/50 text-amber-200"
                            : "bg-emerald-500/20 border-emerald-400/30 text-emerald-200"
                        }`}
                      >
                        {taxDaysLeft <= 30 ? <AlertTriangle size={12} /> : <FileCheck2 size={12} />}
                        {taxDaysLeft < 0
                          ? `พ.ร.บ./ภาษี เลยกำหนด ${Math.abs(taxDaysLeft)} วัน`
                          : `ต่อ พ.ร.บ./ภาษี อีก ${taxDaysLeft} วัน`}
                      </span>
                    )}
                    {activeVehicle.emergencySpec && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 border border-white/15 text-[10.5px] font-semibold text-slate-200">
                        <BatteryCharging size={12} className="text-amber-300 shrink-0" />
                        <span>{activeVehicle.emergencySpec}</span>
                      </span>
                    )}
                  </div>
                )}

                {/* Mileage + Quick Update Buttons + Total Expense */}
                <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-end justify-between gap-2">
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-400 font-semibold block">
                      เลขไมล์ปัจจุบัน (แตะปุ่มเพื่อบวกไมล์ด่วน)
                    </span>
                    {isEditingMileageInline ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={0}
                          value={inlineMileageValue}
                          onChange={(e) => setInlineMileageValue(e.target.value)}
                          className="w-28 text-xs bg-white/15 border border-blue-400 rounded-lg px-2 py-1 text-white outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={handleSaveInlineMileage}
                          className="px-2 py-1 rounded-lg bg-[#1a73e8] text-[10.5px] font-black text-white"
                        >
                          บันทึก
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingMileageInline(false)}
                          className="px-1.5 py-1 rounded-lg bg-white/10 text-[10px] text-slate-300"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            setInlineMileageValue(String(activeVehicle.currentMileage));
                            setIsEditingMileageInline(true);
                          }}
                          className="text-base font-black text-amber-400 hover:text-amber-300 flex items-center gap-1 transition"
                          title="แตะเพื่อพิมพ์แก้เลขไมล์"
                        >
                          <Gauge size={16} />
                          <span>{activeVehicle.currentMileage.toLocaleString()} กม.</span>
                        </button>
                        {[100, 500, 1000].map((delta) => (
                          <button
                            key={delta}
                            type="button"
                            onClick={() => handleQuickBumpMileage(delta)}
                            className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] font-black text-slate-200 active:scale-95 transition"
                          >
                            +{delta.toLocaleString()}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-medium block">รวมค่าดูแลคันนี้</span>
                    <div className="text-sm font-black text-white">฿{totalExpense.toLocaleString()}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Smart Vehicle-Specific Maintenance Reminders */}
            {activeVehicle && reminderStats && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-gray-900 flex items-center gap-1.5">
                    <Bell size={14} className="text-amber-500" />
                    แจ้งเตือนรอบเช็กระยะ ({reminderStats.config.label})
                  </span>
                  <span className="text-[10px] font-bold text-slate-500">
                    เกณฑ์มาตรฐานทุก {reminderStats.primary.intervalKm.toLocaleString()} กม.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[reminderStats.primary, reminderStats.secondary].map((item) => {
                    const isOverdue = item.remainingKm <= 0;
                    const isSoon = !isOverdue && item.remainingKm <= Math.round(item.intervalKm * 0.2);
                    return (
                      <div
                        key={item.label}
                        className={`p-3 rounded-2xl border ${
                          isOverdue
                            ? "bg-rose-50/80 border-rose-200"
                            : isSoon
                            ? "bg-amber-50/80 border-amber-200"
                            : "bg-slate-50/90 border-slate-200/90"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 truncate">
                            <Wrench
                              size={13}
                              className={
                                isOverdue
                                  ? "text-rose-600 shrink-0"
                                  : isSoon
                                  ? "text-amber-600 shrink-0"
                                  : "text-[#1a73e8] shrink-0"
                              }
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          <span className="text-[9.5px] font-bold text-slate-500 shrink-0">
                            ทุก {item.intervalKm.toLocaleString()} กม.
                          </span>
                        </div>

                        <div className="mt-1 flex items-baseline justify-between">
                          <span
                            className={`text-xs font-black ${
                              isOverdue
                                ? "text-rose-600"
                                : isSoon
                                ? "text-amber-700"
                                : "text-[#1a73e8]"
                            }`}
                          >
                            {isOverdue
                              ? `ถึงกำหนดเช็กระยะแล้ว! (เกิน ${Math.abs(item.remainingKm).toLocaleString()} กม.)`
                              : `เหลืออีก ${item.remainingKm.toLocaleString()} กม.`}
                          </span>
                          <span className="text-[10px] text-slate-500 font-semibold">
                            ครบที่ {item.nextDueKm.toLocaleString()} กม.
                          </span>
                        </div>

                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-2">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isOverdue
                                ? "bg-rose-500"
                                : isSoon
                                ? "bg-amber-500"
                                : "bg-[#1a73e8]"
                            }`}
                            style={{ width: `${isOverdue ? 100 : item.progressPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add Service Record Button (Fixed '+ +' bug!) or Tap-First Record Form */}
            {!isAddingRecord ? (
              <button
                type="button"
                onClick={openAddRecordForm}
                className="w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-[#1a73e8] border border-blue-200 text-xs font-black rounded-2xl transition flex items-center justify-center gap-1.5 active:scale-98"
              >
                <Plus size={16} />
                <span>บันทึกรายการซ่อม / เช็กระยะใหม่</span>
              </button>
            ) : (
              <form
                onSubmit={handleAddRecord}
                className="bg-slate-50 border border-slate-200 rounded-3xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                  <div>
                    <span className="text-xs font-black text-slate-900 block">
                      บันทึกการซ่อม / เช็กระยะ ({activeVehicle?.name})
                    </span>
                    <span className="text-[10.5px] text-slate-500">
                      แตะเลือกรายการด้านล่าง ช่องราคาและชื่ออู่ไม่บังคับกรอก
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingRecord(false)}
                    className="p-1 text-gray-400 hover:text-gray-600"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Quick Service Type Chips by Vehicle Type */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black text-slate-700 block">
                    รายการที่ทำ (แตะเลือกได้เลย)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {VEHICLE_TYPE_CONFIGS[activeVehicle?.vehicleType || "car"].servicePresets.map((srv) => {
                      const selected = formType === srv;
                      return (
                        <button
                          key={srv}
                          type="button"
                          onClick={() => setFormType(srv)}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition active:scale-95 ${
                            selected
                              ? "bg-[#1a73e8] text-white border-[#1a73e8] shadow-xs"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {srv}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    placeholder="หรือพิมพ์รายการซ่อมเอง..."
                    className="w-full text-xs bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 outline-none focus:border-blue-500 mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      เลขไมล์ตอนซ่อม (กม.)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formMileage}
                      onChange={(e) => setFormMileage(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      ค่าใช้จ่าย (บาท - ไม่บังคับ)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formCost}
                      onChange={(e) => setFormCost(e.target.value)}
                      placeholder="เช่น 180"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      อู่ที่ใช้บริการ (แตะเลือกหรือเว้นว่างได้)
                    </label>
                    <input
                      type="text"
                      value={formShop}
                      onChange={(e) => setFormShop(e.target.value)}
                      placeholder="ไม่ระบุก็ได้"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      วันที่เข้ารับบริการ
                    </label>
                    <input
                      type="date"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {suggestedShopNames.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {suggestedShopNames.map((sName) => (
                      <button
                        key={sName}
                        type="button"
                        onClick={() => setFormShop(sName)}
                        className={`text-[10px] px-2 py-1 rounded-lg border transition ${
                          formShop === sName
                            ? "bg-blue-50 border-blue-300 text-[#1a73e8] font-bold"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {sName}
                      </button>
                    ))}
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    หมายเหตุสั้นๆ (ไม่บังคับ)
                  </label>
                  <input
                    type="text"
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="เช่น น้ำมันเครื่องสังเคราะห์แท้, รับประกันแบต 1 ปี"
                    className="w-full text-xs bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-black rounded-xl shadow-sm transition active:scale-95"
                  >
                    บันทึกรายการซ่อม
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingRecord(false)}
                    className="px-3.5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition"
                  >
                    ยกเลิก
                  </button>
                </div>
              </form>
            )}

            {/* Service History Timeline (Per Active Vehicle) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-gray-900">
                  ประวัติการบำรุงรักษา {activeVehicle ? `(${activeRecords.length} รายการ)` : "(0 รายการ)"}
                </span>
                {activeVehicle && activeRecords.length > 0 && (
                  <span className="text-[10.5px] font-bold text-slate-500">
                    เฉพาะคัน: {activeVehicle.name}
                  </span>
                )}
              </div>

              {activeRecords.length === 0 ? (
                <div className="py-7 text-center text-gray-400 text-xs font-medium bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                  {activeVehicle
                    ? `ยังไม่มีประวัติการซ่อมของ ${activeVehicle.name}`
                    : "เพิ่มยานพาหนะด้านบนเพื่อเริ่มบันทึกประวัติการดูแลรถ"}
                </div>
              ) : (
                activeRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3.5 bg-white border border-gray-200/80 rounded-2xl shadow-xs space-y-1.5 relative group"
                  >
                    <div className="flex items-start justify-between gap-2">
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

                      <div className="flex items-center gap-2 shrink-0">
                        {rec.cost > 0 && (
                          <span className="text-xs font-black text-[#1a73e8]">
                            ฿{rec.cost.toLocaleString()}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(rec.id)}
                          className="text-gray-300 hover:text-rose-500 p-1"
                          title="ลบรายการ"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="pt-1 text-[11px] text-gray-600 flex items-center justify-between gap-2">
                      <span className="text-gray-500 font-medium truncate">{rec.shopName}</span>
                      {rec.notes && <span className="text-gray-400 italic text-[10px] truncate">{rec.notes}</span>}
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
