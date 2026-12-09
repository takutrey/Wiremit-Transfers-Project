import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export class ApiError extends Error {
  constructor(message, { status = null, details = [], isNetwork = false } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
    this.isNetwork = isNetwork;
  }
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

const FALLBACK_MESSAGES = {
  400: "The request was invalid.",
  404: "The requested resource was not found.",
  409: "This action conflicts with the current state of the resource.",
  503: "The service is temporarily unavailable.",
};

// Backend error envelope: { success:false, message, statusCode, details?:[{field,message}] }
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      const message =
        data?.message ||
        FALLBACK_MESSAGES[status] ||
        (status >= 500 ? "The server encountered an error. Please try again." : "Request failed.");
      return Promise.reject(
        new ApiError(message, { status, details: Array.isArray(data?.details) ? data.details : [] }),
      );
    }
    if (error.code === "ECONNABORTED") {
      return Promise.reject(new ApiError("The request timed out. Please try again.", { isNetwork: true }));
    }
    return Promise.reject(
      new ApiError("Unable to reach the Wiremit API. Check your connection and that the backend is running.", {
        isNetwork: true,
      }),
    );
  },
);
