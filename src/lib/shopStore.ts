"use client";

import { REAL_SHOPS, ShopApprovalStatus, ShopItem, ShopReview, ShopServiceItem } from "@/data/realShops";

const STORAGE_SHOPS_KEY = "fixcar_rbac_shops_state_v1";
const STORAGE_REVIEWS_KEY = "fixcar_rbac_reviews_state_v1";
const STORAGE_REPORTS_KEY = "fixcar_rbac_reports_state_v1";
const STORAGE_AUDIT_KEY = "fixcar_rbac_audit_state_v1";
export const STORE_UPDATE_EVENT = "fixcar:store-updated";

export const DEFAULT_DEMO_OWNER_EMAIL = "owner@fixcar.local";
export const DEFAULT_DEMO_OWNER_SHOP_ID = "shop-6"; // ร้านช่างต้น ม.อุบล (TonMorUbon)

export type ReportReason =
  | "ร้านปิดถาวร"
  | "เบอร์โทรไม่ถูกต้อง"
  | "พิกัดแผนที่คลาดเคลื่อน"
  | "ราคาหรือเวลาเปิด-ปิดไม่ตรง";

export interface ShopReport {
  id: string;
  shopId: string;
  shopName: string;
  reason: ReportReason;
  detail: string;
  reporter: string;
  status: "open" | "resolved";
  resolutionNote?: string;
  created_at: string;
}

export interface AdminAuditEntry {
  id: string;
  action:
    | "APPROVE_SHOP"
    | "REJECT_SHOP"
    | "EDIT_SHOP"
    | "DELETE_SHOP"
    | "DELETE_REVIEW"
    | "RESOLVE_REPORT";
  targetName: string;
  detail: string;
  adminName: string;
  timestamp: string;
}

