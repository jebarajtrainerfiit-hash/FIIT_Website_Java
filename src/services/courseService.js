import { api } from "./api";
export const courseService = {
  list: (params = {}) => api.get(`/courses${new URLSearchParams(params).toString() ? `?${new URLSearchParams(params)}` : ""}`),
  get: (id) => api.get(`/courses/${id}`),
};
