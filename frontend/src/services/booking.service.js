import api from "./api";

export const createBooking = (data) => api.post("/bookings", data);
export const getPendingBookings = () => api.get("/bookings/pending");
export const getMyBookings = () => api.get("/bookings/mine");
export const acceptBooking = (bookingId) => api.patch(`/bookings/${bookingId}/accept`);
export const getMyActiveBooking = () => api.get("/bookings/mine");
export const updatedBookingStatus = (bookingId, status) => api.patch(`/bookings/${bookingId}/status`, { status });