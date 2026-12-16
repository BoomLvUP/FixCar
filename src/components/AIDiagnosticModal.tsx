"use client";
import { useState } from "react";
import { Drawer } from "vaul";
import { Sparkles, AlertCircle, ChevronRight, X, ArrowRight, ShieldCheck, Layers } from "lucide-react";
import { COMMON_SYMPTOMS, diagnoseSymptom, DiagnosticResult } from "@/data/aiKnowledge";

export default function AIDiagnosticModal({
  isOpen,
  onClose,
  onApplyFilter,
}: {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilter: (categoryQuery: string) => void;
}) {
  const [inputQuery, setInputQuery] = useState("");
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [modelSource, setModelSource] = useState<string>("Tier 2: Gemini 2.5 Flash");
  const [failoverTrace, setFailoverTrace] = useState<string[]>([]);
  const [simulateQuotaFull, setSimulateQuotaFull] = useState(false);

  const handleDiagnose = async (text: string) => {
    if (!text.trim()) return;
    setIsAnalyzing(true);
    setInputQuery(text);
    setFailoverTrace([]);

    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text.trim(), simulateQuotaFull }),
      });
      const data = await res.json();
      if (data && data.symptomTitle) {
        setResult(data);
        if (data.model) setModelSource(data.model);
        if (Array.isArray(data.failoverTrace)) setFailoverTrace(data.failoverTrace);
        setIsAnalyzing(false);
        return;
      }
    } catch (err) {
      console.warn("API diagnose notice:", err);
    }

    // Fallback เมื่อออฟไลน์
    const fallback = diagnoseSymptom(text);
    setResult(fallback);
    setModelSource("Tier 3: Local Expert Engine (Offline)");
    setFailoverTrace(["ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ -> สลับไปใช้ฐานความรู้ช่างในเครื่องอัตโนมัติ"]);
    setIsAnalyzing(false);
  };

  const handleSelectSpecialistShops = () => {
    if (result) {
      onApplyFilter(result.category);
      onClose();
    }
  };

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-[3px]" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[90vh] fixed inset-x-0 bottom-0 z-50 p-6 shadow-2xl outline-none max-w-xl w-full mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
                <Sparkles size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-gray-900 leading-tight">ช่าง AI อัจฉริยะ (FixNearMe AI)</h2>
                  <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-md border border-indigo-200">
                    Google Gemini
                  </span>
                </div>
                <p className="text-xs text-gray-500">วิเคราะห์อาการเสีย ประเมินราคา และแนะนำอู่ที่ใกล้ที่สุด</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full">
              <X size={20} />
            </button>
          </div>

          <div className="overflow-y-auto pt-4 space-y-4 flex-1 no-scrollbar">
            {/* Input Box */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-700">อธิบายอาการเสียของรถคุณ:</label>
              <div className="relative">
                <textarea
                  rows={2}
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  placeholder="เช่น รถสตาร์ทไม่ติด มีเสียงแชะๆ, ยางรั่ว, ความร้อนขึ้นสูง..."
                  className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                />
                <button
                  onClick={() => handleDiagnose(inputQuery)}
                  disabled={!inputQuery.trim() || isAnalyzing}
                  className="mt-2 w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition active:scale-[0.98]"
                >
                  {isAnalyzing ? (
                    <span>AI กำลังวิเคราะห์อาการ...</span>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>กดให้ AI วิเคราะห์</span>
                    </>
                  )}
                </button>

                {/* 3-Tier Failover Architecture Indicator + Demo Toggle */}
                <div className="mt-2.5 p-2.5 bg-indigo-50/70 border border-indigo-100 rounded-xl flex flex-wrap items-center justify-between gap-2 text-[10px]">
                  <span className="text-indigo-900 font-bold flex items-center gap-1">
                    <Layers size={12} className="text-indigo-600" />
                    ระบบสำรอง 3 ชั้น: Cache ➔ Gemini/Lite Failover ➔ Local Engine
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-slate-600 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={simulateQuotaFull}
                      onChange={(e) => setSimulateQuotaFull(e.target.checked)}
                      className="rounded accent-indigo-600"
                    />
                    <span>จำลองโควตาเต็ม (429)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Quick Symptom Chips */}
            {!result && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-gray-500">หรือเลือกอาการที่พบบ่อยด้านล่าง:</p>
                <div className="flex flex-col gap-1.5">
                  {COMMON_SYMPTOMS.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => handleDiagnose(item.query)}
                      className="text-left px-3.5 py-2.5 bg-slate-50 hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-300 rounded-xl text-xs text-gray-700 font-medium transition flex items-center justify-between group"
                    >
                      <span>{item.label}</span>
                      <ChevronRight size={14} className="text-gray-400 group-hover:text-indigo-600 transition-transform group-hover:translate-x-1" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Diagnosis Result Card */}
            {result && (
              <div className="space-y-4 pt-1 animate-in fade-in duration-300">
                <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-xl space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1 bg-indigo-950/80 border border-indigo-700/50 px-2 py-0.5 rounded-md w-fit">
                        <Sparkles size={10} className="text-amber-300" /> {modelSource}
                      </span>
                      <h3 className="text-base font-bold text-white mt-1">{result.symptomTitle}</h3>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${result.urgencyColor}`}>
                      {result.urgency}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-3">
                    <p className="font-semibold text-white">สาเหตุที่เป็นไปได้สูง:</p>
                    <ul className="list-disc pl-4 space-y-1">
                      {result.possibleCauses.map((cause, idx) => (
                        <li key={idx}>{cause}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-800/80 rounded-xl text-xs">
                    <span className="text-gray-400">ประเมินราคาซ่อม:</span>
                    <span className="font-bold text-emerald-400">{result.estimatedCost}</span>
                  </div>

                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-200 flex items-start gap-2">
                    <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-400" />
                    <span>{result.advice}</span>
                  </div>

                  {failoverTrace.length > 0 && (
                    <div className="p-2.5 bg-slate-800/90 border border-slate-700 rounded-xl text-[10px] text-slate-300 space-y-1">
                      <p className="font-bold text-indigo-300 flex items-center gap-1">
                        <ShieldCheck size={12} /> บันทึกการทำงานของระบบสำรอง (Failover Trace):
                      </p>
                      {failoverTrace.map((step, idx) => (
                        <p key={idx} className="leading-snug">• {step}</p>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Button */}
                <button
                  onClick={handleSelectSpecialistShops}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-2xl shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  <span>ค้นหาอู่ & ร้านที่เชี่ยวชาญ ({result.category})</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
