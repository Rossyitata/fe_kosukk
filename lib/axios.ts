import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
});

// 🔹 Tambahkan token otomatis dari auth-storage
api.interceptors.request.use((config) => {
  const authData = localStorage.getItem("auth-storage");
  if (authData) {
    try {
      const parsed = JSON.parse(authData);
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    } catch (err) {
      console.error("Gagal parse auth-storage:", err);
    }
  }
  return config;
});

// 🔹 Refresh token otomatis kalau expired
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    const status = error?.response?.status;
    const message = error?.response?.data?.message;

    if (status === 401 && message === "Token has expired" && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshRes = await api.post("/refresh");
        const newToken = refreshRes.data.access_token;

        // update auth-storage
        const authData = JSON.parse(localStorage.getItem("auth-storage") || "{}");
        localStorage.setItem(
          "auth-storage",
          JSON.stringify({ ...authData, token: newToken })
        );

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.error("Gagal refresh token:", refreshError);
        localStorage.removeItem("auth-storage");
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
