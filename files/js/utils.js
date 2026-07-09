/* ================================================================
   CLASSTRACK — Shared Utilities
   ================================================================ */

// ── Toast System ──────────────────────────────────────────────────
function showToast(title, message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = {
    success: 'bi-check-circle-fill',
    danger:  'bi-x-circle-fill',
    warning: 'bi-exclamation-triangle-fill',
    info:    'bi-info-circle-fill',
  };

  const toast = document.createElement('div');
  toast.className = `ct-toast toast-${type} animate-fade-in`;
  toast.innerHTML = `
    <i class="bi ${icons[type] || icons.info} ct-toast-icon"></i>
    <div class="ct-toast-body">
      <div class="ct-toast-title">${title}</div>
      ${message ? `<div class="ct-toast-msg">${message}</div>` : ''}
    </div>
    <button class="ct-toast-close" onclick="removeToast(this.parentElement)">
      <i class="bi bi-x"></i>
    </button>
  `;

  container.appendChild(toast);
  setTimeout(() => removeToast(toast), 4500);
}

function removeToast(el) {
  if (!el || !el.parentNode) return;
  el.classList.add('removing');
  setTimeout(() => el.remove(), 350);
}

// ── Ripple Effect ─────────────────────────────────────────────────
function initRipple(selector = '.ripple') {
  document.querySelectorAll(selector).forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const circle = document.createElement('span');
      circle.classList.add('ripple-circle');
      circle.style.cssText = `
        width: ${size}px; height: ${size}px;
        left: ${e.clientX - rect.left - size / 2}px;
        top: ${e.clientY - rect.top - size / 2}px;
      `;
      this.appendChild(circle);
      circle.addEventListener('animationend', () => circle.remove());
    });
  });
}

// ── Dark Mode ─────────────────────────────────────────────────────
function initDarkMode(toggleBtnId = 'darkModeToggle') {
  const btn = document.getElementById(toggleBtnId);
  const saved = localStorage.getItem('ct_theme') || 'light';
  applyTheme(saved);

  if (btn) {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('ct_theme', next);
    });
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const btn = document.getElementById('darkModeToggle');
  if (!btn) return;
  const icon = btn.querySelector('i');
  if (!icon) return;
  icon.className = theme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars';
}

// ── Footer Year ───────────────────────────────────────────────────
function setYear() {
  document.querySelectorAll('#year, .year-placeholder').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
}

// ── Modal ─────────────────────────────────────────────────────────
function openModal(modalId) {
  const overlay = document.getElementById(modalId);
  if (overlay) {
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modalId) {
  const overlay = document.getElementById(modalId);
  if (overlay) {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Close on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('ct-modal-overlay')) {
    closeModal(e.target.id);
  }
});

// ── Format helpers ────────────────────────────────────────────────
function padZero(n) { return String(n).padStart(2, '0'); }

function formatDate(d = new Date()) {
  return `${d.getFullYear()}-${padZero(d.getMonth()+1)}-${padZero(d.getDate())}`;
}

function formatDateDisplay(d = new Date()) {
  return d.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// ── Auth Guard ────────────────────────────────────────────────────
function requireAuth() {
  const loggedIn = localStorage.getItem('ct_logged_in') === 'true' || sessionStorage.getItem('ct_logged_in') === 'true';
  if (!loggedIn) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

function getCurrentUser() {
  try {
    return JSON.parse(sessionStorage.getItem('ct_user') || localStorage.getItem('ct_user') || '{}');
  } catch(e) { return {}; }
}

function getCurrentRole() {
  return sessionStorage.getItem('ct_role') || localStorage.getItem('ct_role') || 'student';
}

function requireRole(role) {
  if (!requireAuth()) return false;
  const actual = getCurrentRole();
  if (actual !== role) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// ── Skeleton loader ───────────────────────────────────────────────
function showSkeletons(container, rows = 5) {
  const html = Array.from({ length: rows }, () => `
    <tr>
      <td><div class="skeleton" style="height:14px;width:90%;border-radius:6px;"></div></td>
      <td><div class="skeleton" style="height:14px;width:70%;border-radius:6px;"></div></td>
      <td><div class="skeleton" style="height:14px;width:80%;border-radius:6px;"></div></td>
      <td><div class="skeleton" style="height:14px;width:50%;border-radius:6px;"></div></td>
      <td><div class="skeleton" style="height:14px;width:60%;border-radius:6px;"></div></td>
    </tr>
  `).join('');
  if (container) container.innerHTML = html;
}

// Init on load
document.addEventListener('DOMContentLoaded', () => {
  setYear();
  initRipple();
  initDarkMode();
});
