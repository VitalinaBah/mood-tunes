import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem("token");
      // Dispatch a custom event so AuthContext/app can react without a hard reload
      window.dispatchEvent(new CustomEvent("auth:expired"));
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (email, password) => api.post("/auth/login", { email, password }),
  register: (name, email, password) => api.post("/auth/register", { name, email, password }),
  getMe: () => api.get("/auth/me"),
};

export const moodAPI = {
  createSession: (mood, intensity) => api.post("/mood", { mood, intensity }),
  getHistory: () => api.get("/mood/history"),
  deleteSession: (id) => api.delete(`/mood/${id}`),
};

export const recommendationsAPI = {
  getByMood: (mood, page = 1) => api.get(`/recommendations/${mood}`, { params: { page } }),
};

export const reactionsAPI = {
  addReaction: (data) => api.post("/reactions", data),
  getLiked: () => api.get("/reactions/liked"),
  deleteReaction: (id) => api.delete(`/reactions/${id}`),
};

export default api;
