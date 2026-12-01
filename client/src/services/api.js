import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export const saveSession = ({ token, user }) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const isLoggedIn = () => Boolean(localStorage.getItem("token"));

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Expired or invalid token: clear the session and go back to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthForm = /\/auth\/(login|register)/.test(error.config?.url || "");
    if (error.response?.status === 401 && !isAuthForm) {
      clearSession();
      window.location.assign("/");
    }
    return Promise.reject(error);
  }
);

export const loginUser = (data) => api.post("/auth/login", data);
export const registerUser = (data) => api.post("/auth/register", data);
export const getMe = () => api.get("/auth/me");

export const getReadings = (params) => api.get("/readings", { params });
export const getReading = (id) => api.get(`/readings/${id}`);
export const addReading = (data) => api.post("/readings", data);
export const updateReading = (id, data) => api.put(`/readings/${id}`, data);
export const deleteReading = (id) => api.delete(`/readings/${id}`);

// type: "daily" | "month-to-date" | "monthly" (monthly = whole previous month)
export const getReport = (type, date) => api.get(`/reports/${type}`, { params: { date } });

export const errorMessage = (error) =>
  error.response?.data?.message || "Cannot reach the server. Please try again.";

// Local YYYY-MM-DD. toISOString() would give yesterday in India before 5:30 AM.
export const today = () => new Date().toLocaleDateString("en-CA");

export const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default api;
