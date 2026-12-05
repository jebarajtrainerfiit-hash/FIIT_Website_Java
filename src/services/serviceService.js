import { api } from "./api";
export const serviceService = {
  list: (params = {}) => api.get(`/services${new URLSearchParams(params).toString() ? `?${new URLSearchParams(params)}` : ""}`),
  get: (id) => api.get(`/services/${id}`),
};
