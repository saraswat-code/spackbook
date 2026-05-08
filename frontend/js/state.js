const STORAGE_KEY = 'spacebook.user';

export const state = {
  user: null,
  spaces: [],
  bookings: [],
  analytics: null,
  forecast: null,
  filter: 'all',
  search: '',
};

export function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) state.user = JSON.parse(raw);
  } catch { /* ignore */ }
  return state.user;
}

export function saveSession(user) {
  state.user = user;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearSession() {
  state.user = null;
  localStorage.removeItem(STORAGE_KEY);
}
