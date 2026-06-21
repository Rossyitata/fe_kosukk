"use client";

import Link from "next/link";
import { useAuthStore } from "@/lib/store/AuthStore";
import { useRouter } from "next/navigation";

export default function navbar() {
  const { isLoggedIn, user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center sticky top-0 z-50">
      <h1 className="text-2xl font-bold text-green-600">Sistem Kos 🏠</h1>

      <div className="flex gap-6 text-gray-700 font-medium items-center">
        {isLoggedIn ? (
          <>
            {/* 🩵 Halo user */}
            <span className="text-green-600 font-medium">
              Hai, {user?.name || "User"} 👋
            </span>

            {/* 🔹 Menu untuk user Society */}
            {user?.role === "society" && (
              <>
                <Link href="/society/daftar_kos" className="hover:text-green-600 transition">
                  Daftar Kos
                </Link>
                <Link href="/society/booking" className="hover:text-green-600 transition">
                  Booking Saya
                </Link>
                <Link href="/society/review" className="hover:text-green-600 transition">
                  Review
                </Link>
              </>
            )}

            {/* 🔹 Menu untuk user Owner */}
            {user?.role === "owner" && (
              <>
                <Link href="/owner/daftar_kos" className="hover:text-green-600 transition">
                  Daftar Kos
                </Link>
                <Link href="/owner/add_kos" className="hover:text-green-600 transition">
                  Tambah Kos
                </Link>
                <Link href="/owner/booking" className="hover:text-green-600 transition">
                  Booking
                </Link>
                <Link href="/owner/review" className="hover:text-green-600 transition">
                  Review
                </Link>


                <Link href="/owner/user" className="hover:text-green-600 transition">
                  User
                </Link>
              </>
            )}

            {/* 🚪 Tombol Logout */}
            <button
              onClick={handleLogout}
              className="text-red-500 hover:text-red-600 transition"
            >
              Logout
            </button>
          </>
        ) : (
          // 🔸 Kalau belum login
          <>
            <Link href="/login" className="hover:text-green-600 transition">
              Login
            </Link>
            <Link
              href="/register"
              className="bg-green-500 text-white px-4 py-2 rounded-xl hover:bg-green-600 transition"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
