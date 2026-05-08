const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body.error) msg = body.error;
    } catch { /* ignore */ }
    throw new Error(msg);
  }
  return res.json();
}

export const api = {
  // Spaces
  listSpaces: () => request('/spaces'),
  getSpace: (id) => request(`/spaces/${id}`),
  getAvailability: (spaceId, date) =>
    request(`/availability?spaceId=${spaceId}&date=${date}`),

  // Auth
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  signup: (data) =>
    request('/auth/signup', { method: 'POST', body: JSON.stringify(data) }),

  // Bookings
  listBookings: (userId) =>
    request(`/bookings${userId ? `?userId=${userId}` : ''}`),
  createBooking: (data) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(data) }),
  cancelBooking: (id) =>
    request(`/bookings/${id}/cancel`, { method: 'PATCH' }),

  // Analytics
  getAnalytics: () => request('/analytics'),
  getForecast: (horizon = 24) => request(`/analytics/forecast?horizon=${horizon}`),
  getAllocations: () => request('/analytics/allocations'),
};
