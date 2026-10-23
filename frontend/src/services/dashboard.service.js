import api from "./api";

export const getDashboardStats = () => api.get("/admin/dashboard/stats");
export const getDashboardRevenue = () => api.get("/admin/dashboard/revenue");
export const getDashboardRides = () => api.get("/admin/dashboard/rides");
