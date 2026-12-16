import type { Metadata, Viewport } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";

const promptFont = Prompt({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin", "thai"],
  variable: "--font-prompt",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#1a73e8",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "FixCar - ช่วยเหลือรถเสียฉุกเฉิน & อู่ใกล้คุณ 24 ชม.",
  description: "ค้นหาอู่ซ่อมรถ ช่างซ่อมมอเตอร์ไซค์ ปะยาง เปลี่ยนแบตเตอรี่ และรถสไลด์ฉุกเฉินรอบตัวคุณ 24 ชม.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "FixCar",
  },
};

import { AuthProvider } from "@/lib/authContext";
import AuthModal from "@/components/AuthModal";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${promptFont.variable} h-full antialiased`}>
      <body className="min-h-full font-sans bg-slate-950 text-slate-800 selection:bg-indigo-500 selection:text-white">
        <AuthProvider>
          {children}
          <AuthModal />
        </AuthProvider>
      </body>
    </html>
  );
}
