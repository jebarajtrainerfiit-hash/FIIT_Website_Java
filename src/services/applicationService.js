import { api } from "./api";

export const applicationService = {
  apply: (payload) => api.post("/applications", payload),
  my: () => api.get("/applications/my"),
  withdraw: (id) => api.patch(`/applications/${id}/withdraw`, {}),
  getResume: (id, filename) => api.download(`/applications/${id}/resume`, filename),
};
