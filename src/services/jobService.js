import { api } from "./api";

export const jobService = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/jobs${query ? `?${query}` : ""}`);
  },
  get: (id) => api.get(`/jobs/${id}`),
  related: (id) => api.get(`/jobs/${id}/related`),
};
