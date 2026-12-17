"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Drawer } from "vaul";
import {
  Lock,
  Mail,
  KeyRound,
  X,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  User,
  Wrench,
  Shield,
  Car,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth, UserRole } from "@/lib/authContext";
import { DEFAULT_DEMO_OWNER_EMAIL } from "@/lib/shopStore";

export interface LocalAccountRecord {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
}

const REGISTERED_ACCOUNTS_KEY = "fixcar_registered_accounts_v1";

export const BUILTIN_ACCOUNTS: LocalAccountRecord[] = [
  {
    email: "user@fixcar.local",
    password: "user1234",
    fullName: "น้องภูมิ (ผู้ใช้ทั่วไป)",
    role: "user",
  },
  {
    email: DEFAULT_DEMO_OWNER_EMAIL, // owner@fixcar.local
    password: "owner1234",
    fullName: "ช่างต้น (เจ้าของอู่)",
    role: "shop_owner",
  },
  {
    email: "admin@fixcar.local",
    password: "admin1234",
    fullName: "ผู้ดูแลระบบ FixCar",
    role: "admin",
  },
];

function getRegisteredAccounts(): LocalAccountRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRegisteredAccount(acc: LocalAccountRecord) {
  if (typeof window === "undefined") return;
  try {
    const existing = getRegisteredAccounts().filter(
      (a) => a.email.toLowerCase() !== acc.email.toLowerCase()
    );
    localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify([acc, ...existing]));
  } catch {}
}

