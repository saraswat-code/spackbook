import { api } from '../api.js';
import { state } from '../state.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { escapeHtml, todayISO } from '../utils.js';

let pendingSpaceId = null;

export async function refreshSpaces() {
  try {
    const { spaces } = await api.listSpaces();
    state.spaces = spaces;
    render();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function render() {
  const grid = document.getElementById('spacesGrid');
  const search = state.search.toLowerCase();
  const filtered = state.spaces.filter((s) => {
    const matchesType = state.filter === 'all' || s.type === state.filter;
    const matchesSearch = !search ||
      s.name.toLowerCase().includes(search) ||
      s.area.toLowerCase().includes(search);
    return matchesType && matchesSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">No spaces match your filters.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((s) => {
      const av = s.availability;
      const utilPct = av ? Math.round(av.utilization * 100) : 0;
      const free = av ? av.free : s.capacity;
      return `
      <div class="space-card" data-id="${s.id}">
        <div class="space-card-head">
          <div class="space-icon" style="background:${s.color}33;color:${s.color}">${s.icon}</div>
          <div>
            <h4>${escapeHtml(s.name)}</h4>
            <div class="space-area">${escapeHtml(s.area)}</div>
          </div>
        </div>
        <div class="space-meta">
          <span>${escapeHtml(s.type)}</span>
          <span>${free}/${s.capacity} free</span>
        </div>
        <div class="utilization-bar"><div style="width:${utilPct}%"></div></div>
        <div class="space-meta">
          <span>${utilPct}% utilization</span>
          <button class="btn-primary" data-book="${s.id}" style="padding:6px 12px;font-size:12px">Reserve</button>
        </div>
      </div>`;
    })
    .join('');

  grid.querySelectorAll('[data-book]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openBookModal(parseInt(btn.dataset.book, 10));
    });
  });
}

function openBookModal(spaceId) {
  const space = state.spaces.find((s) => s.id === spaceId);
  if (!space) return;
  pendingSpaceId = spaceId;
  document.getElementById('bookModalTitle').textContent = `Reserve ${space.name}`;
  document.getElementById('bookModalSub').innerHTML = `
    <span style="font-size:18px">${space.icon}</span>
    <span>${escapeHtml(space.type)} · Capacity ${space.capacity}</span>`;

  const today = todayISO();
  const dateInput = document.getElementById('bookDate');
  dateInput.value = today;
  dateInput.min = today;

  // Populate hours
  const hourSelect = document.getElementById('bookHour');
  hourSelect.innerHTML = '';
  for (let h = 6; h <= 21; h++) {
    const opt = document.createElement('option');
    opt.value = h;
    const display = h % 12 || 12;
    const suffix = h >= 12 ? 'PM' : 'AM';
    opt.textContent = `${display}:00 ${suffix}`;
    if (h === 9) opt.selected = true;
    hourSelect.appendChild(opt);
  }

  openModal('bookModal');
}

export function bindBookForm(getUser, onBookingCreated) {
  const form = document.getElementById('bookForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = getUser();
    if (!user || pendingSpaceId == null) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn.disabled) return; // guard: already submitting

    const date = document.getElementById('bookDate').value;
    const hour = parseInt(document.getElementById('bookHour').value, 10);
    const duration = parseInt(document.getElementById('bookDuration').value, 10);
    const peopleCount = parseInt(document.getElementById('bookPeople').value, 10) || 1;
    const purpose = document.getElementById('bookPurpose').value.trim();
    const display = hour % 12 || 12;
    const suffix = hour >= 12 ? 'PM' : 'AM';
    const timeSlot = `${display}:00 ${suffix} (${duration}h)`;

    submitBtn.disabled = true;
    const originalLabel = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="ti ti-loader-2"></i> Booking…';

    try {
      const { booking } = await api.createBooking({
        userId: user.id,
        spaceId: pendingSpaceId,
        date,
        timeSlot,
        peopleCount,
        purpose,
      });
      closeModal('bookModal');
      showToast(`Booking confirmed! Ref: ${booking.bookingRef}`, 'success');
      pendingSpaceId = null;
      form.reset();
      await refreshSpaces();
      onBookingCreated();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;
    }
  });
}

export function bindFilters() {
  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.filter = chip.dataset.filter;
      render();
    });
  });

  document.getElementById('searchInput').addEventListener('input', (e) => {
    state.search = e.target.value;
    render();
  });
}