// ตารางราคาค่าบริการจริงเบื้องต้นแยกตามแต่ละร้านรอบ ม.อุบลฯ–วารินชำราบ (เจ้าของอู่แก้ไข/อัปเดตได้เองใน /owner)
const INITIAL_SHOP_SERVICES: Record<string, ShopServiceItem[]> = {
  "shop-1": [
    { id: "srv-1-1", name: "รถยก - รถสไลด์ 24 ชม. (ในเขตอุบลฯ–วารินฯ)", minPrice: 1000, maxPrice: 1800, note: "ตามระยะทางจริง" },
    { id: "srv-1-2", name: "ทำสี / ซ่อมตัวถังเฉพาะจุดระบบ 2K", minPrice: 2500, maxPrice: 4500, note: "ประเมินหน้างาน" },
  ],
  "shop-2": [
    { id: "srv-2-1", name: "ปะยางในรถจักรยานยนต์", minPrice: 60, maxPrice: 80, note: "ปะสตรีมรวมค่าแรง" },
    { id: "srv-2-2", name: "เปลี่ยนยางในใหม่ (มอเตอร์ไซค์)", minPrice: 140, maxPrice: 170, note: "ขอบ 14–17 นิ้ว" },
    { id: "srv-2-3", name: "ถ่ายน้ำมันเครื่องรถมอเตอร์ไซค์", minPrice: 120, maxPrice: 190, note: "ฟรีค่าแรงเปลี่ยน" },
  ],
  "shop-3": [
    { id: "srv-3-1", name: "ปะยาง / เปลี่ยนยางในมอเตอร์ไซค์ 24 ชม.", minPrice: 80, maxPrice: 180, note: "เปิดบริการตลอดคืน" },
    { id: "srv-3-2", name: "ไล่ระบบไฟ / แก้มอเตอร์ไซค์สตาร์ทไม่ติด", minPrice: 150, maxPrice: 450, note: "แจ้งราคาก่อนซ่อม" },
  ],
  "shop-6": [
    { id: "srv-6-1", name: "ปะยางในรถจักรยานยนต์", minPrice: 60, maxPrice: 80, note: "รวมค่าแรง" },
    { id: "srv-6-2", name: "เปลี่ยนยางในใหม่ (ขอบ 14-17)", minPrice: 140, maxPrice: 180, note: "รวมค่าแรงใส่" },
    { id: "srv-6-3", name: "ถ่ายน้ำมันเครื่องรถมอเตอร์ไซค์", minPrice: 120, maxPrice: 220, note: "ตามเกรดน้ำมัน" },
    { id: "srv-6-4", name: "เปลี่ยนสายพาน / เม็ดตุ้มรถออโตเมติก", minPrice: 380, maxPrice: 650, note: "อะไหล่แท้/เทียบ" },
  ],
  "shop-7": [
    { id: "srv-7-1", name: "พ่วงแบตเตอรี่ฉุกเฉิน (รอบ ม.อุบลฯ)", minPrice: 200, maxPrice: 350, note: "ออกบริการนอกสถานที่" },
    { id: "srv-7-2", name: "เปลี่ยนแบตเตอรี่รถยนต์ (Eco Car / เก๋ง)", minPrice: 1650, maxPrice: 2300, note: "ราคาเทิร์นลูกเก่า" },
    { id: "srv-7-3", name: "ตรวจเช็คไดชาร์จ / ระบบแอร์รถยนต์", minPrice: 200, maxPrice: 500, note: "ตรวจเช็คเบื้องต้น" },
  ],
  "shop-10": [
    { id: "srv-10-1", name: "ปะยาง / เปลี่ยนยางในรถมอเตอร์ไซค์", minPrice: 70, maxPrice: 160, note: "หน้าประตู 3 ม.อุบลฯ" },
    { id: "srv-10-2", name: "เปลี่ยนแบตเตอรี่รถมอเตอร์ไซค์", minPrice: 380, maxPrice: 550, note: "แบตแห้งพร้อมใส่" },
    { id: "srv-10-3", name: "เปลี่ยนผ้าเบรกหน้า-หลัง มอเตอร์ไซค์", minPrice: 150, maxPrice: 280, note: "รวมค่าแรง" },
  ],
  "shop-11": [
    { id: "srv-11-1", name: "ปะยางแทงไหม (รถยนต์)", minPrice: 80, maxPrice: 120, note: "บริการ 24 ชม." },
    { id: "srv-11-2", name: "ปะยางสตรีม / ยางในมอเตอร์ไซค์", minPrice: 80, maxPrice: 160, note: "บริการ 24 ชม." },
    { id: "srv-11-3", name: "บริการปะยางนอกสถานที่ (โซน ม.อุบลฯ)", minPrice: 200, maxPrice: 350, note: "ขึ้นอยู่กับระยะทาง" },
  ],
  "shop-14": [
    { id: "srv-14-1", name: "เปลี่ยนถ่ายน้ำมันเครื่อง + ไส้กรอง (รถยนต์)", minPrice: 890, maxPrice: 1850, note: "รวมค่าแรง" },
    { id: "srv-14-2", name: "ตรวจเช็คช่วงล่าง / เปลี่ยนผ้าเบรกหน้า", minPrice: 900, maxPrice: 1800, note: "ขึ้นอยู่กับรุ่นรถ" },
    { id: "srv-14-3", name: "เช็คโค้ดไฟเครื่องยนต์ (OBD2)", minPrice: 200, maxPrice: 400, note: "แจ้งราคาก่อนซ่อม" },
  ],
  "shop-18": [
    { id: "srv-18-1", name: "เปลี่ยนยางนอก+ยางใน มอเตอร์ไซค์ (เส้นละ)", minPrice: 420, maxPrice: 750, note: "ตามยี่ห้อยาง" },
    { id: "srv-18-2", name: "เปลี่ยนชุดโซ่-สเตอร์ มอเตอร์ไซค์", minPrice: 450, maxPrice: 680, note: "รวมค่าแรงติดตั้ง" },
  ],
  "shop-21": [
    { id: "srv-21-1", name: "ตรวจสภาพรถ ตรอ. (รถจักรยานยนต์)", minPrice: 60, maxPrice: 60, note: "อัตราค่าธรรมเนียมมาตรฐาน" },
    { id: "srv-21-2", name: "ตรวจสภาพรถ ตรอ. (รถยนต์ไม่เกิน 2,000 กก.)", minPrice: 200, maxPrice: 200, note: "อัตราค่าธรรมเนียมมาตรฐาน" },
  ],
  "shop-23": [
    { id: "srv-23-1", name: "ปะยางรถยนต์ (แทงไหม / สตรีมเย็น)", minPrice: 80, maxPrice: 180, note: "หน้าร้าน ถ.สถลมาร์ค" },
    { id: "srv-23-2", name: "สลับยาง / ถ่วงล้อรถยนต์ 4 ล้อ", minPrice: 300, maxPrice: 450, note: "ตรวจเช็กลมยางฟรี" },
  ],
  "shop-24": [
    { id: "srv-24-1", name: "ตรวจเช็คหม้อน้ำ / ความร้อนเครื่องยนต์ขึ้น", minPrice: 250, maxPrice: 600, note: "เช็กรั่วและเติมน้ำยาหล่อเย็น" },
    { id: "srv-24-2", name: "เปลี่ยนถ่ายน้ำมันเครื่องรถยนต์", minPrice: 850, maxPrice: 1650, note: "รวมไส้กรองและค่าแรง" },
  ],
  "shop-32": [
    { id: "srv-32-1", name: "ซ่อมด่วน / ปะยางมอเตอร์ไซค์ 24 ชม.", minPrice: 80, maxPrice: 200, note: "โซนวารินชำราบ" },
    { id: "srv-32-2", name: "เปลี่ยนหัวเทียน / ล้างหัวฉีดมอเตอร์ไซค์", minPrice: 120, maxPrice: 350, note: "อะไหล่มาตรฐาน" },
  ],
};

