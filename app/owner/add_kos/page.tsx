"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";

export default function TambahKosPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    address: "",
    price_per_month: "",
    gender: "all",
    total_rooms: "",
    available_rooms: "",
  });

  const [fasilitas, setFasilitas] = useState<string[]>([]);
  const [images, setImages] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);

  // ✅ handle input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ handle fasilitas
  const handleFasilitasChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    if (checked) setFasilitas([...fasilitas, value]);
    else setFasilitas(fasilitas.filter((f) => f !== value));
  };

  // ✅ handle upload gambar
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImages(e.target.files);
  };

  // ✅ submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1️⃣ Simpan data kos dulu
      const kosRes = await api.post("/kos", {
        ...form,
        fasilitas: fasilitas.join(","), // opsional jika backend support
      });
      const kosId = kosRes.data.id || kosRes.data.data?.id;

      // 2️⃣ Upload gambar (jika ada)
      if (images && kosId) {
        for (let i = 0; i < images.length; i++) {
          const formData = new FormData();
          formData.append("file", images[i]);
          await api.post(`/kos/${kosId}/images`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
        }
      }

      alert("Kos berhasil ditambahkan!");
      router.push("/owner/daftar_kos");
    } catch (error) {
      console.error("Gagal menambah kos:", error);
      alert("Gagal menambah kos");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="p-8 max-w-2xl mx-auto bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-bold text-green-600 mb-6">Tambah Kos</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          name="name"
          placeholder="Nama Kos"
          value={form.name}
          onChange={handleChange}
          className="border rounded-lg px-4 py-2"
          required
        />

        <input
          name="address"
          placeholder="Alamat"
          value={form.address}
          onChange={handleChange}
          className="border rounded-lg px-4 py-2"
          required
        />

        <input
          name="price_per_month"
          type="number"
          placeholder="Harga per bulan"
          value={form.price_per_month}
          onChange={handleChange}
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
          <option value="female">Perempuan</option>
          <option value="all">Campur</option>
        </select>

        <input
          name="total_rooms"
          type="number"
          placeholder="Total kamar"
          value={form.total_rooms}
          onChange={handleChange}
          className="border rounded-lg px-4 py-2"
          required
        />

        <input
          name="available_rooms"
          type="number"
          placeholder="Kamar tersedia"
          value={form.available_rooms}
          onChange={handleChange}
          className="border rounded-lg px-4 py-2"
          required
        />

        {/* ✅ FASILITAS */}
        <div className="border rounded-lg p-4">
          <label className="block font-semibold mb-2">Fasilitas:</label>
          <div className="grid grid-cols-2 gap-2 text-gray-700">
            {["WiFi", "AC", "Kamar Mandi Dalam", "Dapur", "Parkir", "Laundry"].map((item) => (
              <label key={item} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  value={item}
                  onChange={handleFasilitasChange}
                  checked={fasilitas.includes(item)}
                />
                {item}
              </label>
            ))}
          </div>
        </div>

        {/* ✅ UPLOAD GAMBAR */}
        <div className="border rounded-lg p-4">
          <label className="block font-semibold mb-2">Upload Gambar Kos:</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageChange}
            className="block"
          />
          {images && (
            <div className="grid grid-cols-3 gap-2 mt-3">
              {Array.from(images).map((img, i) => (
                <img
                  key={i}
                  src={URL.createObjectURL(img)}
                  alt={`preview-${i}`}
                  className="w-full h-28 object-cover rounded-lg"
                />
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`${
            loading ? "bg-gray-400" : "bg-green-500 hover:bg-green-600"
          } text-white py-2 rounded-lg transition`}
        >
          {loading ? "Menyimpan..." : "Simpan"}
        </button>
      </form>
    </main>
  );
}
