"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { toast } from "react-hot-toast";

interface Kos {
  id: number;
  name: string;
}

interface User {
  id: number;
  name: string;
}

interface Review {
  id: number;
  user_id: number;
  user: User;
  comment: string;
  created_at: string;
}

export default function ReviewPage() {
  const [kosList, setKosList] = useState<Kos[]>([]);
  const [selectedKos, setSelectedKos] = useState<number | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newComment, setNewComment] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  // 🔹 Ambil user login
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/me");
        setUserId(res.data.id);
      } catch {
        toast.error("Belum login atau token expired");
      }
    };
    fetchUser();
  }, []);

  // 🔹 Ambil semua kos
  useEffect(() => {
    const fetchKos = async () => {
      try {
        const res = await api.get("/kos");
        setKosList(res.data);
      } catch {
        toast.error("Gagal ambil daftar kos");
      }
    };
    fetchKos();
  }, []);

  // 🔹 Ambil review berdasarkan kos yang dipilih
  useEffect(() => {
    if (!selectedKos) return;
    const fetchReviews = async () => {
      try {
        const res = await api.get(`/kos/${selectedKos}/reviews`);
        setReviews(res.data);
      } catch {
        toast.error("Gagal ambil review");
      }
    };
    fetchReviews();
  }, [selectedKos]);

  // 🔹 Tambah review
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKos) return toast.error("Pilih kos dulu");
    if (!newComment.trim()) return;

    try {
      await api.post(`/kos/${selectedKos}/reviews`, { comment: newComment });
      toast.success("Review ditambahkan!");
      setNewComment("");
      const res = await api.get(`/kos/${selectedKos}/reviews`);
      setReviews(res.data);
    } catch {
      toast.error("Gagal menambah review");
    }
  };

  // 🔹 Update review
  const handleUpdate = async (id: number) => {
    try {
      await api.put(`/reviews/${id}`, { comment: newComment });
      toast.success("Review diupdate!");
      setEditingId(null);
      setNewComment("");
      const res = await api.get(`/kos/${selectedKos}/reviews`);
      setReviews(res.data);
    } catch {
      toast.error("Gagal update review");
    }
  };

  // 🔹 Hapus review
  const handleDelete = async (id: number) => {
    if (!confirm("Yakin mau hapus review ini?")) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success("Review dihapus!");
      setReviews(reviews.filter((r) => r.id !== id));
    } catch {
      toast.error("Gagal hapus review");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4 text-green-700">
        Review Kos 📝
      </h1>

      {/* 🔸 Pilih Kos */}
      <div className="mb-6">
        <label className="font-medium text-gray-700">Pilih kos:</label>
        <select
          value={selectedKos ?? ""}
          onChange={(e) => setSelectedKos(Number(e.target.value))}
          className="ml-2 p-2 border rounded-md"
        >
          <option value="">-- Pilih Kos --</option>
          {kosList.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
            </option>
          ))}
        </select>
      </div>

      {selectedKos && (
        <>
          {/* 🔸 Form Tambah Review */}
          <form onSubmit={handleAdd} className="mb-6">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Tulis review kamu..."
              className="w-full p-2 border rounded-md"
            />
            <button
              type="submit"
              className="mt-2 px-4 py-2 bg-green-600 text-white rounded-md"
            >
              Kirim
            </button>
          </form>

          {/* 🔸 Daftar Review */}
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-gray-500 text-center">
                Belum ada review untuk kos ini 😢
              </p>
            ) : (
              reviews.map((r) => (
                <div
                  key={r.id}
                  className="bg-white p-4 border rounded-lg shadow-sm relative"
                >
                  <p className="font-semibold text-green-700">
                    {r.user?.name || "Anonim"}
                  </p>

                  {editingId === r.id ? (
                    <>
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="w-full p-2 border rounded-md mt-2"
                      />
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleUpdate(r.id)}
                          className="bg-green-600 text-white px-3 py-1 rounded-md"
                        >
                          Simpan
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null);
                            setNewComment("");
                          }}
                          className="bg-gray-400 text-white px-3 py-1 rounded-md"
                        >
                          Batal
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-gray-700 mt-1">{r.comment}</p>
                  )}

                  <p className="text-xs text-gray-400">
                    {new Date(r.created_at).toLocaleString("id-ID")}
                  </p>

                  {r.user_id === userId && editingId !== r.id && (
                    <div className="absolute top-2 right-2 flex gap-2">
                      <button
                        onClick={() => {
                          setEditingId(r.id);
                          setNewComment(r.comment);
                        }}
                        className="text-blue-600 text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="text-red-600 text-sm"
                      >
                        Hapus
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
