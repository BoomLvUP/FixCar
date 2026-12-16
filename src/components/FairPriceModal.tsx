"use client";
import { useState, useMemo, useEffect } from "react";
import { Drawer } from "vaul";
import {
  Search,
  CheckCircle2,
  Circle,
  X,
  Store,
  Calculator,
  RotateCcw,
  BadgeDollarSign,
  Phone,
  Info,
} from "lucide-react";
import { ShopItem, ShopServiceItem } from "@/data/realShops";
import { getApprovedShops, STORE_UPDATE_EVENT } from "@/lib/shopStore";

interface PerShopPriceRow {
  rowId: string;
  shop: ShopItem;
  service: ShopServiceItem;
}

const PRICE_CATS = [
  { id: "all", label: "ทั้งหมด" },
  { id: "จักรยานยนต์", label: "🛵 มอเตอร์ไซค์" },
  { id: "ยาง", label: "🛞 ปะยาง/ยาง" },
  { id: "แบตเตอรี่", label: "🔋 แบตเตอรี่/ไฟ" },
  { id: "เครื่องยนต์", label: "🔧 รถยนต์/ตรอ./รถยก" },
];

export default function FairPriceModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [shops, setShops] = useState<ShopItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setShops(getApprovedShops());
    sync();
    window.addEventListener(STORE_UPDATE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STORE_UPDATE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [isOpen]);

  // รวมรายการราคาจริงจากทุกอู่ที่เจ้าของอู่/ฐานข้อมูลพื้นที่รอบ ม.อุบลฯ ลงไว้
  const allRows = useMemo<PerShopPriceRow[]>(() => {
    const rows: PerShopPriceRow[] = [];
    for (const shop of shops) {
      if (!shop.services || shop.services.length === 0) continue;
      for (const srv of shop.services) {
        rows.push({
          rowId: `${shop.id}::${srv.id}`,
          shop,
          service: srv,
        });
      }
    }
    return rows;
  }, [shops]);

  const shopsWithPricesCount = useMemo(
    () => shops.filter((s) => s.services && s.services.length > 0).length,
    [shops]
  );

  const filteredRows = useMemo(() => {
    return allRows.filter((row) => {
      const matchCat = selectedCategory === "all" || row.shop.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        row.service.name.toLowerCase().includes(q) ||
        row.shop.name.toLowerCase().includes(q) ||
        (row.service.note || "").toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [allRows, selectedCategory, searchQuery]);

  const toggleSelect = (rowId: string) => {
    setSelectedRowIds((prev) =>
      prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId]
    );
  };

  const totals = useMemo(() => {
    const selected = allRows.filter((r) => selectedRowIds.includes(r.rowId));
    return selected.reduce(
      (acc, r) => ({
        min: acc.min + r.service.minPrice,
        max: acc.max + (r.service.maxPrice || r.service.minPrice),
        count: acc.count + 1,
      }),
      { min: 0, max: 0, count: 0 }
    );
  }, [allRows, selectedRowIds]);

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[92vh] fixed inset-x-0 bottom-0 z-50 p-5 shadow-2xl outline-none max-w-2xl w-full mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <BadgeDollarSign size={20} />
              </div>
              <div>
                <h2 className="text-base font-black text-gray-900 leading-tight">
                  เปรียบเทียบราคาจริงรายอู่ (รอบ ม.อุบลฯ)
                </h2>
                <p className="text-xs text-gray-500">
                  ดึงจากตารางราคาจริงของ {shopsWithPricesCount} ร้าน ({allRows.length} รายการบริการ) — อัปเดตโดยเจ้าของอู่
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Transparent Per-Shop Note */}
          <div className="mt-3 p-2.5 bg-blue-50/80 border border-blue-200/80 rounded-2xl flex items-start gap-2 text-[11px] text-blue-900 shrink-0">
            <Info size={14} className="text-[#1a73e8] shrink-0 mt-0.5" />
            <p className="leading-snug">
              <strong>แต่ละร้านคิดราคาไม่เท่ากัน:</strong> ราคาด้านล่างเป็นเรตเริ่มต้นจริงแยกตามแต่ละร้านรอบ ม.อุบลฯ–วารินชำราบ (เจ้าของอู่สามารถแก้ไขราคาของร้านตนเองได้ในพอร์ทัล <code>/owner</code>)
            </p>
          </div>

          {/* Search & Category Filter */}
          <div className="mt-3 space-y-2 shrink-0">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาบริการหรือชื่อร้าน เช่น ปะยาง, น้ำมันเครื่อง, แบตเตอรี่, ตรอ..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-gray-200 rounded-xl text-xs outline-none focus:bg-white focus:border-amber-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {PRICE_CATS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition ${
                    selectedCategory === cat.id
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-gray-700 hover:bg-slate-200"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Price Comparison Cards */}
          <div className="overflow-y-auto flex-1 mt-3 space-y-2 pr-0.5 no-scrollbar pb-4">
            {filteredRows.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400 bg-slate-50 rounded-2xl">
                ไม่พบรายการราคาที่ตรงกับคำค้นหา
              </div>
            ) : (
              filteredRows.map(({ rowId, shop, service }) => {
                const isChecked = selectedRowIds.includes(rowId);
                return (
                  <div
                    key={rowId}
                    onClick={() => toggleSelect(rowId)}
                    className={`p-3 rounded-2xl border cursor-pointer transition flex items-start justify-between gap-3 ${
                      isChecked
                        ? "bg-amber-50/90 border-amber-400 shadow-xs"
                        : "bg-white border-gray-200/80 hover:border-amber-300"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="mt-0.5 shrink-0">
                        {isChecked ? (
                          <CheckCircle2 size={17} className="text-amber-600 fill-amber-100" />
                        ) : (
                          <Circle size={17} className="text-gray-300" />
                        )}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <h4 className="text-xs font-black text-gray-900 leading-snug">{service.name}</h4>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                          <span className="inline-flex items-center gap-1 font-bold text-[#1a73e8] bg-blue-50 px-2 py-0.5 rounded-md">
                            <Store size={10} /> {shop.name}
                          </span>
                          <span className="text-gray-500 font-semibold">{shop.open_status}</span>
                        </div>
                        {service.note && (
                          <p className="text-[10px] text-gray-500 pt-0.5">หมายเหตุ: {service.note}</p>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      <p className="text-xs font-black text-amber-700 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200/70">
                        ฿{service.minPrice.toLocaleString()}
                        {service.maxPrice && service.maxPrice > service.minPrice
                          ? ` - ฿${service.maxPrice.toLocaleString()}`
                          : ""}
                      </p>
                      {shop.phone && (
                        <a
                          href={`tel:${shop.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 hover:underline"
                        >
                          <Phone size={10} /> {shop.phone}
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Multi-Select Total Estimator Footer */}
          {totals.count > 0 && (
            <div className="mt-2 pt-3 border-t border-gray-200 flex items-center justify-between gap-3 shrink-0 bg-slate-900 text-white p-3.5 rounded-2xl">
              <div className="flex items-center gap-2.5">
                <Calculator size={18} className="text-amber-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-300 font-semibold">
                    ประมาณการรวม ({totals.count} รายการที่เลือก)
                  </p>
                  <p className="text-sm font-black text-amber-300">
                    ฿{totals.min.toLocaleString()}
                    {totals.max > totals.min ? ` – ฿${totals.max.toLocaleString()}` : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRowIds([])}
                className="px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-xl text-xs font-bold flex items-center gap-1 transition"
              >
                <RotateCcw size={12} /> ล้างรายการ
              </button>
            </div>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
