import api from "./api";

export const getPendingRiders = () => api.get("/admin/riders/pending");
export const updateRiderApproval = (riderId, status) =>
  api.patch(`/admin/riders/${riderId}/approval`, { status });
