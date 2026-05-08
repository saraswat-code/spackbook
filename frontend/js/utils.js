export function formatDate(iso) {
  // Parse YYYY-MM-DD as a local date — `new Date('2026-05-09')` is parsed
  // as UTC midnight, which displays as the previous day in any timezone
  // west of UTC.
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  const d = m
    ? new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10))
    : new Date(iso);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatHour(h) {
  const hour = parseInt(h, 10);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const display = hour % 12 || 12;
  return `${display}:00 ${suffix}`;
}

export function initials(firstName = '', lastName = '') {
  return (firstName.charAt(0) + (lastName.charAt(0) || '')).toUpperCase() || 'GU';
}

export function escapeHtml(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
