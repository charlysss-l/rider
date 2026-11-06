import api from "./api";

export const getMyProfile = () => api.get("/rider/me");
export const submitDocuments = (data) => api.put("/rider/documents", data);
export const getMyRiderProfile = () => api.get("/rider/me");
export const toggleOnlineStatus = (isOnline) =>
  api.patch("/rider/online-status", { isOnline });