import { api } from "./api";

export const settingsService = {
  get: () => api.get("/settings"),
  update: (payload) => api.put("/settings", payload),
};
