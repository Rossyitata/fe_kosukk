  "use client";

  import { useEffect, useState } from "react";
  import { useRouter } from "next/navigation";
  import api from "@/lib/axios"; // pastikan pakai file api.js kamu
  import { useAuthStore } from "@/lib/store/AuthStore";
  import { toast } from "react-hot-toast";

  interface Kos {
    id: number;
    name: string;
    address: string;
    price_per_month: number;
    gender: string;
    total_rooms: number;
    available_rooms: number;
    images?: KosImage[];
  }

  interface KosImage {
    id: number;
    kos_id: number;
    file: string;
    url: string;
  }

  export default function DaftarKosOwner() {
    const [kosList, setKosList] = useState<Kos[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedKosId, setSelectedKosId] = useState<number | null>(null);
    const [newImage, setNewImage] = useState<File | null>(null);

    const { accessToken } = useAuthStore();
    const router = useRouter();

    useEffect(() => {
      if (accessToken) {
        api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
        fetchKos();
      }
    }, [accessToken]);

    // 🔹 Ambil semua kos milik owner
    const fetchKos = async () => {
      try {
        setLoading(true);
        const res = await api.get("/kos");
        const allKos: Kos[] = res.data;

        // 🔸 Ambil gambar per kos
        const kosWithImages = await Promise.all(
          allKos.map(async (kos) => {
            const imgRes = await api.get(`/kos/${kos.id}/images`);
            const images = imgRes.data.data || [];
            return { ...kos, images };
          })
        );

        setKosList(kosWithImages);
      } catch (error) {
        console.error("Gagal memuat data kos:", error);
        toast.error("Gagal memuat data kos");
      } finally {
        setLoading(false);
      }
    };

    // 🔹 Upload gambar baru
    const handleUploadImage = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedKosId || !newImage) return toast.error("Pilih gambar dulu!");

      const formData = new FormData();
      formData.append("file", newImage);

      try {
        await api.post(`/kos/${selectedKosId}/images`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Gambar berhasil diupload");
        setNewImage(null);
        fetchKos();
      } catch (error) {
        console.error(error);
        toast.error("Gagal upload gambar");
      }
    };

    // 🔹 Hapus gambar
    const handleDeleteImage = async (imageId: number) => {
      if (!confirm("Yakin ingin menghapus gambar ini?")) return;
      try {
        await api.delete(`/images/${imageId}`);
        toast.success("Gambar berhasil dihapus");
        fetchKos();
      } catch {
        toast.error("Gagal menghapus gambar");
      }
    };

    // 🔹 Hapus kos
    const handleDeleteKos = async (id: number) => {
      if (!confirm("Yakin ingin menghapus kos ini?")) return;
      try {
        await api.delete(`/kos/${id}`);
        toast.success("Kos berhasil dihapus");
        fetchKos();
      } catch {
        toast.error("Gagal menghapus kos");
      }
    };

    return (
      <main className="p-8 bg-gray-50 min-h-screen">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-green-600">Daftar Kos Anda 🏠</h1>
          <button
            onClick={() => router.push("/owner/add_kos")}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
          >
            + Tambah Kos
          </button>
        </div>

        {loading ? (
          <p>Memuat data...</p>
        ) : kosList.length === 0 ? (
          <p>Belum ada kos.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {kosList.map((kos) => (
              <div
                key={kos.id}
                className="border rounded-lg bg-white shadow-sm overflow-hidden"
              >
                {/* Gambar utama */}
                <div className="w-full h-48 bg-gray-200 flex items-center justify-center overflow-hidden">
                  {kos.images && kos.images.length > 0 ? (
                    <img
                      src={kos.images[0].url}
                      alt={kos.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-gray-400">Tidak ada gambar</span>
                  )}
                </div>

                <div className="p-4">
                  <h2 className="text-lg font-semibold text-green-700 mb-1">
                    {kos.name}
                  </h2>
                  <p className="text-gray-600">{kos.address}</p>
                  <p className="font-medium text-gray-800 mt-2">
                    Rp {kos.price_per_month.toLocaleString("id-ID")} / bulan
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Kamar tersedia: {kos.available_rooms} / {kos.total_rooms}
                  </p>

                  <div className="flex gap-2 mt-4">
                    <button
                     onClick={() => router.push(`/owner/edit_kos/${kos.id}`)}
                      className="bg-blue-500 text-white px-3 py-1 rounded-md hover:bg-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteKos(kos.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600"
                    >
                      Hapus
                    </button>
                  </div>

                  {/* Gambar lainnya */}
                  <div className="mt-4">
                    <p className="font-semibold text-gray-700 mb-2">Gambar Kos:</p>
                    <div className="flex flex-wrap gap-2">
                      {kos.images && kos.images.length > 0 ? (
                        kos.images.map((img) => (
                          <div key={img.id} className="relative">
                            <img
                              src={img.url}
                              className="w-20 h-20 object-cover rounded-md border"
                            />
                            <button
                              onClick={() => handleDeleteImage(img.id)}
                              className="absolute top-1 right-1 bg-red-600 text-white text-xs px-1 rounded"
                            >
                              ✕
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-400 text-sm">
                          Belum ada gambar
                        </p>
                      )}
                    </div>

                    {/* Upload gambar baru */}
                    <form onSubmit={handleUploadImage} className="mt-3 flex gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          setNewImage(e.target.files ? e.target.files[0] : null)
                        }
                        className="text-sm"
                      />
                      <button
                        type="submit"
                        onClick={() => setSelectedKosId(kos.id)}
                        className="bg-green-500 text-white px-3 py-1 rounded-md text-sm"
                      >
                        Upload
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    );
  }
