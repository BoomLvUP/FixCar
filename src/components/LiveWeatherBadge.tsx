"use client";
import { useState, useEffect } from "react";
import { Cloud, CloudRain, Sun, Wind, AlertTriangle, ChevronRight, X, Droplets } from "lucide-react";

interface LiveWeatherBadgeProps {
  userLocation: [number, number];
  onFilterRainShops?: () => void;
}

interface WeatherInfo {
  temp: number;
  weatherCode: number;
  precipitation: number;
  windSpeed: number;
  statusText: string;
  icon: string;
  roadCondition: "normal" | "wet" | "heat" | "storm";
  roadWarning: string;
}

export default function LiveWeatherBadge({ userLocation, onFilterRainShops }: LiveWeatherBadgeProps) {
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [dismissWarning, setDismissWarning] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function fetchWeather() {
      try {
        const lat = userLocation[0];
        const lon = userLocation[1];
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,weather_code,wind_speed_10m`
        );
        const data = await res.json();
        if (!isMounted || !data?.current) return;

        const current = data.current;
        const code = current.weather_code || 0;
        const temp = Math.round(current.temperature_2m || 30);
        const precip = current.precipitation || 0;
        const wind = Math.round(current.wind_speed_10m || 0);

        let statusText = "แดดจัด ท้องฟ้าแจ่มใส";
        let icon = "☀️";
        let roadCondition: "normal" | "wet" | "heat" | "storm" = "normal";
        let roadWarning = "สภาพถนนปกติ ขับขี่ปลอดภัย";

        if (code >= 95) {
          statusText = "พายุฝนฟ้าคะนอง";
          icon = "⛈️";
          roadCondition = "storm";
          roadWarning = "⚠️ พายุฝนฟ้าคะนอง ทัศนวิสัยต่ำมาก เปิดไฟหน้า ชะลอความเร็ว";
        } else if (code >= 51 || precip > 0.2) {
          statusText = "มีฝนตก ถนนเปียก";
          icon = "🌧️";
          roadCondition = "wet";
          roadWarning = "⚠️ ถนนเปียกลื่น เพิ่มระยะเบรก 2 เท่า ระวังแอ่งน้ำขังเหินน้ำ";
        } else if (code >= 1 && code <= 3) {
          statusText = "ท้องฟ้ามีเมฆบางส่วน";
          icon = "⛅";
          roadCondition = "normal";
        } else if (temp >= 36) {
          statusText = "อากาศร้อนจัด";
          icon = "🌡️";
          roadCondition = "heat";
          roadWarning = "⚠️ แดดร้อนจัด เครื่องยนต์ทำงานหนัก ระวังหม้อน้ำแห้งและความดันลมยางสูง";
        }

        setWeather({
          temp,
          weatherCode: code,
          precipitation: precip,
          windSpeed: wind,
          statusText,
          icon,
          roadCondition,
          roadWarning,
        });
      } catch (e) {
        console.warn("Live weather fetch notice:", e);
      }
    }

    fetchWeather();
    const interval = setInterval(fetchWeather, 300000); // 5 min refresh
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [userLocation]);

  if (!weather) return null;

  const isHazard = weather.roadCondition !== "normal";

  return (
    <>
      {/* 1. Compact Weather Chip for Horizontal Scroll Bar */}
      <button
        type="button"
        onClick={() => setIsExpanded(true)}
        className={`px-3 py-1.5 rounded-full text-xs font-black shrink-0 transition-all flex items-center gap-1.5 shadow-sm active:scale-95 pointer-events-auto ${
          isHazard
            ? "bg-amber-50 text-amber-900 border border-amber-300 shadow-amber-500/10"
            : "bg-white/95 backdrop-blur-md text-gray-800 hover:bg-slate-50 border border-gray-200/80"
        }`}
        title="แตะเพื่อดูคำเตือนสภาพอากาศและสภาพถนนสด"
      >
        <span className="text-sm">{weather.icon}</span>
        <span>{weather.temp}°C</span>
        <span className="text-gray-300 font-normal">|</span>
        <span className="text-[11px] font-semibold text-gray-600 truncate max-w-[100px]">
          {weather.statusText}
        </span>
        {isHazard && (
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
        )}
      </button>

      {/* 2. Floating Weather & Road Safety Alert Modal */}
      {isExpanded && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 pointer-events-auto">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in"
            onClick={() => setIsExpanded(false)}
          />

          {/* Dialog Card */}
          <div className="relative w-full max-w-sm bg-white/95 backdrop-blur-2xl rounded-3xl p-4 shadow-2xl border border-gray-100 text-xs space-y-3 z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{weather.icon}</span>
                <div>
                  <h4 className="font-black text-sm text-gray-900 leading-tight">
                    สภาพอากาศสด ({weather.temp}°C)
                  </h4>
                  <p className="text-[10px] text-gray-500 font-semibold">
                    {weather.statusText} • ลม {weather.windSpeed} km/h
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsExpanded(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition"
              >
                <X size={15} />
              </button>
            </div>

            <div className={`p-3 rounded-2xl border space-y-1.5 ${
              isHazard
                ? "bg-amber-50/80 border-amber-200 text-amber-950"
                : "bg-emerald-50/80 border-emerald-200 text-emerald-950"
            }`}>
              <div className="flex items-center gap-1.5 font-black">
                <AlertTriangle
                  size={15}
                  className={isHazard ? "text-amber-600" : "text-emerald-600"}
                />
                <span>คำแนะนำสภาพถนน:</span>
              </div>
              <p className="text-[11px] font-medium leading-relaxed">{weather.roadWarning}</p>
            </div>

            {weather.roadCondition === "wet" && onFilterRainShops && (
              <button
                onClick={() => {
                  onFilterRainShops();
                  setIsExpanded(false);
                }}
                className="w-full py-2 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-black rounded-xl shadow-md transition active:scale-95 flex items-center justify-center gap-1.5"
              >
                <span>🛞 ดูร้านปะยาง & อู่ใกล้สุดสำหรับเหตุฝนตก</span>
              </button>
            )}

            <button
              onClick={() => setIsExpanded(false)}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
            >
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      )}
    </>
  );
}
