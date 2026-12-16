-- 1. เปิดใช้งานส่วนขยาย PostGIS สำหรับคำนวณพิกัดระยะทาง
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2. สร้างตารางเก็บข้อมูลร้านซ่อม (shops)
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) DEFAULT 'ทั่วไป', -- เครื่องยนต์, แบตเตอรี่, ยาง, EV
    phone VARCHAR(50),
    address TEXT,
    rating_avg NUMERIC(2, 1) DEFAULT 4.8,
    open_status VARCHAR(50) DEFAULT 'เปิดอยู่',
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    location GEOGRAPHY(POINT, 4326) GENERATED ALWAYS AS (
        ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography
    ) STORED,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. สร้าง Index รองรับการค้นหาพิกัดตามระยะทางได้อย่างรวดเร็ว
CREATE INDEX IF NOT EXISTS shops_location_idx ON public.shops USING GIST (location);

-- 4. สร้าง RPC Function: get_nearby_shops สำหรับดึงร้านซ่อมรอบตำแหน่งของผู้ใช้
CREATE OR REPLACE FUNCTION public.get_nearby_shops(
    user_lat DOUBLE PRECISION,
    user_lng DOUBLE PRECISION,
    radius_meters DOUBLE PRECISION DEFAULT 15000
)
RETURNS TABLE (
    id UUID,
    name VARCHAR,
    category VARCHAR,
    phone VARCHAR,
    address TEXT,
    rating_avg NUMERIC,
    open_status VARCHAR,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    dist_meters DOUBLE PRECISION
)
LANGUAGE sql
STABLE
AS $$
    SELECT 
        s.id,
        s.name,
        s.category,
        s.phone,
        s.address,
        s.rating_avg,
        s.open_status,
        s.latitude,
        s.longitude,
        ST_Distance(s.location, ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography) AS dist_meters
    FROM public.shops s
    WHERE ST_DWithin(
        s.location,
        ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography,
        radius_meters
    )
    ORDER BY dist_meters ASC;
$$;

-- 5. อนุญาตให้ทุกคนอ่านข้อมูลได้ (Row Level Security - Public Read)
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read-only access on shops"
    ON public.shops
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- 6. ข้อมูลตัวอย่างเริ่มต้น (Seed Data)
INSERT INTO public.shops (name, category, phone, address, rating_avg, open_status, latitude, longitude)
VALUES 
    ('อู่สมชาย การช่าง (เครื่องยนต์ & ช่วงล่าง)', 'เครื่องยนต์', '0812345678', 'ริมถนนใหญ่ ตรงข้ามปั๊มน้ำมัน', 4.9, 'เปิด 24 ชม.', 15.1220, 104.9055),
    ('วิริยะ ไดนาโม & แบตเตอรี่รถยนต์ ด่วน', 'แบตเตอรี่', '0898765432', 'ปากซอย 5 บริการเปลี่ยนแบตนอกสถานที่', 4.8, 'เปิดอยู่ (ปิด 22:00)', 15.1157, 104.9075),
    ('EV Fast Tech ศูนย์ซ่อมบำรุงรถยนต์ไฟฟ้า', 'EV', '029998877', 'ติดถนนเลี่ยงเมือง มีจุดชาร์จ DC', 4.95, 'เปิดอยู่ (ปิด 20:00)', 15.1243, 104.8982),
    ('โชคดีการยาง ปะยางด่วน สตรีมยาง', 'ยาง', '0865554321', 'ใกล้สี่แยกไฟแดง ซ่อมล้อ ปะยาง 24 ชม.', 4.7, 'เปิด 24 ชม.', 15.1140, 104.8978),
    ('สมบูรณ์ ออโต้เซอร์วิส & แอร์รถยนต์', 'แอร์/ไฟ', '0841112233', 'ซอยเทศบาล เช็คโค้ด ECU ซ่อมไดชาร์จ', 4.85, 'เปิดอยู่ (ปิด 19:00)', 15.1200, 104.8959)
ON CONFLICT DO NOTHING;
