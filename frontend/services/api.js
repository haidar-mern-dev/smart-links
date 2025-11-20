import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response &&
      (error.response.status === 401 || error.response.status === 403) &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        // Call frontend refresh proxy which will rotate cookies on success
        // Use `include` so cookies are sent for cross-origin requests (frontend -> backend)
        const refreshResp = await fetch(`${API_URL}/auth/refresh-token`, {
          method: "POST",
          credentials: "include",
        });

        if (refreshResp.ok) {
          // retry the original axios request (cookies are now refreshed)
          return api(originalRequest);
        }
      } catch (err) {
        // fallthrough to redirect to login
        console.error("Refresh attempt failed", err);
      }

      // if refresh failed, redirect to login (client-side)
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  signup: (data) => api.post("/auth/signup", data),
  login: (data) => api.post("/auth/login", data),
};

// Sites API
export const sitesAPI = {
  getAll: (params) => api.get("/sites", { params }),
  getById: (id) => api.get(`/sites/${id}`),
  create: (data) => api.post("/sites", data),
  update: (id, data) => api.put(`/sites/${id}`, data),
  delete: (id) => api.delete(`/sites/${id}`),
};

// AI API
export const aiAPI = {
  generateDescription: (data) => api.post("/ai/generate-description", data),
};

export default api;
