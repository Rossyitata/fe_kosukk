"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { useRoleRedirect } from "@/lib/hooks/useRoleRedirect";

interface Booking {
  id: number;
  kos: {
    name: string;
    address: string;
  };
  start_date: string;
  end_date: string;
  status: string;
}

export default function BookingList() {
  useRoleRedirect("society");

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        // ✅ FIX: SESUAIKAN DENGAN ROUTE BACKEND
        const res = await api.get("/books");
        setBookings(res.data);
      } catch (error) {
        console.error("Gagal mengambil booking:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  if (loading) {
    return <p className="text-center mt-10">Loading booking...</p>;
  }

  return (
    <main className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Booking Kamu</h1>

      {bookings.length === 0 ? (
        <p className="text-gray-500">Belum ada booking.</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="p-4 bg-white rounded-xl shadow border border-gray-200"
            >
              <h2 className="text-xl font-bold">{b.kos.name}</h2>
              <p className="text-gray-600">{b.kos.address}</p>

              <p className="mt-2">
                <span className="font-semibold">Tanggal mulai:</span>{" "}
                {b.start_date}
              </p>
              <p>
                <span className="font-semibold">Tanggal selesai:</span>{" "}
                {b.end_date}
              </p>

              <p className="mt-2 font-semibold">
                Status:{" "}
                <span
                  className={
                    b.status === "pending"
                      ? "text-yellow-600"
                      : b.status === "accept"
                      ? "text-green-600"
                      : "text-red-600"
                  }
                >
                  {b.status}
                </span>
              </p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
