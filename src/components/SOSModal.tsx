"use client";
import { Drawer } from "vaul";
import { AlertTriangle, Phone, X, Truck, BatteryCharging, Disc, Fuel } from "lucide-react";

export default function SOSModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
  userLocation?: [number, number];
}) {
  const emergencyServices = [
    {
      title: "พ่วงแบตเตอรี่ / ระบบไฟฉุกเฉิน",
      desc: "รุ่งกิจการช่าง ม.อุบลฯ (แบตเตอรี่ แอร์ ไดนาโม)",
      icon: <BatteryCharging size={22} className="text-amber-500" />,
      phone: "0943506363",
      displayPhone: "094-350-6363",
    },
    {
      title: "ปะยาง / ซ่อมมอเตอร์ไซค์ด่วน 24 ชม.",
      desc: "O.M.service วารินชำราบ (บริการ 24 ชั่วโมง)",
      icon: <Disc size={22} className="text-rose-500" />,
      phone: "0991688778",
      displayPhone: "099-168-8778",
    },
    {
      title: "เรียกรถสไลด์ / รถยก 24 ชม.",
      desc: "วทันยาอุบล รถยก-รถสไลด์ฉุกเฉิน 24 ชั่วโมง",
      icon: <Truck size={22} className="text-indigo-500" />,
      phone: "0878774949",
      displayPhone: "087-877-4949",
    },
    {
      title: "ช่วยเหลือรถเสีย / เช็คเครื่องยนต์",
      desc: "บีบี เซอร์วิส ถ.สถลมาร์ค (โซนหน้า ม.อุบลฯ)",
      icon: <Fuel size={22} className="text-blue-500" />,
      phone: "0845566639",
      displayPhone: "084-556-6639",
    },
  ];

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-40 backdrop-blur-[3px]" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[92vh] fixed inset-x-0 bottom-0 z-50 p-6 shadow-2xl outline-none max-w-xl w-full mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-red-600 flex items-center justify-center text-white shadow-lg shadow-red-600/30 animate-pulse">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-tight">ขอความช่วยเหลือด่วน (SOS)</h2>
                <p className="text-xs text-gray-500">สายด่วนฉุกเฉิน และเบอร์ช่างบริการด่วนในพื้นที่</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full">
              <X size={20} />
            </button>
          </div>

          <div className="overflow-y-auto pt-4 space-y-4 flex-1 no-scrollbar">
            {/* Hotlines Grid */}
            <div className="grid grid-cols-3 gap-2.5">
              <a
                href="tel:191"
                className="p-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl flex items-center gap-2.5 shadow transition active:scale-95"
              >
                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-red-400 font-black text-xs shrink-0">
                  191
                </div>
                <div className="text-left min-w-0">
                  <p className="text-xs font-bold truncate">เหตุด่วนเหตุร้าย</p>
                  <p className="text-[10px] text-gray-400 truncate">ตำรวจ 24 ชม.</p>
                </div>
              </a>
              <a
                href="tel:1669"
                className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl flex items-center gap-2.5 shadow transition active:scale-95"
              >
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white font-black text-xs shrink-0">
                  1669
                </div>
                <div className="text-left min-w-0">
                  <p className="text-xs font-bold truncate">กู้ภัย / เจ็บป่วย</p>
                  <p className="text-[10px] text-red-100 truncate">แพทย์ฉุกเฉิน</p>
                </div>
              </a>
              <a
                href="tel:1193"
                className="p-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl flex items-center gap-2.5 shadow transition active:scale-95"
              >
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white font-black text-xs shrink-0">
                  1193
                </div>
                <div className="text-left min-w-0">
                  <p className="text-xs font-bold truncate">ตำรวจทางหลวง</p>
                  <p className="text-[10px] text-amber-50 truncate">รถเสียบนถนน</p>
                </div>
              </a>
            </div>

            {/* Emergency Service Dispatchers */}
            <div className="space-y-2 pt-1">
              <p className="text-xs font-bold text-gray-700">โทรติดต่อช่างบริการฉุกเฉินในพื้นที่ทันที:</p>
              <div className="space-y-2">
                {emergencyServices.map((item) => (
                  <div
                    key={item.title}
                    className="p-3.5 bg-slate-50 border border-gray-200/80 rounded-2xl flex items-center justify-between gap-3 shadow-sm hover:border-gray-300 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-gray-100 flex items-center justify-center shrink-0">
                        {item.icon}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-gray-900 truncate">{item.title}</h4>
                        <p className="text-[11px] text-gray-500 truncate">{item.desc}</p>
                      </div>
                    </div>
                    <a
                      href={`tel:${item.phone}`}
                      title={`โทร ${item.displayPhone}`}
                      className="px-3.5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-md shadow-red-600/25 transition active:scale-95 flex items-center gap-1.5 text-xs font-bold shrink-0"
                    >
                      <Phone size={15} />
                      <span>โทรออก</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
