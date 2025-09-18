// src/api/shortUrl.api.js
import axiosInstance from '../utils/axiosInstance';

/**
 * Create Short URL (protected)
 * body: { longUrl, custom? }
 */
export const createShortUrl = (payload) =>
  axiosInstance.post('/links/create', payload).then((res) => res.data);

/**
 * Get link by short code (public)
 * GET /api/links/:shortUrl
 */
export const getLinkByShortUrl = (shortUrl) =>
  axiosInstance.get(`/links/${encodeURIComponent(shortUrl)}`).then((res) => res.data);

/**
 * Get link stats (protected)
 * GET /api/links/stats/:shortUrl?from=...&to=...
 */
export const getLinkStats = (linkId, params = {}) =>
  axiosInstance.get(`/links/stats/${linkId}`, { params }).then((res) => res.data);

/**
 * Optional: get user's links list (if you add GET /api/links)
 */
export const getUserLinks = () =>
  axiosInstance.get('/links/userlinks').then((res) => res.data);
