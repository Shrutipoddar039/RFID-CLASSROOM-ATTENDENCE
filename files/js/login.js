/* ================================================================
   CLASSTRACK — Login Page Logic
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initPasswordToggle();
  initRememberMe();
  initLoginForm();
  initForgotPassword();
  initRipple('.ripple');
});

// ── Password toggle ───────────────────────────────────────────────
function initPasswordToggle() {
  const toggle = document.getElementById('passwordToggle');
  const input  = document.getElementById('password');
  const icon   = document.getElementById('toggleIcon');
  if (!toggle || !input) return;

  toggle.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    icon.className = show ? 'bi bi-eye-slash' : 'bi bi-eye';
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
}

// ── Remember Me ───────────────────────────────────────────────────
function initRememberMe() {
  const u = document.getElementById('username');
  const r = document.getElementById('rememberMe');
  if (!u || !r) return;

  const saved = localStorage.getItem('ct_remembered');
  if (saved) { u.value = saved; r.checked = true; }
}

// ── Login Form ────────────────────────────────────────────────────
function initLoginForm() {
  const form = document.getElementById('loginForm');
  const btn  = document.getElementById('loginBtn');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const remember = document.getElementById('rememberMe').checked;

    let valid = true;

    // Validate username
    if (!username) {
      setFieldError('usernameField', 'usernameError', true);
      valid = false;
    } else {
      setFieldError('usernameField', 'usernameError', false);
    }

    // Validate password
    if (!password || password.length < 4) {
      setFieldError('passwordField', 'passwordError', true);
      valid = false;
    } else {
      setFieldError('passwordField', 'passwordError', false);
    }

    if (!valid) return;

    // Start loading
    btn.classList.add('loading');
    btn.disabled = true;

    await simulateDelay(1200);

    btn.classList.remove('loading');
    btn.disabled = false;

    // Clear any previous alerts
    const alertContainer = document.getElementById('loginAlertContainer');
    if (alertContainer) alertContainer.innerHTML = '';

    // Auth check against CT_DATA.students
    const student = CT_DATA.students.find(
      s => s.name.toLowerCase() === username.toLowerCase() && (s.rfid.toUpperCase() === password.toUpperCase() || (s.password && s.password === password))
    );

    if (student) {
      // Save remember-me
      if (remember) {
        localStorage.setItem('ct_remembered', username);
      } else {
        localStorage.removeItem('ct_remembered');
      }

      const userData = {
        id: student.id || student.rfid,
        name: student.name,
        rfid: student.rfid,
        dept: student.dept,
        deptFull: student.deptFull,
        sem: student.sem,
        semFull: student.semFull,
        section: student.section || 'A',
        roll: student.roll || student.rfid,
        email: student.email,
        phone: student.phone || '9876543210',
        role: 'Student'
      };

      localStorage.setItem('ct_logged_in', 'true');
      localStorage.setItem('ct_user', JSON.stringify(userData));
      sessionStorage.setItem('ct_logged_in', 'true');
      sessionStorage.setItem('ct_user', JSON.stringify(userData));

      showToast('Login successful', 'Redirecting to your dashboard…', 'success');

      setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
    } else {
      if (alertContainer) {
        alertContainer.innerHTML = `
          <div class="alert alert-danger alert-dismissible fade show" role="alert" style="font-size: 0.85rem; border-radius: var(--radius-sm); margin-bottom: 1rem;">
            <i class="bi bi-exclamation-triangle-fill me-2"></i>
            Invalid Student Name or USN. Please check your credentials and try again.
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close" style="padding: 0.8rem 1rem; font-size: 0.75rem;"></button>
          </div>
        `;
      }
      showToast('Login failed', 'Invalid Student Name or USN.', 'danger');
      
      // Shake fields
      const fields = [document.getElementById('username'), document.getElementById('password')];
      fields.forEach(f => {
        if (!f) return;
        f.style.animation = 'shakeField 0.4s ease';
        setTimeout(() => f.style.animation = '', 400);
      });
    }
  });
}

function setFieldError(fieldId, errorId, hasError) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  const input = field?.querySelector('input');

  if (hasError) {
    field?.classList.add('has-error');
    if (input) input.classList.add('error');
    if (error) error.style.display = 'block';
  } else {
    field?.classList.remove('has-error');
    if (input) { input.classList.remove('error'); input.classList.add('success'); }
    if (error) error.style.display = 'none';
  }
}

function initForgotPassword() {
  const btn = document.getElementById('forgotBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    showToast('Password Reset', 'This feature is not available in the UI simulation. Use admin / admin123.', 'warning');
  });
}

function simulateDelay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Shake animation
const style = document.createElement('style');
style.textContent = `
  @keyframes shakeField {
    0%,100% { transform: translateX(0); }
    20%      { transform: translateX(-6px); }
    40%      { transform: translateX(6px); }
    60%      { transform: translateX(-4px); }
    80%      { transform: translateX(4px); }
  }
`;
document.head.appendChild(style);
