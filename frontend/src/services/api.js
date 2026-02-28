import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

// Helper to get auth header
const getAuthHeader = () => {
  const user = JSON.parse(localStorage.getItem('eventsphere_user'));
  if (user && user.token) {
    return { Authorization: `Bearer ${user.token}` };
  }
  return {};
};

const api = axios.create({
  baseURL: API_URL,
});

// Add auth token to every request automatically
api.interceptors.request.use((config) => {
  const authHeader = getAuthHeader();
  if (authHeader.Authorization) {
    config.headers.Authorization = authHeader.Authorization;
  }
  return config;
});

export const eventService = {
  getEvents: async () => {
    const response = await api.get('/events');
    return response.data;
  },
  getEvent: async (id) => {
    const response = await api.get(`/events/${id}`);
    return response.data;
  },
  createEvent: async (eventData) => {
    const response = await api.post('/events', eventData);
    return response.data;
  },
  updateEvent: async (id, eventData) => {
    const response = await api.put(`/events/${id}`, eventData);
    return response.data;
  },
  deleteEvent: async (id) => {
    const response = await api.delete(`/events/${id}`);
    return response.data;
  },
  registerForEvent: async (id, registrationData) => {
    const response = await api.post(`/events/${id}/register`, registrationData);
    return response.data;
  },
  getRegistrations: async (id) => {
    const response = await api.get(`/events/${id}/registrations`);
    return response.data;
  },
  getAllRegistrations: async () => {
    const response = await api.get('/events/registrations/all');
    return response.data;
  }
};
