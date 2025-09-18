// src/utils/axiosInstance.js
import axios from 'axios';
import { setCredentials, logout } from '../slices/authSlice';

// store injection to avoid circular imports
let storeRef = null;
export const injectStore = (store) => {
  storeRef = store;
};

// Helper: determine base URL in a bundler-agnostic way
const getBaseUrl = () => {
  return import.meta.env.VITE_REACT_APP_API_URL + '/api' || 'http://localhost:5000/api';
};

const baseURL = getBaseUrl();

// base URL (note: backend route prefix is /api)

// app axios instance (with interceptors)
const axiosInstance = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // ensures refresh cookie is sent
});

// a separate client for refresh (so refresh requests do not trigger interceptors)
const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
});

// single-refresh control
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  failedQueue = [];
};

// request interceptor: attach access token from injected store
axiosInstance.interceptors.request.use(
  (config) => {
    try {
        console.log("req interceptor called");
        console.log("req headers before", config.headers);
      const token = storeRef?.getState?.().auth?.accessToken;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // ignore if store not ready
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// response interceptor: on 401, attempt single refresh and retry
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.log("first error interceptor called");
    const originalRequest = error?.config;
    console.log("originalRequest", originalRequest);

    // if there's no response or it's not a 401, reject
    if (!error?.response) return Promise.reject(error);

    if (error.response.status === 403 && !originalRequest?._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        // queue the request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(axiosInstance(originalRequest));
            },
            reject,
          });
        });
      }

      isRefreshing = true;

      try {
        // call refresh endpoint; backend must use HttpOnly cookie
        const { data } = await refreshClient.post('/auth/refresh', null, { withCredentials: true });
        const newAccessToken = data?.accessToken;

        if (!newAccessToken) {
          throw new Error('Refresh did not return accessToken');
        }

        // update redux state (keep existing user if refresh doesn't return user)
        if (storeRef?.dispatch) {
          const prevUser = storeRef.getState()?.auth?.user ?? null;
          storeRef.dispatch(setCredentials({ accessToken: newAccessToken, user: prevUser }));
        }

        // update axios default header
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;

        // resolve queued requests
        processQueue(null, newAccessToken);

        // retry original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // refresh failed -> clear queue, logout
        processQueue(refreshError, null);
        try {
          storeRef?.dispatch?.(logout());
        } catch (e) {
          // ignore
        }
        // optionally force redirect to /auth
        if (typeof window !== 'undefined' && window.location.pathname !== '/auth') {
          window.location.href = '/auth';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