export default function AuthModal() {
  const pathname = usePathname();
  const { isAuthModalOpen, closeAuthModal, authModalReason, preferredAuthRole, loginLocally } = useAuth();
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [selectedRole, setSelectedRole] = useState<UserRole>("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (isAuthModalOpen) {
      setSelectedRole(preferredAuthRole || "user");
      setErrorMsg("");
      setSuccessMsg("");
    }
  }, [isAuthModalOpen, preferredAuthRole]);

  if (!isAuthModalOpen) return null;

  const finishLoginRedirect = (role: UserRole, msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      closeAuthModal();
      // ไม่บังคับเด้งออกจากหน้าแผนที่หลัก (/) เพื่อให้เจ้าของอู่และ Admin ใช้งานหน้าหลักได้ตามปกติ
      // และสามารถกดปุ่มลัด "จัดการอู่" / "Admin Panel" ด้านบนเพื่อสลับหน้าได้ตลอดเวลา
      void role;
      void pathname;
    }, 550);
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg("กรุณากรอกอีเมลและรหัสผ่าน");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    const cleanEmail = email.trim().toLowerCase();
    const allLocalAccounts = [...getRegisteredAccounts(), ...BUILTIN_ACCOUNTS];

    try {
      if (tab === "signin") {
        // 1. ตรวจสอบบัญชีมาตรฐาน 3 บทบาท (User / Owner / Admin) และบัญชีที่สมัครไว้ในระบบก่อน
        const matchedAccount = allLocalAccounts.find(
          (a) => a.email.toLowerCase() === cleanEmail
        );
        if (matchedAccount) {
          if (matchedAccount.password !== password) {
            setErrorMsg("รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง");
            return;
          }
          loginLocally(matchedAccount.email, matchedAccount.fullName, matchedAccount.role);
          finishLoginRedirect(matchedAccount.role, `เข้าสู่ระบบ (${matchedAccount.fullName}) สำเร็จ!`);
          return;
        }

        // 2. หากไม่พบในบัญชีในเครื่อง ให้ตรวจสอบผ่าน Supabase Auth
        const timeoutPromise = new Promise<{ data: any; error: any }>((_, reject) =>
          setTimeout(() => reject(new Error("NETWORK_TIMEOUT")), 3000)
        );
        const signInPromise = supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        try {
          const { data, error } = await Promise.race([signInPromise, timeoutPromise]);
          if (error) {
            if (error.code === "invalid_credentials" || error.message?.toLowerCase().includes("invalid")) {
              throw new Error("ไม่พบบัญชีนี้หรือรหัสผ่านไม่ถูกต้อง กรุณาสมัครสมาชิกหรือใช้บัญชีทดสอบทั้ง 3 บทบาทด้านล่าง");
            }
            throw error;
          }
          const resolvedRole: UserRole =
            (data?.user?.user_metadata?.role as UserRole) || selectedRole;
          if (data?.user) {
            loginLocally(
              data.user.email || cleanEmail,
              data.user.user_metadata?.full_name || cleanEmail.split("@")[0],
              resolvedRole
            );
          }
          finishLoginRedirect(resolvedRole, "เข้าสู่ระบบสำเร็จ!");
        } catch (subErr: any) {
          if (
            subErr.message === "NETWORK_TIMEOUT" ||
            subErr.message?.toLowerCase().includes("fetch")
          ) {
            setErrorMsg(
              "ไม่พบบัญชีนี้ในระบบ (กรุณาสมัครสมาชิกใหม่ หรือใช้บัญชีทดสอบ user@fixcar.local / owner@fixcar.local / admin@fixcar.local)"
            );
            return;
          }
          throw subErr;
        }
      } else {
        // Tab signup (สมัครสมาชิกใหม่ + บันทึกรหัสผ่านจริง)
        if (allLocalAccounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
          setErrorMsg("อีเมลนี้ถูกใช้งานแล้ว กรุณาสลับไปหน้า 'เข้าสู่ระบบ'");
          return;
        }

        const displayName = fullName.trim() || cleanEmail.split("@")[0];
        saveRegisteredAccount({
          email: cleanEmail,
          password,
          fullName: displayName,
          role: selectedRole,
        });

        const timeoutPromise = new Promise<{ data: any; error: any }>((_, reject) =>
          setTimeout(() => reject(new Error("NETWORK_TIMEOUT")), 3000)
        );
        const signUpPromise = supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: displayName,
              role: selectedRole,
            },
          },
        });

        try {
          await Promise.race([signUpPromise, timeoutPromise]);
        } catch (subErr: any) {
          console.warn("Supabase signup notice, using saved local account:", subErr);
        }

        loginLocally(cleanEmail, displayName, selectedRole);
        finishLoginRedirect(selectedRole, "สมัครสมาชิกและเข้าสู่ระบบสำเร็จ!");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickRoleLogin = (role: UserRole) => {
    if (role === "shop_owner") {
      loginLocally(DEFAULT_DEMO_OWNER_EMAIL, "ช่างต้น (เจ้าของอู่)", "shop_owner");
      finishLoginRedirect("shop_owner", "เข้าสู่ระบบเจ้าของอู่สำเร็จ!");
    } else if (role === "admin") {
      loginLocally("admin@fixcar.local", "ผู้ดูแลระบบ FixCar", "admin");
      finishLoginRedirect("admin", "เข้าสู่ระบบ Admin สำเร็จ!");
    } else {
      loginLocally("user@fixcar.local", "น้องภูมิ (ผู้ใช้ทั่วไป)", "user");
      finishLoginRedirect("user", "เข้าสู่ระบบผู้ใช้ทั่วไปสำเร็จ!");
    }
  };

  return (
    <Drawer.Root open={isAuthModalOpen} onOpenChange={(open) => !open && closeAuthModal()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[94vh] fixed inset-x-0 bottom-0 z-50 p-6 shadow-2xl outline-none max-w-md mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-blue-100 text-[#1a73e8] flex items-center justify-center font-bold">
                <Lock size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900 leading-tight">
                  {tab === "signin" ? "เข้าสู่ระบบ FixCar" : "สมัครสมาชิก FixCar"}
                </h2>
                <p className="text-xs text-gray-500">เลือกบทบาทผู้ใช้งาน: ผู้ใช้ทั่วไป / เจ้าของอู่ / แอดมิน</p>
              </div>
            </div>
            <button
              onClick={closeAuthModal}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          {authModalReason && (
            <div className="mt-3 bg-amber-50 border border-amber-200/80 rounded-2xl p-2.5 flex items-center gap-2 text-xs font-semibold text-amber-900">
              <ShieldCheck size={16} className="text-amber-600 shrink-0" />
              <span>{authModalReason}</span>
            </div>
          )}

          {/* Role Selector (3 Roles: User / Shop Owner / Admin) */}
          <div className="mt-3.5 shrink-0">
            <label className="text-[11px] font-bold text-gray-600 block mb-1.5">เลือกประเภทบัญชี (Role):</label>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedRole("user")}
                className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                  selectedRole === "user"
                    ? "bg-blue-50 border-[#1a73e8] text-[#1a73e8] shadow-xs"
                    : "bg-slate-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Car size={16} />
                <span className="text-[11px] font-black leading-none">ผู้ใช้ทั่วไป</span>
                <span className="text-[9px] opacity-75">User</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole("shop_owner")}
                className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                  selectedRole === "shop_owner"
                    ? "bg-amber-50 border-amber-500 text-amber-800 shadow-xs"
                    : "bg-slate-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Wrench size={16} />
                <span className="text-[11px] font-black leading-none">เจ้าของอู่</span>
                <span className="text-[9px] opacity-75">Shop Owner</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole("admin")}
                className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                  selectedRole === "admin"
                    ? "bg-emerald-50 border-emerald-600 text-emerald-800 shadow-xs"
                    : "bg-slate-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Shield size={16} />
                <span className="text-[11px] font-black leading-none">ผู้ดูแลระบบ</span>
                <span className="text-[9px] opacity-75">Admin</span>
              </button>
            </div>
          </div>

          {/* Sign In / Sign Up Tabs */}
          <div className="flex bg-gray-100 p-1 rounded-2xl mt-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTab("signin");
                setErrorMsg("");
              }}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition ${
                tab === "signin" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              เข้าสู่ระบบ
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setErrorMsg("");
              }}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition ${
                tab === "signup" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              สมัครสมาชิกใหม่
            </button>
          </div>

          <form onSubmit={handleEmailAuth} className="pt-3.5 space-y-2.5 flex-1 overflow-y-auto no-scrollbar">
            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-2.5 rounded-xl flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs p-2.5 rounded-xl flex items-center gap-2">
                <CheckCircle2 size={15} className="shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {tab === "signup" && (
              <div>
                <label className="text-[11px] font-bold text-gray-600 block mb-1">ชื่อ - นามสกุล หรือชื่อร้าน</label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={selectedRole === "shop_owner" ? "เช่น ช่างต้น อู่ซ่อมหน้ามอ" : "เช่น สมชาย ใจดี"}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#1a73e8] outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[11px] font-bold text-gray-600 block mb-1">อีเมล</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    selectedRole === "admin"
                      ? "admin@fixcar.local"
                      : selectedRole === "shop_owner"
                      ? "owner@fixcar.local"
                      : "user@fixcar.local"
                  }
                  required
                  className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#1a73e8] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-600 block mb-1">รหัสผ่าน (ขั้นต่ำ 6 ตัวอักษร)</label>
              <div className="relative">
                <KeyRound size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#1a73e8] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-black rounded-xl shadow-md transition active:scale-95 disabled:opacity-75 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>กำลังดำเนินการ...</span>
                </>
              ) : (
                <>
                  <span>
                    {tab === "signin" ? "เข้าสู่ระบบ" : "สมัครสมาชิก"} (
                    {selectedRole === "admin"
                      ? "Admin"
                      : selectedRole === "shop_owner"
                      ? "เจ้าของอู่"
                      : "ผู้ใช้ทั่วไป"}
                    )
                  </span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>

            {/* Quick 3-Role Instant Login (สำหรับทดสอบ/สาธิตแต่ละบทบาททันที) */}
            <div className="pt-2 border-t border-gray-100 space-y-1.5">
              <p className="text-[10px] font-bold text-gray-400 text-center uppercase tracking-wider">
                ⚡ เข้าสู่ระบบด่วนตามบทบาท (สำหรับทดสอบ &amp; Demo)
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickRoleLogin("user")}
                  className="py-2 px-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-xl text-[11px] font-black transition active:scale-95 flex flex-col items-center gap-0.5"
                >
                  <Car size={14} />
                  <span>User</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickRoleLogin("shop_owner")}
                  className="py-2 px-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-[11px] font-black transition active:scale-95 flex flex-col items-center gap-0.5"
                >
                  <Wrench size={14} />
                  <span>เจ้าของอู่</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickRoleLogin("admin")}
                  className="py-2 px-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl text-[11px] font-black transition active:scale-95 flex flex-col items-center gap-0.5"
                >
                  <Shield size={14} />
                  <span>Admin</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={closeAuthModal}
              className="w-full py-1.5 text-gray-400 hover:text-gray-600 text-xs font-semibold text-center"
            >
              ใช้งานต่อในฐานะผู้เยี่ยมชม (Guest)
            </button>
          </form>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
