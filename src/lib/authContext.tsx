"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export type UserRole = "user" | "shop_owner" | "admin";

export const ROLE_META: Record<UserRole, { label: string; shortLabel: string; badgeClass: string }> = {
  user: {
    label: "ผู้ใช้งานทั่วไป (User)",
    shortLabel: "ผู้ใช้ทั่วไป",
    badgeClass: "bg-blue-100 text-blue-700 border-blue-200",
  },
  shop_owner: {
    label: "เจ้าของอู่ซ่อมรถ (Shop Owner)",
    shortLabel: "เจ้าของอู่",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  admin: {
    label: "ผู้ดูแลระบบ (Admin)",
    shortLabel: "Admin",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
};

export function inferUserRole(user: User | null): UserRole {
  if (!user) return "user";
  const metaRole = user.user_metadata?.role;
  if (metaRole === "admin" || metaRole === "shop_owner" || metaRole === "user") {
    return metaRole;
  }
  const email = (user.email || "").toLowerCase();
  if (email.startsWith("admin@") || email.includes(".admin@")) return "admin";
  if (email.startsWith("owner@") || email.includes("shopowner")) return "shop_owner";
  return "user";
}

interface AuthContextType {
  user: User | null;
  role: UserRole;
  session: Session | null;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalReason: string;
  preferredAuthRole: UserRole;
  openAuthModal: (reason?: string, preferredRole?: UserRole) => void;
  closeAuthModal: () => void;
  signOut: () => Promise<void>;
  loginLocally: (email: string, fullName: string, role?: UserRole) => void;
  requireAuth: (actionName: string, callback: () => void) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: "user",
  session: null,
  isLoading: true,
  isAuthModalOpen: false,
  authModalReason: "",
  preferredAuthRole: "user",
  openAuthModal: () => {},
  closeAuthModal: () => {},
  signOut: async () => {},
  loginLocally: () => {},
  requireAuth: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState("");
  const [preferredAuthRole, setPreferredAuthRole] = useState<UserRole>("user");

  useEffect(() => {
    // 1. ตรวจสอบ Local Storage Member ก่อน
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("fixcar_local_member");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setUser(parsed);
          setIsLoading(false);
        } catch {}
      }
    }

    // 2. ตรวจสอบ Supabase Session
    try {
      supabase.auth
        .getSession()
        .then(({ data: { session } }) => {
          if (session) {
            setSession(session);
            setUser(session.user);
          }
          setIsLoading(false);
        })
        .catch(() => {
          setIsLoading(false);
        });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session) {
          setSession(session);
          setUser(session.user);
        }
        setIsLoading(false);
      });

      return () => {
        subscription?.unsubscribe();
      };
    } catch {
      setIsLoading(false);
    }
  }, []);

  const loginLocally = (email: string, fullName: string, role: UserRole = "user") => {
    const cleanEmail = email.trim().toLowerCase();
    const resolvedRole: UserRole =
      role ||
      (cleanEmail.startsWith("admin@")
        ? "admin"
        : cleanEmail.startsWith("owner@")
        ? "shop_owner"
        : "user");

    const localUser = {
      id: `local-${resolvedRole}-${Date.now()}`,
      email: cleanEmail,
      user_metadata: {
        full_name: fullName.trim() || cleanEmail.split("@")[0],
        role: resolvedRole,
      },
      app_metadata: { role: resolvedRole },
      aud: "authenticated",
      created_at: new Date().toISOString(),
    } as unknown as User;

    setUser(localUser);
    if (typeof window !== "undefined") {
      localStorage.setItem("fixcar_local_member", JSON.stringify(localUser));
    }
  };

  const openAuthModal = (reason = "", preferredRole: UserRole = "user") => {
    setAuthModalReason(reason);
    setPreferredAuthRole(preferredRole);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthModalReason("");
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    setUser(null);
    setSession(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("fixcar_local_member");
    }
  };

  const requireAuth = (actionName: string, callback: () => void) => {
    if (user) {
      callback();
    } else {
      openAuthModal(`กรุณาเข้าสู่ระบบก่อน ${actionName}`, "user");
    }
  };

  const role = inferUserRole(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        session,
        isLoading,
        isAuthModalOpen,
        authModalReason,
        preferredAuthRole,
        openAuthModal,
        closeAuthModal,
        signOut,
        loginLocally,
        requireAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
