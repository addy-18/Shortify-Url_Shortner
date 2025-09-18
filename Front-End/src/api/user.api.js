// src/api/user.api.js
import axiosInstance from '../utils/axiosInstance';

/**
 * Register - server should set HttpOnly refresh cookie
 * body: { name, email, password }
 */
export const register = (payload) =>
  axiosInstance
    .post('/auth/register', payload, { withCredentials: true })
    .then((res) => res.data);

/**
 * Login - server sets refresh cookie & returns accessToken
 * body: { email, password }
 */
export const login = (payload) =>
  axiosInstance
    .post('/auth/login', payload, { withCredentials: true })
    .then((res) => res.data);

/**
 * Refresh - silent refresh call (used by axiosInstance but can be used directly too)
 * No body; cookie sent automatically via withCredentials
 */
export const refresh = () =>
  axiosInstance
    .post('/auth/refresh', {}, { withCredentials: true })
    .then((res) => res.data);

/**
 * Logout - protected endpoint that clears refresh cookie server-side
 */
export const logout = () =>
  axiosInstance
    .post('/auth/logout', {}, { withCredentials: true })
    .then((res) => res.data);

/**
 * getCurrentUser - OPTIONAL: if you implement GET /api/auth/me on server
 */
export const getCurrentUser = () =>
  axiosInstance.get('/auth/me').then((res) => res.data);
