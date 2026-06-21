"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import Link from "next/link";
import { useRoleRedirect } from "@/lib/hooks/useRoleRedirect";
import { useRouter } from "next/navigation";

interface Kos {
  id: number;
  name: string;
  address: string;
  price_per_month: number;
  gender: string;
  available_rooms: number;
  total_rooms: number;
}

interface Image {
  id: number;
  kos_id: number;
  url: string;
}

interface Fasilitas {
  id: number;
  kos_id: number;
  facility: string;
}

export default function DaftarKosUser() {
  useRoleRedirect("society");

  const router = useRouter();
  const [kosList, setKosList] = useState<Kos[]>([]);
  const [images, setImages] = useState<Record<number, string[]>>({});
  const [fasilitas, setFasilitas] = useState<Record<number, string[]>>({});
  const [loading, setLoading] = useState(true);

  // Booking modal
  const [showModal, setShowModal] = useState(false);
  const [selectedKos, setSelectedKos] = useState<number | null>(null);
  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");

  useEffect(() => {
    const fetchKosData = async () => {
      try {
        const kosRes = await api.get("/kos");
        setKosList(kosRes.data);

        const imagePromises = kosRes.data.map(async (kos: Kos) => {
          const imgRes = await api
            .get(`/kos/${kos.id}/images`)
            .catch(() => ({ data: { data: [] } }));
          return {
            id: kos.id,
            images: imgRes.data.data.map((i: Image) => i.url),
          };
        });

        const fasilitasPromises = kosRes.data.map(async (kos: Kos) => {
          const fasRes = await api
            .get(`/kos/${kos.id}/fasilitas`)
            .catch(() => ({ data: [] }));
          return {
            id: kos.id,
            fasilitas: fasRes.data.map((f: Fasilitas) => f.facility),
          };
        });

        const imgResults = await Promise.all(imagePromises);
        const fasResults = await Promise.all(fasilitasPromises);

        const imgObj: Record<number, string[]> = {};
        const fasObj: Record<number, string[]> = {};

        imgResults.forEach((r) => (imgObj[r.id] = r.images));
        fasResults.forEach((r) => (fasObj[r.id] = r.fasilitas));

        setImages(imgObj);
        setFasilitas(fasObj);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchKosData();
  }, []);

  const openBookingModal = (id: number) => {
    setSelectedKos(id);
    setShowModal(true);
  };

  // ✅ FIX BOOKING
  const submitBooking = async () => {
    if (!selectedKos) {
      alert("Pilih kos dulu");
      return;
    }

    if (!checkin || !checkout) {
      alert("Tanggal tidak boleh kosong");
      return;
    }

    try {
      console.log("MULAI BOOKING...");

      const res = await api.post("/books", {
        kos_id: selectedKos,
        start_date: checkin,
        end_date: checkout,
      });

      console.log("BOOKING SUCCESS:", res.data);

      setCheckin("");
      setCheckout("");

      router.push("/society/booking");
    } catch (err: any) {
      console.log("FULL BOOKING ERROR:", err);

      if (err.response) {
        console.log("BACKEND ERROR:", err.response.data);
        alert("Booking gagal: " + (err.response.data.message || JSON.stringify(err.response.data)));
        return;
      }

      if (err.request) {
        alert("Server tidak merespon, cek backend kamu");
        return;
      }

      alert("Error: " + err.message);
    }
  };

  if (loading) {
    return (
      <p className="text-center mt-10 text-gray-500 text-lg">
        Loading data kos...
      </p>
    );
  }

  return (
    <main className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Daftar Kos</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {kosList.map((kos) => (
          <div
            key={kos.id}
            className="flex flex-col bg-white shadow rounded-xl p-4 border border-gray-200"
          >
            <h2 className="text-xl font-bold capitalize">{kos.name}</h2>
            <p className="text-gray-600">{kos.address}</p>

            <p className="mt-2 text-green-600 font-semibold">
              Rp {kos.price_per_month.toLocaleString()}/bulan
            </p>

            <p className="text-sm text-gray-500">
              {kos.available_rooms} kamar tersedia
            </p>

            {images[kos.id]?.length > 0 ? (
              <img
                src={images[kos.id][0]}
                alt="Kos Image"
                className="w-full h-40 object-cover rounded-md mt-3"
              />
            ) : (
              <div className="w-full h-40 bg-gray-200 rounded-md mt-3 flex items-center justify-center">
                No Image
              </div>
            )}

            <div className="mt-3 flex-1">
              <p className="font-semibold mb-1">Fasilitas:</p>
              <ul className="text-gray-600 text-sm list-disc ml-5 space-y-1">
                {fasilitas[kos.id]?.length > 0 ? (
                  fasilitas[kos.id].map((f, idx) => <li key={idx}>{f}</li>)
                ) : (
                  <li>Belum ada fasilitas</li>
                )}
              </ul>
            </div>

            <button
              onClick={() => openBookingModal(kos.id)}
              className="bg-blue-500 text-white text-center py-2 rounded-md mt-4 hover:bg-blue-600"
            >
              Booking Sekarang
            </button>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Booking Kos</h2>

            <label className="block mb-2 font-semibold">Tanggal Masuk</label>
            <input
              type="date"
              className="w-full border p-2 rounded mb-4"
              value={checkin}
              onChange={(e) => setCheckin(e.target.value)}
            />

            <label className="block mb-2 font-semibold">Tanggal Keluar</label>
            <input
              type="date"
              className="w-full border p-2 rounded mb-4"
              value={checkout}
              onChange={(e) => setCheckout(e.target.value)}
            />

            <button
              onClick={submitBooking}
              className="bg-green-500 text-white w-full py-2 rounded hover:bg-green-600 mb-2"
            >
              Konfirmasi Booking
            </button>

            <button
              onClick={() => setShowModal(false)}
              className="bg-gray-400 text-white w-full py-2 rounded hover:bg-gray-500"
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
