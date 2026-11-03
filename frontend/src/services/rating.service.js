import api from "./api";

export const submitRating = (data) => api.post("/ratings", data);