interface PersistedShopsState {
  customShops: ShopItem[];
  editsById: Record<string, Partial<ShopItem>>;
  deletedIds: string[];
}

interface PersistedReviewsState {
  addedByShopId: Record<string, ShopReview[]>;
  repliesByReviewId: Record<string, { text: string; repliedAt: string }>;
  deletedIds: string[];
}

function emptyShopsState(): PersistedShopsState {
  return { customShops: [], editsById: {}, deletedIds: [] };
}

function emptyReviewsState(): PersistedReviewsState {
  return { addedByShopId: {}, repliesByReviewId: {}, deletedIds: [] };
}

function notifyStoreUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(STORE_UPDATE_EVENT));
  }
}

function readShopsState(): PersistedShopsState {
  if (typeof window === "undefined") return emptyShopsState();
  try {
    const raw = localStorage.getItem(STORAGE_SHOPS_KEY);
    if (!raw) return emptyShopsState();
    const parsed = JSON.parse(raw);
    return {
      customShops: Array.isArray(parsed.customShops) ? parsed.customShops : [],
      editsById: parsed.editsById && typeof parsed.editsById === "object" ? parsed.editsById : {},
      deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
    };
  } catch {
    return emptyShopsState();
  }
}

function writeShopsState(state: PersistedShopsState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_SHOPS_KEY, JSON.stringify(state));
    notifyStoreUpdate();
  } catch (err) {
    console.warn("Could not persist shops state:", err);
  }
}

function readReviewsState(): PersistedReviewsState {
  if (typeof window === "undefined") return emptyReviewsState();
  try {
    const raw = localStorage.getItem(STORAGE_REVIEWS_KEY);
    if (!raw) return emptyReviewsState();
    const parsed = JSON.parse(raw);
    return {
      addedByShopId: parsed.addedByShopId && typeof parsed.addedByShopId === "object" ? parsed.addedByShopId : {},
      repliesByReviewId:
        parsed.repliesByReviewId && typeof parsed.repliesByReviewId === "object"
          ? parsed.repliesByReviewId
          : {},
      deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
    };
  } catch {
    return emptyReviewsState();
  }
}

