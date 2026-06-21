"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/AuthStore";

export function useRoleRedirect(requiredRole: "owner" | "society") {
  const router = useRouter();
  const { user, isLoggedIn } = useAuthStore();

  useEffect(() => {
    if (!isLoggedIn) {
      router.replace("/login");
    } else if (user?.role !== requiredRole) {
      router.replace("/"); // kalau bukan role yang sesuai
    }
  }, [user, isLoggedIn, requiredRole]);
}
