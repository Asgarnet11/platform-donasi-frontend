import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
});

// Interceptor untuk Menambahkan Token JWT ke Setiap Request
api.interceptors.request.use(
  (config) => {
    // Ambil token dari state management atau local storage
    // Kita akan implementasikan ini di langkah selanjutnya
    const token = localStorage.getItem("jwt_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
