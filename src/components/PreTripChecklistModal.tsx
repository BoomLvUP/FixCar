"use client";
import { useState } from "react";
import { Drawer } from "vaul";
import {
  ClipboardCheck,
  CheckCircle2,
  Circle,
  X,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface ChecklistItem {
  id: string;
  category: string;
  title: string;
  howToCheck: string;
  warningNote: string;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: "chk-1",
    category: "🛞 ยางรถยนต์",
    title: "แรงดันลมยาง 4 ล้อ และยางอะไหล่",
    howToCheck: "ตรวจดูความดันลมยางตามค่ามาตรฐานข้างเสาประตูด้านคนขับ (ทั่วไปเก๋ง 30-34 psi, กระบะ 35-40 psi)",
    warningNote: "ลมยางอ่อนเกินไปทำให้กินน้ำมันและยางร้อนจัด เสี่ยงยางระเบิดขณะวิ่งด้วยความเร็ว",
  },
  {
    id: "chk-2",
    category: "🔧 เครื่องยนต์",
    title: "ระดับน้ำมันเครื่องยนต์ (ก้านวัด)",
    howToCheck: "ดึงก้านวัดน้ำมันเครื่องออกมาเช็ด แล้วเสียบลงไปใหม่ ระดับน้ำมันต้องอยู่ระหว่างขีด Min และ Max (จุด F)",
    warningNote: "หากต่ำกว่าขีด Min เครื่องยนต์อาจชาร์ปละลายและพังเสียหายหนัก",
  },
  {
    id: "chk-3",
    category: "💧 ระบบหล่อเย็น",
    title: "ระดับน้ำยาหม้อน้ำในถังพักน้ำสำรอง",
    howToCheck: "ดูระดับน้ำยาหล่อเย็นในกระปุกพักน้ำ ควรอยู่ระดับ Full หรือระหว่าง Max-Min (ห้ามเปิดฝาหม้อน้ำขณะเครื่องร้อนเด็ดขาด)",
    warningNote: "น้ำยาแห้งทำให้เครื่องยนต์ Overheat ดับกลางทาง ฝาสูบโก่ง ค่าซ่อมหลักหมื่น",
  },
  {
    id: "chk-4",
    category: "🌧️ ทัศนวิสัย",
    title: "น้ำฉีดกระจก และสภาพยางปัดน้ำฝน",
    howToCheck: "เติมน้ำสะอาดผสมน้ำยาเช็ดกระจก และทดลองปัดน้ำฝนดูว่ายางรีดน้ำสะอาด ไม่มีเสียงดังเอี๊ยดอ๊าด",
    warningNote: "หากเจอฝนตกหนักระหว่างทาง ยางปัดน้ำฝนเสื่อมสภาพจะมองไม่เห็นทางข้างหน้า อันตรายมาก",
  },
  {
    id: "chk-5",
    category: "💡 ระบบไฟส่องสว่าง",
    title: "ไฟหน้า ไฟสูง ไฟเลี้ยว ไฟเบรก และไฟถอย",
    howToCheck: "เปิดไฟรอบคัน เดินตรวจดูว่าติดครบทุกดวง หรือมองแสงสะท้อนกับกำแพง/รถคันหน้า",
    warningNote: "ไฟเบรกไม่ติด เสี่ยงโดนชนท้ายสูงมากเวลากลางคืนหรือเจอเหตุฉุกเฉิน",
  },
  {
    id: "chk-6",
    category: "🛑 เบรก & แบตเตอรี่",
    title: "ระดับน้ำมันเบรก และอาการสตาร์ทเครื่องยนต์",
    howToCheck: "ตรวจกระปุกน้ำมันเบรก และสังเกตเสียงสตาร์ทว่าลากยาวอืดหรือมีกลิ่นน้ำกรดแบตเตอรี่หรือไม่",
    warningNote: "หากน้ำมันเบรกลดต่ำผิดปกติ แสดงว่าผ้าเบรกสึกบางมากหรือมีรอยรั่วในระบบ",
  },
  {
    id: "chk-7",
    category: "🛡️ อุปกรณ์ฉุกเฉิน",
    title: "สายพ่วงแบต แม่แรง ป้ายสามเหลี่ยมสะท้อนแสง",
    howToCheck: "ตรวจเช็กว่ามีสายพ่วงแบตเตอรี่ แม่แรงยกรถ และประแจขันล้อติดอยู่ในรถพร้อมใช้งาน",
    warningNote: "เมื่อยางแตกหรือแบตหมดกลางทาง อุปกรณ์เหล่านี้จะช่วยให้แก้ไขสถานการณ์ได้ทันที",
  },
];

