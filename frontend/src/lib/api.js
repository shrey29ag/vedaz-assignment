import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export const getExperts = (params) => api.get('/experts', { params }).then(res => res.data);
export const getExpertById = (id) => api.get(`/experts/${id}`).then(res => res.data);

export const createBooking = (data) => api.post('/bookings', data).then(res => res.data);
export const getBookingsByEmail = (email) => api.get('/bookings', { params: { email } }).then(res => res.data);
export const updateBookingStatus = (id, status) => api.patch(`/bookings/${id}/status`, { status }).then(res => res.data);

export default api;
