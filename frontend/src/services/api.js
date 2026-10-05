import axios from "axios";
import { getVisitorSessionId } from "./visitorSession";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
} );

// ============================================
// ADD ACCESS TOKEN TO PROTECTED REQUESTS
// ============================================
api.interceptors.request.use(
  (config) => {
    const accessToken =
      localStorage.getItem("accessToken");

    const visitorId = getVisitorSessionId();
    if (visitorId) config.headers["X-Visitor-Id"] = visitorId;

    if (accessToken) {
      config.headers.Authorization =
        `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:logout"));
    }

    return Promise.reject(error);
  }
);

export default api;