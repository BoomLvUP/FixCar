"use client";
import { useState, useEffect, useRef } from "react";
import { Drawer } from "vaul";
import { Mic, MicOff, Sparkles, X, Volume2, Search, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";

interface VoiceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyVoiceSearch: (result: {
    queryText: string;
    category?: string;
    is24Hours?: boolean;
    isOpenNow?: boolean;
    isNearby?: boolean;
  }) => void;
}

export default function VoiceSearchModal({
  isOpen,
  onClose,
  onApplyVoiceSearch,
}: VoiceSearchModalProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimText, setInterimText] = useState("");
  const [parsedIntent, setParsedIntent] = useState<{
    category?: string;
    is24Hours?: boolean;
    isOpenNow?: boolean;
    isNearby?: boolean;
    summaryText: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSupported, setIsSupported] = useState(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  // วิเคราะห์คำพูดภาษาไทยหาความต้องการ (Intent Parsing)
  const parseThaiIntent = (text: string) => {
    const lower = text.toLowerCase();
    let category: string | undefined = undefined;
    let is24Hours = false;
    let isOpenNow = false;
    let isNearby = false;

    if (lower.includes("24") || lower.includes("ยี่สิบสี่") || lower.includes("ตลอดคืน") || lower.includes("ทั้งคืน")) {
      is24Hours = true;
    }
    if (lower.includes("เปิดอยู่") || lower.includes("ตอนนี้") || lower.includes("ยังเปิด")) {
      isOpenNow = true;
    }
    if (lower.includes("ใกล้") || lower.includes("ใกล้สุด") || lower.includes("ใกล้ฉัน") || lower.includes("แถวนี้")) {
      isNearby = true;
    }

    if (lower.includes("ยาง") || lower.includes("ปะยาง") || lower.includes("รั่ว") || lower.includes("ซึม") || lower.includes("ยางแตก")) {
      category = "ยาง";
    } else if (lower.includes("แบต") || lower.includes("สตาร์ทไม่ติด") || lower.includes("พ่วงแบต") || lower.includes("ไฟหมด")) {
      category = "แบตเตอรี่";
    } else if (lower.includes("มอไซค์") || lower.includes("มอเตอร์ไซค์") || lower.includes("จักรยานยนต์") || lower.includes("สองล้อ")) {
      category = "จักรยานยนต์";
    } else if (lower.includes("ev") || lower.includes("อีวี") || lower.includes("รถไฟฟ้า") || lower.includes("ชาร์จ")) {
      category = "EV";
    } else if (lower.includes("เครื่อง") || lower.includes("น้ำมันเครื่อง") || lower.includes("เบรก") || lower.includes("แอร์") || lower.includes("หม้อน้ำ") || lower.includes("อู่")) {
      category = "เครื่องยนต์";
    }

    const summaryParts: string[] = [];
    if (category) summaryParts.push(`หมวดหมู่: ${category}`);
    if (is24Hours) summaryParts.push("เปิด 24 ชั่วโมง");
    if (isOpenNow && !is24Hours) summaryParts.push("เปิดอยู่ตอนนี้");
    if (isNearby) summaryParts.push("ร้านที่ใกล้ที่สุด");

    return {
      category,
      is24Hours,
      isOpenNow,
      isNearby,
      summaryText: summaryParts.length > 0 ? summaryParts.join(" • ") : "ค้นหาคำว่า: " + text,
    };
  };

  const startListening = () => {
    setErrorMsg("");
    setTranscript("");
    setInterimText("");
    setParsedIntent(null);

    // ตรวจสอบ SpeechRecognition ในเบราว์เซอร์
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      setErrorMsg("เบราว์เซอร์นี้ไม่รองรับการสั่งการด้วยเสียง กรุณาลองใช้ Google Chrome หรือ Safari");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "th-TH";
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onstart = () => {
        setIsListening(true);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        let currentInterim = "";
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }

        if (currentInterim) {
          setInterimText(currentInterim);
        }

        if (finalTranscript) {
          setTranscript(finalTranscript);
          const intent = parseThaiIntent(finalTranscript);
          setParsedIntent(intent);
        }
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event.error === "not-allowed") {
          setErrorMsg("กรุณาอนุญาตการเข้าถึงไมโครโฟนในเบราว์เซอร์ของคุณ");
        } else if (event.error === "no-speech") {
          setErrorMsg("ไม่ได้ยินเสียง กรุณาลองกดพูดใหม่อีกครั้ง");
        } else {
          setErrorMsg(`เกิดข้อผิดพลาด (${event.error}) กรุณาลองใหม่`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error(err);
      setErrorMsg("ไม่สามารถเริ่มต้นระบบบันทึกเสียงได้");
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  useEffect(() => {
    if (isOpen) {
      // เปิดโมดอลแล้วเริ่มฟังเสียงทันที
      const timer = setTimeout(() => {
        startListening();
      }, 400);
      return () => clearTimeout(timer);
    } else {
      stopListening();
    }
  }, [isOpen]);

  const handleApply = (customText?: string) => {
    const textToUse = customText || transcript || interimText;
    if (!textToUse) return;

    const intent = parseThaiIntent(textToUse);
    onApplyVoiceSearch({
      queryText: textToUse,
      category: intent.category,
      is24Hours: intent.is24Hours,
      isOpenNow: intent.isOpenNow,
      isNearby: intent.isNearby,
    });
    onClose();
  };

  const quickPrompts = [
    "หาร้านปะยางใกล้สุด",
    "รถสตาร์ทไม่ติด แบตเตอรี่หมด",
    "อู่เปิด 24 ชม.",
    "ร้านซ่อมมอเตอร์ไซค์",
    "เปลี่ยนน้ำมันเครื่อง",
  ];

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[85vh] fixed inset-x-0 bottom-0 z-50 p-6 shadow-2xl outline-none max-w-md mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-[#1a73e8] flex items-center justify-center">
                <Mic size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900 leading-tight">ค้นหาด้วยเสียงภาษาไทย</h2>
                <p className="text-xs text-gray-500">พูดอาการเสีย หรือบริการที่ต้องการ</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          <div className="py-6 flex flex-col items-center justify-center space-y-4">
            {/* Animated Mic Button */}
            <div className="relative flex items-center justify-center">
              {isListening && (
                <>
                  <span className="absolute w-28 h-28 rounded-full bg-blue-500/20 animate-ping" />
                  <span className="absolute w-24 h-24 rounded-full bg-blue-500/30 animate-pulse" />
                </>
              )}
              <button
                onClick={isListening ? stopListening : startListening}
                className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-300 relative z-10 ${
                  isListening
                    ? "bg-gradient-to-tr from-rose-500 to-red-600 ring-4 ring-red-200 scale-105"
                    : "bg-gradient-to-tr from-[#1a73e8] to-blue-600 hover:scale-105 active:scale-95"
                }`}
              >
                {isListening ? (
                  <Mic size={36} className="animate-bounce" />
                ) : (
                  <Mic size={36} />
                )}
              </button>
            </div>

            {/* Status & Transcript */}
            <div className="text-center w-full min-h-[70px] flex flex-col items-center justify-center px-4">
              {isListening ? (
                <div>
                  <p className="text-xs font-semibold text-[#1a73e8] animate-pulse">กำลังรับฟังเสียงของคุณ...</p>
                  <p className="text-base font-bold text-gray-900 mt-1">
                    {interimText || transcript ? `"${interimText || transcript}"` : "ลองพูดว่า เช่น 'หาร้านปะยางใกล้สุด'"}
                  </p>
                </div>
              ) : transcript ? (
                <div>
                  <p className="text-xs font-semibold text-emerald-600 flex items-center justify-center gap-1">
                    <CheckCircle2 size={13} /> ได้ยินว่า:
                  </p>
                  <p className="text-lg font-bold text-gray-900 mt-0.5">"{transcript}"</p>
                </div>
              ) : errorMsg ? (
                <div className="flex items-center gap-1.5 text-rose-600 text-xs font-semibold bg-rose-50 px-3 py-2 rounded-xl">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              ) : (
                <p className="text-sm font-medium text-gray-500">แตะปุ่มไมค์เพื่อเริ่มพูดใหม่อีกครั้ง</p>
              )}
            </div>

            {/* Parsed Intent Card */}
            {parsedIntent && (
              <div className="w-full bg-blue-50/80 border border-blue-200/80 rounded-2xl p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles size={18} className="text-[#1a73e8] shrink-0" />
                  <div>
                    <span className="text-[11px] font-bold text-blue-900">ตรวจพบความต้องการ:</span>
                    <p className="text-xs font-black text-[#1a73e8]">{parsedIntent.summaryText}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleApply()}
                  className="px-3.5 py-1.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1 transition active:scale-95 shrink-0"
                >
                  ค้นหาเลย
                  <ArrowRight size={13} />
                </button>
              </div>
            )}

            {/* Quick Suggestions */}
            <div className="w-full pt-2">
              <span className="text-[11px] font-bold text-gray-400 block mb-2 text-center">
                หรือแตะเพื่อค้นหาคำสั่งด่วน:
              </span>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {quickPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApply(p)}
                    className="text-xs bg-gray-100 hover:bg-blue-50 hover:text-[#1a73e8] text-gray-700 font-semibold px-3 py-1.5 rounded-full transition active:scale-95 border border-transparent hover:border-blue-200"
                  >
                    💬 {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
