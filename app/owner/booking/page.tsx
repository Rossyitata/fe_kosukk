"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { useAuthStore } from "@/lib/store/AuthStore";
import { toast } from "react-hot-toast";

interface Kos {
  id: number;
  name: string;
  address: string;
}

interface User {
  id: number;
  name: string;
  email: string;
}

interface Booking {
  id: number;
  kos: Kos;
  user: User;
  start_date: string;
  end_date: string;
  status: "pending" | "accept" | "reject";
}

export default function OwnerBookingPage() {
  const { accessToken, user } = useAuthStore();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch data booking milik owner
  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get("/books", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setBookings(res.data);
    } catch (err) {
      console.error("Gagal memuat data booking:", err);
      toast.error("Gagal memuat data booking");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Ubah status booking
  const updateStatus = async (id: number, status: "accept" | "reject") => {
    try {
      await api.put(
        `/books/${id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      toast.success(`Booking ${status === "accept" ? "diterima" : "ditolak"}`);
      fetchBookings();
    } catch (err) {
      console.error("Gagal mengubah status:", err);
      toast.error("Gagal mengubah status booking");
    }
  };

  useEffect(() => {
    if (accessToken) fetchBookings();
  }, [accessToken]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-500">
        Memuat data booking...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-green-600 mb-6">
        Daftar Booking Kos Anda 📅
      </h1>

      {bookings.length === 0 ? (
        <p className="text-gray-500">Belum ada booking saat ini.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white shadow rounded-xl overflow-hidden">
            <thead className="bg-green-600 text-white">
              <tr>
                <th className="px-6 py-3 text-left">Penyewa</th>
                <th className="px-6 py-3 text-left">Kos</th>
                <th className="px-6 py-3 text-left">Tanggal</th>
                <th className="px-6 py-3 text-center">Status</th>
                <th className="px-6 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-3">
                    <div className="font-medium text-gray-800">
                      {b.user?.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {b.user?.email}
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="font-medium text-gray-800">
                      {b.kos?.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {b.kos?.address}
                    </div>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-700">
                    {b.start_date} → {b.end_date}
                  </td>
                  <td className="px-6 py-3 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        b.status === "accept"
                          ? "bg-green-100 text-green-700"
                          : b.status === "reject"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {b.status === "pending"
                        ? "Menunggu"
                        : b.status === "accept"
                        ? "Diterima"
                        : "Ditolak"}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-center">
                    {b.status === "pending" ? (
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => updateStatus(b.id, "accept")}
                          className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg"
                        >
                          Terima
                        </button>
                        <button
                          onClick={() => updateStatus(b.id, "reject")}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg"
                        >
                          Tolak
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">
                        Tidak ada aksi
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
