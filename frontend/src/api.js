import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_BASE });

export const getOrders = (params = {}) => api.get("/orders", { params }).then((r) => r.data);
export const getOrder = (orderId) => api.get(`/orders/${orderId}`).then((r) => r.data);
export const getEscalations = () => api.get("/orders/escalations/queue").then((r) => r.data);
export const resolveOrder = (orderId, body) => api.patch(`/orders/${orderId}/resolve`, body).then((r) => r.data);
export const seedOrders = (count) => api.post("/orders/seed", { count }).then((r) => r.data);
export const runAgentCycle = () => api.post("/agent/run").then((r) => r.data);
export const getStats = () => api.get("/stats").then((r) => r.data);

export default api;
