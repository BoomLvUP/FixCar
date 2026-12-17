# FixCar (FixCarNearMe) 🚗🔧

เว็บแอปพลิเคชันค้นหาอู่ซ่อมรถ วิเคราะห์อาการรถเสียเบื้องต้นด้วย AI และช่วยเหลือฉุกเฉิน 24 ชั่วโมง (พื้นที่นำร่องรอบ ม.อุบลราชธานี – อ.วารินชำราบ จ.อุบลราชธานี)

> **1145 102 Software Engineering — Senior / Mini Project**  
> **ผู้พัฒนา:** นาย ธนากร ไชยรัตน์ (67114540244)

---

## ✨ ฟีเจอร์หลัก (Key Features)

### 1. ระบบแบ่งสิทธิ์ผู้ใช้งาน 3 บทบาท (3-Role RBAC)
- **ผู้ใช้ทั่วไป (`/` — User):** ค้นหาอู่ใกล้ตัวด้วย GPS, กรองหมวดหมู่งานซ่อม/ร้านเปิด 24 ชม., นำทางตามถนนจริงและเดินเท้าข้ามสะพานลอย, กดโทรฉุกเฉิน SOS, เปรียบเทียบราคาจริงรายอู่, บันทึกประวัติซ่อมรถ, เขียนรีวิว และแจ้งข้อมูลร้านไม่ตรง/ปิดกิจการ
- **เจ้าของอู่ (`/owner` — Shop Owner):** พอร์ทัลจัดการร้านของตนเอง ลงทะเบียนเพิ่มอู่ใหม่ด้วยลิงก์ Google Maps หรือ GPS, แก้ไขเวลาเปิด-ปิด/เบอร์โทร/อัปโหลดรูปหน้าร้าน, จัดการตารางราคาค่าซ่อมของร้านตนเอง, ตอบกลับรีวิวลูกค้า และส่งคำขอตรวจสอบใหม่
- **ผู้ดูแลระบบ (`/admin` — Admin Panel):** คิวตรวจสอบและอนุมัติ/ปฏิเสธอู่ใหม่ที่เจ้าของอู่ส่งเข้ามา, แก้ไข/ปิดถาวร/ลบอู่ที่ปิดกิจการ, ลบรีวิวที่ไม่เหมาะสม, จัดการรายงานแจ้งปัญหาจากผู้ใช้ และบันทึกประวัติการทำงาน (Audit Log)

### 2. แผนที่ & ระบบนำทางอัจฉริยะ
- แผนที่ Responsive เต็มจอด้วย **Leaflet + OpenStreetMap** พร้อมฐานข้อมูลอู่ซ่อมรถจริง 37 แห่งรอบ ม.อุบลฯ–วารินชำราบ
- **โหมดรถยนต์/มอเตอร์ไซค์:** คำนวณเส้นทางตามถนนจริงด้วย **OSRM Driving API**
- **โหมดเดินเท้า (Walking):** ใช้กราฟทางเดินเท้าจริง (`routed-foot`) พร้อมเส้นทางลัด **สะพานลอยหน้า ม.อุบลฯ** ข้ามถนนสถลมาร์ค 4 เลน

### 3. ช่าง AI วิเคราะห์อาการเสียพร้อมระบบสำรอง 3 ชั้น (3-Tier AI Failover)
- **Tier 1:** Server-side Symptom Response Cache ลดการเรียก API ซ้ำซ้อน
- **Tier 2:** Multi-Model Failover (`Gemini 2.5 Flash` ➔ `Gemini 2.5 Flash-Lite` ➔ `Gemini 2.0 Flash` ➔ Groq Backup) สลับอัตโนมัติเมื่อติด `429 Quota Exceeded`
- **Tier 3:** Local Automotive Expert Rule Engine ทำงานได้ต่อเนื่องแม้ออฟไลน์หรือโควตาเต็ม

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Vaul Drawer
- **Map & Routing:** React-Leaflet, OSRM Driving & Pedestrian Routing (`routed-foot`), Open-Meteo Weather API, Nominatim Reverse Geocoding
- **Backend & Database:** Next.js Route Handlers, Supabase (PostgreSQL + PostGIS + Auth + RLS)
- **AI Engine:** Google Gemini API + Multi-Model Failover & Local Expert Rule Engine

---

## 🚀 วิธีติดตั้งและรันโปรเจกต์ในเครื่อง (Local Setup)

1. **ติดตั้ง Dependencies:**
   ```bash
   npm install
   ```
2. **ตั้งค่าตัวแปรสภาพแวดล้อม** สร้างไฟล์ `.env.local` ที่รูทโปรเจกต์:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   GEMINI_API_KEY=your_google_gemini_api_key
   ```
   *(สามารถนำไฟล์ SQL [FULL_SETUP_SUPABASE.sql](./FULL_SETUP_SUPABASE.sql) และ [SUPABASE_RBAC_MIGRATION.sql](./SUPABASE_RBAC_MIGRATION.sql) ไปรันใน Supabase SQL Editor เพื่อสร้างตารางและ PostGIS ได้ทันที)*
3. **รันโหมดพัฒนา:**
   ```bash
   npm run dev
   ```
   เปิดใช้งานได้ที่ `http://localhost:3000`

---

## 🔐 บัญชีทดสอบครบทั้ง 3 บทบาท (Demo Accounts)

| บทบาท (Role) | หน้าใช้งานหลัก | อีเมล (Email) | รหัสผ่าน (Password) |
| :--- | :---: | :--- | :--- |
| **ผู้ใช้ทั่วไป (User)** | `/` | `user@fixcar.local` | `user1234` |
| **เจ้าของอู่ (Shop Owner)** | `/owner` | `owner@fixcar.local` | `owner1234` |
| **ผู้ดูแลระบบ (Admin)** | `/admin` | `admin@fixcar.local` | `admin1234` |
