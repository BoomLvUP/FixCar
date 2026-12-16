-- =========================================================================
-- FixCarNearMe: 3-Role RBAC Migration (User / Shop Owner / Admin)
-- รันใน Supabase SQL Editor เพื่อรองรับการแบ่งสิทธิ์ 3 บทบาท ตารางราคารายร้าน และรีวิว
-- =========================================================================

-- 1. ตาราง profiles แยกบทบาทผู้ใช้งาน (user / shop_owner / admin)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE,
    full_name TEXT,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'shop_owner', 'admin')),
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id OR EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    ));

-- 2. ขยายตาราง shops ให้รองรับเจ้าของอู่ + สถานะอนุมัติจาก Admin + รูปหน้าร้านและเวลาทำการ
ALTER TABLE public.shops
    ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS approval_status TEXT NOT NULL DEFAULT 'approved' CHECK (approval_status IN ('approved', 'pending', 'rejected')),
    ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
    ADD COLUMN IF NOT EXISTS open_hours TEXT DEFAULT '08:00 - 18:00 น.',
    ADD COLUMN IF NOT EXISTS image_url TEXT;

-- อัปเดต RLS ตาราง shops:
-- - ผู้ใช้ทั่วไปเห็นเฉพาะอู่ที่ approved แล้ว
-- - เจ้าของอู่เพิ่มอู่ใหม่ได้ (สถานะ pending) และแก้ไขเฉพาะอู่ของตัวเอง
-- - Admin ดู/แก้ไข/อนุมัติ/ลบได้ทุกอู่
DROP POLICY IF EXISTS "Allow public read-only access on shops" ON public.shops;
CREATE POLICY "Public read approved shops or own or admin"
    ON public.shops FOR SELECT
    USING (
        approval_status = 'approved'
        OR owner_id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
    );

DROP POLICY IF EXISTS "Shop owner can insert pending shop" ON public.shops;
CREATE POLICY "Shop owner can insert pending shop"
    ON public.shops FOR INSERT
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('shop_owner', 'admin'))
    );

DROP POLICY IF EXISTS "Owner updates own shop and admin updates any" ON public.shops;
CREATE POLICY "Owner updates own shop and admin updates any"
    ON public.shops FOR UPDATE
    USING (
        owner_id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
    );

DROP POLICY IF EXISTS "Admin can delete shops" ON public.shops;
CREATE POLICY "Admin can delete shops"
    ON public.shops FOR DELETE
    USING (
        EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
    );

-- 3. ตารางราคาค่าบริการประจำแต่ละร้าน (shop_services)
CREATE TABLE IF NOT EXISTS public.shop_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    min_price INTEGER NOT NULL CHECK (min_price >= 0),
    max_price INTEGER,
    note TEXT,
    updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.shop_services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read shop services" ON public.shop_services;
CREATE POLICY "Public read shop services"
    ON public.shop_services FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Owner or admin manage shop services" ON public.shop_services;
CREATE POLICY "Owner or admin manage shop services"
    ON public.shop_services FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.shops s
            WHERE s.id = shop_services.shop_id
              AND (s.owner_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'))
        )
    );

-- 4. ตารางรีวิวร้านซ่อม (reviews) — User เขียนได้, Admin ลบรีวิวสแปมได้
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    author TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read reviews" ON public.reviews;
CREATE POLICY "Public read reviews"
    ON public.reviews FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Authenticated users insert reviews" ON public.reviews;
CREATE POLICY "Authenticated users insert reviews"
    ON public.reviews FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin can delete reviews" ON public.reviews;
CREATE POLICY "Admin can delete reviews"
    ON public.reviews FOR DELETE
    USING (
        EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
    );