function writeReviewsState(state: PersistedReviewsState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(state));
    notifyStoreUpdate();
  } catch (err) {
    console.warn("Could not persist reviews state:", err);
  }
}

function recomputeRating(baseRating: number, reviews: ShopReview[]): number {
  if (!reviews || reviews.length === 0) return baseRating;
  const total = reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0);
  return Number((total / reviews.length).toFixed(1));
}

// =========================================================================
// AUDIT LOG (ประวัติการทำงานของ Admin เพื่อการตรวจสอบย้อนหลัง)
// =========================================================================
export function getAdminAuditLogs(): AdminAuditEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_AUDIT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendAdminAuditLog(entry: Omit<AdminAuditEntry, "id" | "timestamp">) {
  if (typeof window === "undefined") return;
  try {
    const current = getAdminAuditLogs();
    const next: AdminAuditEntry[] = [
      {
        ...entry,
        id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
      },
      ...current,
    ].slice(0, 100);
    localStorage.setItem(STORAGE_AUDIT_KEY, JSON.stringify(next));
    notifyStoreUpdate();
  } catch {}
}

// =========================================================================
// SHOPS QUERIES & MUTATIONS
// =========================================================================
export function getAllManagedShops(): ShopItem[] {
  const shopsState = readShopsState();
  const reviewsState = readReviewsState();
  const deletedShopSet = new Set(shopsState.deletedIds);
  const deletedReviewSet = new Set(reviewsState.deletedIds);

  const baseNormalized: ShopItem[] = REAL_SHOPS.map((shop) => ({
    ...shop,
    approval_status: shop.approval_status || "approved",
    owner_email:
      shop.owner_email || (shop.id === DEFAULT_DEMO_OWNER_SHOP_ID ? DEFAULT_DEMO_OWNER_EMAIL : undefined),
    services: shop.services || INITIAL_SHOP_SERVICES[shop.id] || [],
  }));

  const combined = [...shopsState.customShops, ...baseNormalized];
  const seenIds = new Set<string>();
  const result: ShopItem[] = [];

  for (const rawShop of combined) {
    if (seenIds.has(rawShop.id) || deletedShopSet.has(rawShop.id)) continue;
    seenIds.add(rawShop.id);

    const patch = shopsState.editsById[rawShop.id] || {};
    const merged: ShopItem = {
      ...rawShop,
      ...patch,
      approval_status: (patch.approval_status || rawShop.approval_status || "approved") as ShopApprovalStatus,
      services: patch.services !== undefined ? patch.services : rawShop.services || [],
    };

    const extraReviews = reviewsState.addedByShopId[merged.id] || [];
    const baseReviews = (merged.reviews || []).filter((r) => !deletedReviewSet.has(r.id));
    const filteredExtra = extraReviews.filter((r) => !deletedReviewSet.has(r.id));
    const allReviews = [...filteredExtra, ...baseReviews].map((r) => {
      const reply = reviewsState.repliesByReviewId[r.id];
      return reply
        ? { ...r, owner_reply: reply.text, owner_reply_at: reply.repliedAt }
        : r;
    });

    const hasReviewMutations =
      filteredExtra.length > 0 || (merged.reviews || []).length !== baseReviews.length;

    result.push({
      ...merged,
      reviews: allReviews,
      reviews_count: allReviews.length,
      rating_avg: hasReviewMutations ? recomputeRating(merged.rating_avg || 5.0, allReviews) : merged.rating_avg,
    });
  }

  return result;
}

export function getApprovedShops(): ShopItem[] {
  return getAllManagedShops().filter((s) => (s.approval_status || "approved") === "approved");
}