interface PreTripChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PreTripChecklistModal({ isOpen, onClose }: PreTripChecklistModalProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>("chk-1");

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleReset = () => {
    setCheckedIds([]);
  };

  const percent = Math.round((checkedIds.length / CHECKLIST_ITEMS.length) * 100);
  const isAllDone = checkedIds.length === CHECKLIST_ITEMS.length;

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[90vh] fixed inset-x-0 bottom-0 z-50 p-5 shadow-2xl outline-none max-w-md mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center font-bold">
                <ClipboardCheck size={20} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-bold text-gray-900 leading-tight">เช็กลิสต์ตรวจรถ 5 นาที</h2>
                  <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-extrabold rounded-md border border-indigo-200">
                    ก่อนเดินทางไกล
                  </span>
                </div>
                <p className="text-xs text-gray-500">ตรวจง่ายด้วยตัวเอง มั่นใจ ปลอดภัยทุกทริป</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Progress Card */}
          <div className="pt-3 pb-2 shrink-0">
            <div
              className={`p-3.5 rounded-2xl border transition-all ${
                isAllDone
                  ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                  : "bg-slate-50 border-slate-200/80 text-slate-800"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  {isAllDone ? (
                    <Sparkles size={16} className="text-emerald-600" />
                  ) : (
                    <ShieldCheck size={16} className="text-[#1a73e8]" />
                  )}
                  <span>
                    {isAllDone ? "พร้อมออกเดินทาง 100% สมบูรณ์แบบ!" : `ตรวจเสร็จแล้ว ${checkedIds.length}/${CHECKLIST_ITEMS.length} รายการ`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black">{percent}%</span>
                  {checkedIds.length > 0 && (
                    <button
                      onClick={handleReset}
                      className="text-[10px] text-gray-400 hover:text-rose-500 flex items-center gap-0.5"
                      title="เริ่มใหม่"
                    >
                      <RotateCcw size={11} />
                    </button>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-gray-200/80 rounded-full overflow-hidden mt-2.5">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${
                    isAllDone ? "bg-emerald-500" : "bg-gradient-to-r from-blue-500 to-indigo-600"
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Items List */}
          <div className="overflow-y-auto flex-1 space-y-2.5 pr-0.5 no-scrollbar pb-6">
            {CHECKLIST_ITEMS.map((item) => {
              const isChecked = checkedIds.includes(item.id);
              const isExpanded = expandedId === item.id;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border transition-all ${
                    isChecked
                      ? "bg-emerald-50/40 border-emerald-200"
                      : "bg-white border-gray-200/80 hover:border-gray-300"
                  }`}
                >
                  <div
                    onClick={() => toggleCheck(item.id)}
                    className="p-3 flex items-start justify-between gap-2.5 cursor-pointer select-none"
                  >
                    <div className="flex items-start gap-2.5 flex-1">
                      <button
                        type="button"
                        className="mt-0.5 shrink-0 text-[#1a73e8]"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCheck(item.id);
                        }}
                      >
                        {isChecked ? (
                          <CheckCircle2 size={20} className="text-emerald-600 fill-emerald-100" />
                        ) : (
                          <Circle size={20} className="text-gray-300" />
                        )}
                      </button>
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase">{item.category}</span>
                        <h4
                          className={`text-xs font-black leading-snug ${
                            isChecked ? "text-gray-500 line-through" : "text-gray-900"
                          }`}
                        >
                          {item.title}
                        </h4>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedId(isExpanded ? null : item.id);
                      }}
                      className="p-1 text-gray-400 hover:text-gray-600 shrink-0"
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>

                  {/* Expanded Instructions */}
                  {isExpanded && (
                    <div className="px-3.5 pb-3.5 pt-1 border-t border-gray-100/80 text-[11px] space-y-2">
                      <div className="text-gray-600 bg-gray-50 rounded-xl p-2.5 leading-relaxed">
                        <span className="font-bold text-gray-900 block mb-0.5">🔍 วิธีตรวจเช็ก:</span>
                        {item.howToCheck}
                      </div>
                      <div className="text-amber-800 bg-amber-50/80 rounded-xl p-2.5 leading-relaxed flex items-start gap-1.5">
                        <AlertTriangle size={13} className="shrink-0 text-amber-600 mt-0.5" />
                        <span>{item.warningNote}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
