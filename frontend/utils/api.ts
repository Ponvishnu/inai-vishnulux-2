import axios from 'axios';
import Constants from 'expo-constants';

const API_BASE_URL = Constants.expoConfig?.extra?.backendUrl || process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

export const authAPI = {
  verifyEmail: (email: string) => api.post('/api/auth/verify-email', { email }),
  verifyOTP: (email: string, otp: string) => api.post('/api/auth/verify-otp', { email, otp }),
  verifyMobile: (email: string, mobile: string, country_code: string) => 
    api.post('/api/auth/verify-mobile', { email, mobile, country_code }),
  createProfile: (data: any) => api.post('/api/auth/create-profile', data),
};

export const uploadAPI = {
  uploadPhoto: (formData: FormData) => 
    api.post('/api/upload/profile-photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
};

export const partnerAPI = {
  connect: (user_id: string, partner_code: string) => 
    api.post('/api/partner/connect', { user_id, partner_code }),
};

export const userAPI = {
  getProfile: (user_id: string) => api.get(`/api/user/${user_id}`),
  getCountdown: (user_id: string) => api.get(`/api/countdown/${user_id}`),
};

export const todoAPI = {
  create: (data: any) => api.post('/api/todos/create', data),
  getAll: (user_id: string) => api.get(`/api/todos/${user_id}`),
};

export const eventAPI = {
  updateCountdown: (data: any) => api.post('/api/events/update-countdown', data),
};

export default api;
