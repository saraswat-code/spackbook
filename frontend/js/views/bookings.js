import { api } from '../api.js';
import { state } from '../state.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { formatDate, escapeHtml } from '../utils.js';

let pendingCancelId = null;

export async function refreshBookings(userId) {
  try {
    const { bookings } = await api.listBookings(userId);
    state.bookings = bookings;
    render();
    updateBadge();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function updateBadge() {
  const active = state.bookings.filter((b) => b.status === 'CONFIRMED').length;
  const badge = document.getElementById('bookingBadge');
  badge.hidden = active === 0;
  badge.textContent = active;
}

function render() {
  const list = document.getElementById('bookingsList');
  const stats = document.getElementById('myStats');
  const total = state.bookings.length;
  const active = state.bookings.filter((b) => b.status === 'CONFIRMED').length;
  const cancelled = state.bookings.filter((b) => b.status === 'CANCELLED').length;

  stats.innerHTML = `
    <div class="stat-card"><div class="label">Total</div><div class="value">${total}</div></div>
    <div class="stat-card"><div class="label">Active</div><div class="value">${active}</div></div>
    <div class="stat-card"><div class="label">Cancelled</div><div class="value">${cancelled}</div></div>
  `;

  if (!total) {
    list.innerHTML = `
      <div class="empty-state">
        <i class="ti ti-ticket-off" style="font-size:36px;color:var(--muted)"></i>
        <p>No bookings yet. Browse spaces to make your first reservation.</p>
      </div>`;
    return;
  }

  list.innerHTML = state.bookings
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((b) => `
      <div class="booking-item">
        <div class="space-icon" style="background:rgba(160,122,200,0.15);color:var(--accent)">📅</div>
        <div class="booking-info">
          <div class="name">${escapeHtml(b.spaceName)}</div>
          <div class="meta">
            ${formatDate(b.date)} · ${escapeHtml(b.timeSlot)} · ${b.peopleCount} ${b.peopleCount === 1 ? 'person' : 'people'} · Ref ${escapeHtml(b.bookingRef)}
          </div>
        </div>
        <div class="booking-status ${b.status}">${b.status}</div>
        ${b.status === 'CONFIRMED'
          ? `<button class="btn-secondary" data-cancel="${b.id}" style="padding:6px 10px;font-size:12px"><i class="ti ti-x"></i> Cancel</button>`
          : ''}
      </div>
    `)
    .join('');

  list.querySelectorAll('[data-cancel]').forEach((btn) => {
    btn.addEventListener('click', () => openCancelModal(parseInt(btn.dataset.cancel, 10)));
  });
}

function openCancelModal(bookingId) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) return;
  pendingCancelId = bookingId;
  document.getElementById('cancelModalDesc').innerHTML =
    `Booking <strong>${escapeHtml(booking.bookingRef)}</strong> for <strong>${escapeHtml(booking.spaceName)}</strong> on ${formatDate(booking.date)} will be released. Walk-in users may take your spot.`;
  openModal('cancelModal');
}

export function bindCancelButton(onCancelled) {
  const btn = document.getElementById('confirmCancelBtn');
  btn.addEventListener('click', async () => {
    if (pendingCancelId == null || btn.disabled) return;
    btn.disabled = true;
    const originalLabel = btn.innerHTML;
    btn.innerHTML = '<i class="ti ti-loader-2"></i> Cancelling…';
    try {
      await api.cancelBooking(pendingCancelId);
      closeModal('cancelModal');
      showToast('Booking cancelled. Slot released.', 'success');
      pendingCancelId = null;
      onCancelled();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalLabel;
    }
  });
}
