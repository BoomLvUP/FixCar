"use client";
import { useState } from "react";
import { Drawer } from "vaul";
import { Star, MessageSquare, Check, X, Send } from "lucide-react";
import { ShopItem } from "@/data/realShops";
import { useAuth } from "@/lib/authContext";

export default function ReviewModal({
  isOpen,
  onClose,
  shop,
  onReviewSubmitted,
}: {
  isOpen: boolean;
  onClose: () => void;
  shop: ShopItem | null;
  onReviewSubmitted: (shopId: string, newRating: number, comment: string, authorName?: string) => void;
}) {
  const { user, requireAuth } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [author, setAuthor] = useState("");
  const [success, setSuccess] = useState(false);

  if (!shop) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    if (!user) {
      requireAuth("เขียนรีวิวและให้คะแนนร้าน", () => {});
      return;
    }

    const reviewerName = author.trim() || user.user_metadata?.full_name || user.email?.split("@")[0] || "ผู้ใช้ FixCar";
    onReviewSubmitted(shop.id, rating, comment.trim(), reviewerName);
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setComment("");
      setAuthor("");
      onClose();
    }, 1200);
  };

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-[3px]" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[85vh] fixed inset-x-0 bottom-0 z-50 p-6 shadow-2xl outline-none max-w-xl w-full mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div>
              <h2 className="text-base font-bold text-gray-900 leading-tight">รีวิวและให้คะแนน</h2>
              <p className="text-xs text-indigo-600 font-semibold truncate max-w-[260px]">{shop.name}</p>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="overflow-y-auto pt-4 space-y-4 flex-1 no-scrollbar">
            {success ? (
              <div className="p-8 text-center space-y-2">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <Check size={28} />
                </div>
                <h3 className="text-base font-bold text-gray-900">ขอบคุณสำหรับรีวิว!</h3>
                <p className="text-xs text-gray-500">คะแนนรีวิวของคุณช่วยให้อู่ในชุมชนมีมาตรฐานยิ่งขึ้น</p>
              </div>
            ) : (
              <>
                {/* Star Picker */}
                <div className="text-center space-y-1.5 py-2">
                  <p className="text-xs font-semibold text-gray-600">ให้คะแนนความประทับใจ</p>
                  <div className="flex items-center justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 transition-transform hover:scale-125 active:scale-95"
                      >
                        <Star
                          size={32}
                          className={`${
                            star <= rating
                              ? "text-amber-400 fill-amber-400 filter drop-shadow-sm"
                              : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <p className="text-xs font-bold text-amber-500">{rating} เต็ม 5 ดาว</p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">ชื่อของคุณ (ไม่บังคับ):</label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="เช่น ผู้ใช้รถยนต์แถว ม.อุบลฯ"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">ความคิดเห็น / ประสบการณ์ซ่อม *</label>
                  <textarea
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="เช่น ช่างบริการดีมาก ซ่อมไว ราคาเป็นกันเอง แนะนำเลยครับ"
                    className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!comment.trim()}
                  className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold text-sm rounded-2xl shadow-lg shadow-amber-500/30 transition active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <Send size={16} />
                  <span>ส่งคะแนนรีวิว</span>
                </button>
              </>
            )}
          </form>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
