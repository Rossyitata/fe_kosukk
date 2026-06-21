"use client";
import { useEffect, useState } from "react";
import api from "@/lib/axios"; // pastikan pakai api.js di atas

interface User { id: number; name: string; }
interface Review { id: number; user: User; comment: string; reply?: string; kos_id: number; }
interface Kos { id: number; name: string; }

export default function OwnerReviewPage() {
  const [kosList, setKosList] = useState<Kos[]>([]);
  const [selectedKos, setSelectedKos] = useState<number | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [replyText, setReplyText] = useState<Record<number, string>>({});

  // Ambil daftar kos milik owner
  useEffect(() => {
    const fetchKos = async () => {
      try {
        const res = await api.get("/kos");
        setKosList(res.data);
      } catch (err: any) {
        console.error("Gagal mengambil daftar kos:", err);
      }
    };
    fetchKos();
  }, []);

  // Ambil review berdasarkan kos yang dipilih
  useEffect(() => {
    if (!selectedKos) return;
    const fetchReviews = async () => {
      try {
        const res = await api.get(`/kos/${selectedKos}/reviews`);
        setReviews(res.data);
      } catch (err: any) {
        const status = err?.response?.status;
        if (status === 401) {
          window.location.href = "/login";
        } else {
          console.error("Gagal mengambil review:", err);
        }
      }
    };
    fetchReviews();
  }, [selectedKos]);

  // Kirim balasan review (owner)
  const handleReply = async (reviewId: number) => {
    try {
      await api.put(`/reviews/${reviewId}/reply`, { reply: replyText[reviewId] });
      alert("Balasan berhasil dikirim ✅");
      // refresh review
      if (selectedKos) {
        const res = await api.get(`/kos/${selectedKos}/reviews`);
        setReviews(res.data);
      }
    } catch (err: any) {
      console.error("Gagal mengirim balasan:", err);
      alert("Gagal mengirim balasan 😢");
    }
  };

  // Hapus review (owner)
  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm("Yakin ingin menghapus review ini?")) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      alert("Review berhasil dihapus ✅");
      // refresh review list
      if (selectedKos) {
        const res = await api.get(`/kos/${selectedKos}/reviews`);
        setReviews(res.data);
      }
    } catch (err: any) {
      console.error("Gagal hapus review:", err);
      alert("Gagal hapus review 😢");
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6 text-center text-green-700">
        Review Kos Kamu 🏠
      </h1>

      {/* Pilihan kos */}
      <div className="mb-6">
        <label className="block font-semibold mb-2">Pilih Kos:</label>
        <select
          className="border rounded-md p-2 w-full"
          value={selectedKos ?? ""}
          onChange={(e) => setSelectedKos(Number(e.target.value))}
        >
          <option value="">-- Pilih Kos --</option>
          {kosList.map((kos) => (
            <option key={kos.id} value={kos.id}>{kos.name}</option>
          ))}
        </select>
      </div>

      {/* Daftar review */}
      {selectedKos && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-gray-500 text-center">Belum ada review untuk kos ini.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="border p-4 rounded-lg bg-white shadow-sm space-y-2">
                <p className="font-semibold text-green-700">{r.user?.name || "Anonim"}</p>
                <p className="text-gray-700">{r.comment}</p>

                {r.reply ? (
                  <div className="bg-green-50 border-l-4 border-green-600 p-2 rounded">
                    <p className="text-sm text-green-700">
                      <strong>Balasan Anda:</strong> {r.reply}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col mt-2">
                    <textarea
                      className="border rounded-md p-2 w-full"
                      placeholder="Tulis balasan..."
                      value={replyText[r.id] || ""}
                      onChange={(e) =>
                        setReplyText({ ...replyText, [r.id]: e.target.value })
                      }
                    />
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleReply(r.id)}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition"
                      >
                        Kirim Balasan
                      </button>
                      <button
                        onClick={() => handleDeleteReview(r.id)}
                        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
