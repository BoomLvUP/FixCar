"use client";
import { useState, useEffect } from "react";
import { Download, X, Share, PlusSquare, Smartphone } from "lucide-react";

export default function PWAInstallBanner() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (typeof window !== "undefined") {
      const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
      setIsIOS(isIOSDevice);

      if (isStandalone) {
        return; // already installed
      }

      // Check if user dismissed recently
      const dismissed = localStorage.getItem("fixcar_pwa_dismissed");
      if (dismissed && Date.now() - Number(dismissed) < 86400000 * 3) {
        return; // dismissed within 3 days
      }

      // Android / Desktop Chrome prompt
      const handleBeforeInstall = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e);
        setShowBanner(true);
      };

      window.addEventListener("beforeinstallprompt", handleBeforeInstall);

      // On iOS Safari, show prompt if not standalone
      if (isIOSDevice && !isStandalone) {
        const timer = setTimeout(() => {
          setShowBanner(true);
        }, 3000);
        return () => clearTimeout(timer);
      }

      return () => {
        window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      };
    }
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setShowBanner(false);
      }
      setDeferredPrompt(null);
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    setShowIOSGuide(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("fixcar_pwa_dismissed", Date.now().toString());
    }
  };

  if (!showBanner) return null;

  return (
    <>
      <div className="fixed top-18 inset-x-3 z-40 max-w-md mx-auto bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-2xl shadow-xl border border-slate-700/80 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-3">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <img
            src="/icons/fixcar-logo.svg"
            alt="FixCar"
            className="w-9 h-9 rounded-xl shrink-0 shadow-md border border-white/15"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-black truncate">ติดตั้ง FixCar บนหน้าจอโฮม</div>
            <p className="text-[10px] text-slate-300 truncate">เปิดแอปได้เร็ว ทำงานเต็มจอ และโทรฉุกเฉินได้ทันที</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleInstallClick}
            className="px-3 py-1.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-[11px] font-bold rounded-xl shadow-sm transition active:scale-95 flex items-center gap-1"
          >
            <Download size={13} />
            ติดตั้ง
          </button>
          <button
            onClick={handleDismiss}
            className="p-1 text-slate-400 hover:text-white rounded-lg"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* iOS Safari Guide Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full text-center space-y-3 shadow-2xl animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1a73e8] flex items-center justify-center mx-auto">
              <Share size={24} />
            </div>
            <h3 className="text-sm font-black text-gray-900">วิธีติดตั้งบน iPhone / iPad (Safari)</h3>
            <div className="text-xs text-gray-600 text-left space-y-2 bg-gray-50 p-3 rounded-2xl">
              <div className="flex items-start gap-2">
                <span className="font-bold text-[#1a73e8] bg-blue-100 rounded-full w-4 h-4 flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                  1
                </span>
                <span>แตะปุ่ม <strong>แชร์ (Share)</strong> ที่แถบเมนูด้านล่างของ Safari</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-[#1a73e8] bg-blue-100 rounded-full w-4 h-4 flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                  2
                </span>
                <span>เลื่อนลงมาแล้วเลือก <strong>"เพิ่มไปยังหน้าจอโฮม" (Add to Home Screen)</strong></span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-[#1a73e8] bg-blue-100 rounded-full w-4 h-4 flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                  3
                </span>
                <span>แตะ <strong>"เพิ่ม" (Add)</strong> มุมขวาบน เป็นอันเสร็จสิ้น!</span>
              </div>
            </div>
            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 bg-gray-900 text-white text-xs font-bold rounded-xl"
            >
              เข้าใจแล้ว
            </button>
          </div>
        </div>
      )}
    </>
  );
}