export function getShopsByOwner(ownerEmail: string): ShopItem[] {
  const normalized = ownerEmail.trim().toLowerCase();
  if (!normalized) return [];
  return getAllManagedShops().filter(
    (s) => (s.owner_email || "").trim().toLowerCase() === normalized
  );
}

export function submitNewShopByOwner(
  input: Omit<ShopItem, "id" | "approval_status" | "rating_avg"> & { rating_avg?: number },
  ownerEmail: string
): ShopItem {
  const state = readShopsState();
  const newShop: ShopItem = {
    ...input,
    id: `owner-shop-${Date.now()}`,
    rating_avg: input.rating_avg || 5.0,
    reviews: [],
    reviews_count: 0,
    services: input.services || [],
    owner_email: ownerEmail.trim().toLowerCase(),
    approval_status: "pending",
    updated_at: new Date().toISOString(),
  };

  state.customShops = [newShop, ...state.customShops];
  writeShopsState(state);
  return newShop;
}

export function updateManagedShop(shopId: string, patch: Partial<ShopItem>): void {
  const state = readShopsState();
  const stampedPatch: Partial<ShopItem> = {
    ...patch,
    updated_at: new Date().toISOString(),
  };

  const customIdx = state.customShops.findIndex((s) => s.id === shopId);
  if (customIdx !== -1) {
    state.customShops[customIdx] = {
      ...state.customShops[customIdx],
      ...stampedPatch,
    };
  } else {
    state.editsById[shopId] = {
      ...(state.editsById[shopId] || {}),
      ...stampedPatch,
    };
  }

  writeShopsState(state);
}

export function resubmitShopByOwner(shopId: string): void {
  updateManagedShop(shopId, {
    approval_status: "pending",
    rejection_reason: "",
  });
}

export function approveShopByAdmin(shopId: string, adminName = "Admin"): void {
  const target = getAllManagedShops().find((s) => s.id === shopId);
  updateManagedShop(shopId, {
    approval_status: "approved",
    rejection_reason: "",
  });
  appendAdminAuditLog({
    action: "APPROVE_SHOP",
    targetName: target?.name || shopId,
    detail: "อนุมัติอู่ใหม่ให้แสดงบนแผนที่ฝั่งผู้ใช้ทั่วไป",
    adminName,
  });
}

export function rejectShopByAdmin(shopId: string, reason: string, adminName = "Admin"): void {
  const target = getAllManagedShops().find((s) => s.id === shopId);
  const cleanReason = reason.trim() || "ข้อมูลร้านไม่ครบถ้วนหรือไม่ตรงตามเงื่อนไข";
  updateManagedShop(shopId, {
    approval_status: "rejected",
    rejection_reason: cleanReason,
  });
  appendAdminAuditLog({
    action: "REJECT_SHOP",
    targetName: target?.name || shopId,
    detail: `ปฏิเสธคำขอลงทะเบียนอู่ (${cleanReason})`,
    adminName,
  });
}

export function deleteShopByAdmin(shopId: string, adminName = "Admin"): void {
  const target = getAllManagedShops().find((s) => s.id === shopId);
  const state = readShopsState();
  state.customShops = state.customShops.filter((s) => s.id !== shopId);
  delete state.editsById[shopId];
  if (!state.deletedIds.includes(shopId)) {
    state.deletedIds.push(shopId);
  }
  writeShopsState(state);
  appendAdminAuditLog({
    action: "DELETE_SHOP",
    targetName: target?.name || shopId,
    detail: "ลบอู่ออกจากระบบ (ปิดกิจการหรือข้อมูลไม่ถูกต้อง)",
    adminName,
  });
}

// =========================================================================
// REVIEWS & OWNER REPLIES
// =========================================================================
export function addReviewToShop(
  shopId: string,
  reviewInput: { author: string; rating: number; comment: string }
): ShopReview {
  const state = readReviewsState();
  const newReview: ShopReview = {
    id: `rev-user-${Date.now()}`,
    author: reviewInput.author.trim() || "ผู้ใช้งาน FixCar",
    rating: reviewInput.rating,
    comment: reviewInput.comment.trim(),
    relative_time: "เมื่อสักครู่",
    created_at: new Date().toISOString(),
  };

  const current = state.addedByShopId[shopId] || [];
  state.addedByShopId[shopId] = [newReview, ...current];
  writeReviewsState(state);
  return newReview;
}

