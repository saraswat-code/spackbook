import { api } from './api.js';
import { state, saveSession, clearSession } from './state.js';
import { showToast } from './components/toast.js';
import { initials } from './utils.js';

export function setupAuth(onLoginSuccess, onLogout) {
  // Tab switching
  document.querySelectorAll('.login-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.login-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const which = tab.dataset.tab;
      document.getElementById('loginForm').hidden = which !== 'login';
      document.getElementById('signupForm').hidden = which !== 'signup';
    });
  });

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    try {
      const { user } = await api.login(email, password);
      saveSession(user);
      showToast(`Welcome back, ${user.firstName}!`, 'success');
      onLoginSuccess(user);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      firstName: document.getElementById('signupFirst').value.trim(),
      lastName: document.getElementById('signupLast').value.trim(),
      email: document.getElementById('signupEmail').value.trim(),
      password: document.getElementById('signupPassword').value,
    };
    try {
      const { user } = await api.signup(data);
      saveSession(user);
      showToast(`Welcome, ${user.firstName}!`, 'success');
      onLoginSuccess(user);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    clearSession();
    onLogout();
  });
}

export function applyUserToNav(user) {
  document.getElementById('navAvatar').textContent = initials(user.firstName, user.lastName);
  document.getElementById('navUserName').textContent = `${user.firstName} ${user.lastName.charAt(0) || ''}.`;
}
