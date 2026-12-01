import api from "./api";

export const getPendingRiders = () => api.get("/admin/riders/pending");
export const updateRiderApproval = (riderId, status) =>
  api.patch(`/admin/riders/${riderId}/approval`, { status });

export const getSettings = () => api.get("/admin/settings");
export const updateCommissionRate = (commissionRate) =>
  api.patch("/admin/settings/commission", { commissionRate });

export const getApprovedRiders = () =>
  api.get("/admin/riders/approved");
export const getRejectedRiders = () =>
  api.get("/admin/riders/rejected");