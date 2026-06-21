"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useAuthStore } from "@/lib/store/AuthStore";
import toast, { Toaster } from "react-hot-toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await api.post("/login", { email, password });
      const { access_token, user } = res.data;

      // Simpan data user & token di Zustand
      login(user, access_token);

      // Set header Authorization otomatis
      api.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;

      toast.success("Login berhasil!");

      // ✅ Redirect sesuai role
      if (user.role === "owner") {
        router.push("/owner/daftar_kos");
      } else if (user.role === "society") {
        router.push("/society/daftar_kos"); // ✅ FIX
      } else {
        router.push("/");
      }
    } catch (err) {
      console.error(err);
      toast.error("Email atau password salah!");
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <Toaster />
      <form
        onSubmit={handleLogin}
        className="bg-white p-6 rounded-xl shadow w-96"
      >
        <h1 className="text-2xl font-bold mb-4 text-green-600 text-center">
          Login Akun KosUkk
        </h1>

        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 mb-3 rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full border p-2 mb-4 rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="submit"
          className="w-full bg-green-500 hover:bg-green-600 text-white p-2 rounded"
        >
          Masuk
        </button>
      </form>
    </main>
  );
}
