import api from "./api";

export const submitDocuments = (data) => api.put("/rider/documents", data);
export const getMyRiderProfile = () => api.get("/rider/me");
