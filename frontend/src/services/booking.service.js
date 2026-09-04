import api from "./api";

export const createBooking = (data) => api.post("/bookings", data);
export const getPendingBookings = () => api.get("/bookings/pending");
export const getMyBookings = () => api.get("/bookings/mine");
