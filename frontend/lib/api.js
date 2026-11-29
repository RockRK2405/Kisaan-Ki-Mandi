import axios from "axios";
import { Platform } from "react-native";

function resolveBaseURL() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.endsWith("/") ? fromEnv : `${fromEnv}/`;
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const { hostname, port } = window.location;
    const isLocal = hostname === "localhost" || hostname === "127.0.0.1";
    // Expo dev server (8081/19006) -> local Django on 8000. Deployed -> same origin.
    if (isLocal && port && port !== "8000") return `http://${hostname}:8000/api/`;
    return "/api/";
  }
  return Platform.OS === "android" ? "http://10.0.2.2:8000/api/" : "http://localhost:8000/api/";
}

export const API_BASE = resolveBaseURL();

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 25000,
  headers: { "Content-Type": "application/json" },
});

let authToken = null;
let unauthorizedHandler = null;

export function setAuthToken(token) {
  authToken = token;
}

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

api.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Token ${authToken}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && authToken && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export const fetcher = (url) => api.get(url).then((res) => res.data);

function firstMessage(value) {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return firstMessage(value[0]);
  if (typeof value === "object") return firstMessage(Object.values(value)[0]);
  return String(value);
}

/** Human readable message from an axios error. */
export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error?.response) {
    return error?.message?.includes("timeout")
      ? "The server took too long to respond. Please try again."
      : "Cannot reach the server. Check your internet connection.";
  }
  const data = error.response.data;
  if (!data || typeof data === "string") return fallback;
  return data.message || firstMessage(data.detail) || firstMessage(data) || fallback;
}

/** Map DRF field errors to { field: message }. */
export function fieldErrors(error) {
  const data = error?.response?.data;
  if (!data || typeof data !== "object") return {};
  const out = {};
  Object.entries(data).forEach(([key, value]) => {
    if (!["detail", "message", "status"].includes(key)) out[key] = firstMessage(value);
  });
  return out;
}
