import axios from "axios";

const api = "http://localhost:5000";

// Create an axios instance
const axiosInstance = axios.create({
  baseURL: api,
  withCredentials: true,
});

// Add a request interceptor to attach token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authApi = {
  login: (data) => axiosInstance.post("/api/auth/login", data),
  register: (data) => axiosInstance.post("/api/auth/register", data),
};

export const sessionApi = {
  getSessions: () => axiosInstance.get("/api/sessions/sessions"),
  createSession: (data) => axiosInstance.post("/api/sessions/mysessions/publish", data),
  saveDraft: (data) => axiosInstance.post("/api/sessions/mysessions/save-draft", data),
  updateSession: (id, data) => axiosInstance.put(`/api/sessions/mysessions/${id}`, data),
  deleteSession: (id) => axiosInstance.delete(`/api/sessions/mysessions/${id}`),
  getSessionById: (id) => axiosInstance.get(`/api/sessions/${id}`),
};
