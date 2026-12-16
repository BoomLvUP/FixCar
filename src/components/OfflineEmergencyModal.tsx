"use client";
import { useState, useEffect } from "react";
import { Drawer } from "vaul";
import { WifiOff, Phone, AlertTriangle, X, ShieldAlert, Sparkles, MapPin } from "lucide-react";

interface CachedShop {
  name: string;
  phone: string;
  category: string;
  address: string;
}

const EMERGENCY_CONTACTS = [
  { name: "สายด่วนตำรวจทางหลวง", phone: "1193", desc: "รถเสียบนทางหลวงทั่วประเทศ 24 ชม." },
  { name: "สายด่วนกู้ชีพ / เจ็บป่วยฉุกเฉิน", phone: "1669", desc: "ศูนย์นเรนทร ทั่วประเทศ 24 ชม." },
  { name: "เหตุด่วนเหตุร้าย (ตำรวจ)", phone: "191", desc: "แจ้งเหตุด่วน แจ้งอุบัติเหตุ" },
  { name: "รถยก-รถสไลด์ฉุกเฉิน 24 ชม.", phone: "087-877-4949", desc: "บริการยก/สไลด์รถวทันยาอุบล" },
  { name: "ปะยางด่วน / ซ่อมมอเตอร์ไซค์ 24 ชม.", phone: "099-168-8778", desc: "O.M.service วารินชำราบ 24 ชม." },
  { name: "พ่วงแบตเตอรี่ / แอร์ / ไดนาโม", phone: "094-350-6363", desc: "รุ่งกิจการช่าง ม.อุบลฯ" },
];

export default function OfflineEmergencyModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[85vh] fixed inset-x-0 bottom-0 z-50 p-5 shadow-2xl outline-none max-w-md mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
                <WifiOff size={18} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-bold text-gray-900 leading-tight">โหมดฉุกเฉินออฟไลน์</h2>
                  <span className="px-1.5 py-0.5 bg-rose-50 text-rose-700 text-[10px] font-extrabold rounded-md border border-rose-200">
                    Offline Ready
                  </span>
                </div>
                <p className="text-xs text-gray-500">โทรขอความช่วยเหลือได้ทันทีแม้ไม่มีสัญญาณเน็ต</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 space-y-2.5 pt-3 pb-6 no-scrollbar">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-start gap-2 text-xs text-amber-900 font-medium">
              <AlertTriangle size={15} className="text-amber-600 shrink-0 mt-0.5" />
              <span>
                อุปกรณ์ของคุณอยู่ในโหมดออฟไลน์ (ไม่มีสัญญาณเน็ต) คุณยังสามารถกดปุ่มโทรเพื่อติดต่อช่างและสายด่วนฉุกเฉินผ่านสัญญาณโทรศัพท์ปกติได้ทันที
              </span>
            </div>

            <div className="space-y-2 pt-1">
              {EMERGENCY_CONTACTS.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-gray-50 hover:bg-rose-50/50 border border-gray-200 rounded-2xl flex items-center justify-between transition"
                >
                  <div>
                    <h4 className="text-xs font-black text-gray-900 leading-snug">{item.name}</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">{item.desc}</p>
                  </div>
                  <a
                    href={`tel:${item.phone.replace(/[^0-9]/g, "")}`}
                    className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white rounded-xl text-xs font-black flex items-center gap-1 shadow-md shadow-rose-600/20 shrink-0 transition"
                  >
                    <Phone size={13} />
                    โทรออก
                  </a>
                </div>
              ))}
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
