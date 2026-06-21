"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";

interface Fasilitas {
  id: number;
  facility: string;
}

interface KosImage {
  id: number;
  kos_id: number;
  file: string;
  url: string;
}

interface Kos {
  id: number;
  name: string;
  address: string;
  price_per_month: number;
  gender: "male" | "famale" | "all";
  fasilitas?: Fasilitas[];
  images?: KosImage[];
}

export default function HomePage() {
  const [kosList, setKosList] = useState<Kos[]>([]);
  const [filter, setFilter] = useState<"all" | "male" | "famale" | "allGender">(
    "all"
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKos = async () => {
      try {
        const res = await api.get("/kos");
        const kosData: Kos[] = res.data;

        const detailedData = await Promise.all(
          kosData.map(async (kos) => {
            try {
              // ambil data gambar dan fasilitas
              const [imagesRes, fasilitasRes] = await Promise.all([
                api.get(`/kos/${kos.id}/images`),
                api
                  .get(`/kos/${kos.id}/fasilitas`)
                  .catch((err) => ({ data: { message: "Belum ada fasilitas" } })),
              ]);

              return {
                ...kos,
                images: imagesRes.data.data || [],
                fasilitas:
                  Array.isArray(fasilitasRes.data) &&
                  fasilitasRes.data.length > 0
                    ? fasilitasRes.data
                    : [],
              };
            } catch (err) {
              console.error(`Gagal memuat data untuk kos ${kos.id}:`, err);
              return { ...kos, images: [], fasilitas: [] };
            }
          })
        );

        setKosList(detailedData);
      } catch (err) {
        console.error("Error fetching kos:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchKos();
  }, []);

  // 🔍 filter berdasarkan gender
  const filteredKos =
    filter === "all"
      ? kosList
      : kosList.filter((kos) =>
          filter === "allGender"
            ? kos.gender === "all"
            : kos.gender === filter
        );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-600 text-lg">
        Loading data kos...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="p-8">
        <header className="flex justify-between items-center mb-10">
          <h2 className="text-3xl font-bold text-green-600">
            Cari Kos Idamanmu 🏠
          </h2>

          <select
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            onChange={(e) => setFilter(e.target.value as any)}
          >
            <option value="all">Semua Kos</option>
            <option value="male">Kos Putra</option>
            <option value="famale">Kos Putri</option>
            <option value="allGender">Kos Campur</option>
          </select>
        </header>

        {filteredKos.length === 0 ? (
          <p className="text-center text-gray-500 mt-10">
            Tidak ada kos ditemukan.
          </p>
        ) : (
          <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-6">
            {filteredKos.map((kos) => (
              <div
                key={kos.id}
                className="bg-white rounded-2xl shadow hover:shadow-lg transition p-4"
              >
                {kos.images && kos.images.length > 0 ? (
                  <img
                    src={kos.images[0].url}
                    alt={kos.name}
                    className="w-full h-48 object-cover rounded-xl mb-4"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-200 rounded-xl flex items-center justify-center text-gray-400">
                    Tidak ada gambar
                  </div>
                )}

                <h2 className="text-xl font-semibold text-gray-800 mb-2">
                  {kos.name}
                </h2>
                <p className="text-gray-600 text-sm mb-1">{kos.address}</p>
                <p className="text-green-600 font-medium mb-3">
                  Rp {kos.price_per_month.toLocaleString("id-ID")} / bulan
                </p>

                <div className="flex flex-wrap gap-2">
                  {kos.fasilitas && kos.fasilitas.length > 0 ? (
                    kos.fasilitas.map((f) => (
                      <span
                        key={f.id}
                        className="bg-green-100 text-green-700 px-2 py-1 rounded-lg text-xs"
                      >
                        {f.facility}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-400 text-xs">
                      Belum ada fasilitas
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