export function replyToReviewByOwner(reviewId: string, replyText: string): void {
  const state = readReviewsState();
  state.repliesByReviewId[reviewId] = {
    text: replyText.trim(),
    repliedAt: new Date().toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" }),
  };
  writeReviewsState(state);
}

export function deleteReviewByAdmin(shopId: string, reviewId: string, adminName = "Admin"): void {
  const shop = getAllManagedShops().find((s) => s.id === shopId);
  const rev = shop?.reviews?.find((r) => r.id === reviewId);
  const state = readReviewsState();
  if (state.addedByShopId[shopId]) {
    state.addedByShopId[shopId] = state.addedByShopId[shopId].filter((r) => r.id !== reviewId);
  }
  if (!state.deletedIds.includes(reviewId)) {
    state.deletedIds.push(reviewId);
  }
  writeReviewsState(state);
  appendAdminAuditLog({
    action: "DELETE_REVIEW",
    targetName: shop?.name || shopId,
    detail: `ลบรีวิวของ "${rev?.author || "ผู้ใช้"}"`,
    adminName,
  });
}

export function getAllReviewsForAdmin(): Array<{
  shopId: string;
  shopName: string;
  shopCategory: string;
  review: ShopReview;
}> {
  const shops = getAllManagedShops();
  const rows: Array<{
    shopId: string;
    shopName: string;
    shopCategory: string;
    review: ShopReview;
  }> = [];

  for (const shop of shops) {
    for (const rev of shop.reviews || []) {
      const comment = (rev.comment || "").trim();
      if (!comment || comment === "ร้านซ่อมจักรยานยนต์" || comment === "ร้านซ่อมรถยนต์") continue;
      rows.push({
        shopId: shop.id,
        shopName: shop.name,
        shopCategory: shop.category,
        review: rev,
      });
    }
  }

  return rows.sort((a, b) => {
    const aNew = a.review.created_at ? new Date(a.review.created_at).getTime() : 0;
    const bNew = b.review.created_at ? new Date(b.review.created_at).getTime() : 0;
    return bNew - aNew;
  });
}

// =========================================================================
// USER SHOP REPORTS (แจ้งข้อมูลร้านไม่ตรง / ร้านปิดแล้ว -> ส่งตรงถึง Admin)
// =========================================================================
export function getShopReports(): ShopReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_REPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function submitShopReport(input: {
  shopId: string;
  shopName: string;
  reason: ReportReason;
  detail: string;
  reporter: string;
}): ShopReport {
  const current = getShopReports();
  const newReport: ShopReport = {
    id: `rep-${Date.now()}`,
    shopId: input.shopId,
    shopName: input.shopName,
    reason: input.reason,
    detail: input.detail.trim(),
    reporter: input.reporter.trim() || "ผู้ใช้งานทั่วไป",
    status: "open",
    created_at: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify([newReport, ...current]));
    notifyStoreUpdate();
  }
  return newReport;
}

export function resolveShopReport(
  reportId: string,
  resolutionNote: string,
  adminName = "Admin"
): void {
  const current = getShopReports();
  const target = current.find((r) => r.id === reportId);
  const updated = current.map((r) =>
    r.id === reportId ? { ...r, status: "resolved" as const, resolutionNote } : r
  );
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(updated));
    notifyStoreUpdate();
  }
  if (target) {
    appendAdminAuditLog({
      action: "RESOLVE_REPORT",
      targetName: target.shopName,
      detail: `ปิดเคสแจ้งปัญหา "${target.reason}" — ${resolutionNote}`,
      adminName,
    });
  }
}
