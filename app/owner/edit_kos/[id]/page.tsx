"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/axios";

export default function EditKosPage() {
  const { id } = useParams();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    address: "",
    price_per_month: "",
    gender: "all",
    total_rooms: "",
    available_rooms: "",
  });
  const [images, setImages] = useState<any[]>([]);
  const [fasilitas, setFasilitas] = useState<any[]>([]);
  const [newFacility, setNewFacility] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [kosRes, imgRes, fasRes] = await Promise.all([
        api.get(`/kos/${id}`),
        api.get(`/kos/${id}/images`),
        api.get(`/kos/${id}/fasilitas`),
      ]);
      setForm(kosRes.data);
      setImages(imgRes.data.data || []);
      setFasilitas(fasRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put(`/kos/${id}`, form);
      alert("Data kos berhasil diperbarui");
      router.push("/owner/daftar_kos");
    } catch {
      alert("Gagal memperbarui kos");
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    await api.post(`/kos/${id}/images`, formData);
    fetchData();
  };

  const handleDeleteImage = async (imgId: number) => {
    await api.delete(`/images/${imgId}`);
    fetchData();
  };

  const handleAddFacility = async () => {
    if (!newFacility.trim()) return;
    await api.post("/fasilitas", { kos_id: id, facility: newFacility });
    setNewFacility("");
    fetchData();
  };

  const handleDeleteFacility = async (fid: number) => {
    await api.delete(`/fasilitas/${fid}`);
    fetchData();
  };

  if (loading) return <p>Memuat...</p>;

  return (
    <main className="p-8 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-green-600 mb-6">Edit Kos</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 mb-10">
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Nama kos"
          className="border rounded-lg px-4 py-2"
          required
        />
        <input
          name="address"
          value={form.address}
          onChange={handleChange}
          placeholder="Alamat"
          className="border rounded-lg px-4 py-2"
          required
        />
        <input
          name="price_per_month"
          type="number"
          value={form.price_per_month}
          onChange={handleChange}
          placeholder="Harga per bulan"
          className="border rounded-lg px-4 py-2"
          required
        />
        <select
          name="gender"
          value={form.gender}
          onChange={handleChange}
          className="border rounded-lg px-4 py-2"
        >
          <option value="male">Laki-laki</option>
          <option value="famale">Perempuan</option>
          <option value="all">Campur</option>
        </select>
        <input
          name="total_rooms"
          type="number"
          value={form.total_rooms}
          onChange={handleChange}
          placeholder="Total kamar"
          className="border rounded-lg px-4 py-2"
          required
        />
        <input
          name="available_rooms"
          type="number"
          value={form.available_rooms}
          onChange={handleChange}
          placeholder="Kamar tersedia"
          className="border rounded-lg px-4 py-2"
          required
        />

        <button
          type="submit"
          className="bg-green-500 text-white py-2 rounded hover:bg-green-600"
        >
          Simpan Perubahan
        </button>
      </form>

      {/* === Kelola Gambar === */}
      <section className="mb-10">
        <h3 className="text-lg font-semibold mb-2">Gambar Kos</h3>
        <input type="file" onChange={handleUpload} />
        <div className="grid grid-cols-3 gap-3 mt-4">
          {images.map((img) => (
            <div key={img.id} className="relative">
              <img src={img.url} className="rounded-lg w-full h-32 object-cover" />
              <button
                onClick={() => handleDeleteImage(img.id)}
                className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* === Kelola Fasilitas === */}
      <section>
        <h3 className="text-lg font-semibold mb-2">Fasilitas</h3>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            placeholder="Tambah fasilitas baru"
            value={newFacility}
            onChange={(e) => setNewFacility(e.target.value)}
            className="border rounded-lg px-3 py-2 flex-grow"
          />
          <button
            onClick={handleAddFacility}
            className="bg-green-500 text-white px-4 py-2 rounded"
          >
            Tambah
          </button>
        </div>
        <ul className="list-disc pl-5">
          {fasilitas.map((f) => (
            <li key={f.id} className="flex justify-between items-center">
              {f.facility}
              <button
                onClick={() => handleDeleteFacility(f.id)}
                className="text-red-600 hover:underline text-sm"
              >
                Hapus
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
