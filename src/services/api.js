import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081/api";

const client = axios.create({
  baseURL: API_URL,
});

async function request(path, options = {}) {
  const token = localStorage.getItem("fiit_token");
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await client.request({
      url: path,
      method: options.method || "GET",
      data: options.body,
      headers,
    });
    return response.data;
  } catch (error) {
    const data = error.response?.data || {};
    throw new Error(data.message || data.detail || data.error || "Something went wrong.");
  }
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, {
    method: "POST",
    body,
  }),
  put: (path, body) => request(path, { method: "PUT", body }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  delete: (path) => request(path, { method: "DELETE" }),
  download: async (path, filename) => {
    const token = localStorage.getItem("fiit_token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      const response = await client.get(path, {
        headers,
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename || "download";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      throw new Error("Unable to download the requested file.");
    }
  },
};

export { API_URL };
