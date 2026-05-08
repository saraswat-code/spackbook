import { state, loadSession } from './state.js';
import { setupAuth, applyUserToNav } from './auth.js';
import { bindModalCloseButtons } from './components/modal.js';
import { refreshSpaces, bindBookForm, bindFilters } from './views/browse.js';
import { refreshBookings, bindCancelButton } from './views/bookings.js';
import { refreshAnalytics } from './views/analytics.js';

const PAGES = ['browse', 'bookings', 'analytics'];

function showPage(name) {
  PAGES.forEach((p) => {
    document.getElementById(`page-${p}`).classList.toggle('active', p === name);
  });
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.page === name);
  });

  if (name === 'bookings') refreshBookings(state.user?.id);
  else if (name === 'analytics') refreshAnalytics();
}

function bindNav() {
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => showPage(tab.dataset.page));
  });
}

function startClock() {
  const el = document.getElementById('navClock');
  const update = () => {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };
  update();
  setInterval(update, 30 * 1000);
}

function showApp(user) {
  document.getElementById('loginScreen').hidden = true;
  document.querySelector('.nav').hidden = false;
  document.getElementById('app').hidden = false;
  applyUserToNav(user);
  startClock();
  refreshSpaces();
  refreshBookings(user.id);
}

function showLogin() {
  document.getElementById('loginScreen').hidden = false;
  document.querySelector('.nav').hidden = true;
  document.getElementById('app').hidden = true;
}

function init() {
  bindNav();
  bindFilters();
  bindModalCloseButtons();
  bindBookForm(
    () => state.user,
    () => refreshBookings(state.user?.id),
  );
  bindCancelButton(() => {
    refreshBookings(state.user?.id);
    refreshSpaces();
  });

  setupAuth(showApp, showLogin);

  const user = loadSession();
  if (user) showApp(user);
  else showLogin();
}

init();
