import { api } from "./api";
export const enquiryService = { create: (payload) => api.post("/enquiries", payload) };
