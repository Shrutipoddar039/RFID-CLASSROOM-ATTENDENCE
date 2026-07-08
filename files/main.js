/* =============================================================
   CLASSTRACK — main.js
   Shared/global JS. On the login page this file handles:
   - password show/hide
   - client-side validation UI
   - remember-me persistence (demo only, no backend)
   - fake "login" simulation with loading state + toast
   - button ripple effect
   ============================================================= */

document.addEventListener("DOMContentLoaded", () => {
  setFooterYear();
  initPasswordToggle();
  initRememberMe();
  initRippleButtons();
  initLoginForm();
  initForgotPasswordStub();
});

/** Fill in the current year in the footer credit line. */
function setFooterYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/** Toggle password field between hidden/visible text. */
function initPasswordToggle() {
  const toggleBtn = document.getElementById("passwordToggle");
  const passwordInput = document.getElementById("password");
  if (!toggleBtn || !passwordInput) return;

  toggleBtn.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";

    const icon = toggleBtn.querySelector("i");
    icon.classList.toggle("bi-eye");
    icon.classList.toggle("bi-eye-slash");
    toggleBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  });
}

/** Remember the username locally (demo only — not a real auth mechanism). */
function initRememberMe() {
  const usernameInput = document.getElementById("username");
  const rememberCheckbox = document.getElementById("rememberMe");
  if (!usernameInput || !rememberCheckbox) return;

  const savedUsername = localStorage.getItem("classtrack_remembered_user");
  if (savedUsername) {
    usernameInput.value = savedUsername;
    rememberCheckbox.checked = true;
  }
}

/** Adds a lightweight Material-style ripple to any element with .ripple */
function initRippleButtons() {
  document.querySelectorAll(".ripple").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      const rect = this.getBoundingClientRect();
      const circle = document.createElement("span");
      const size = Math.max(rect.width, rect.height);

      circle.classList.add("ripple-circle");
      circle.style.width = circle.style.height = `${size}px`;
      circle.style.left = `${e.clientX - rect.left - size / 2}px`;
      circle.style.top = `${e.clientY - rect.top - size / 2}px`;

      this.appendChild(circle);
      circle.addEventListener("animationend", () => circle.remove());
    });
  });
}

/**
 * Handles the login form: Bootstrap-style validation, a fake
 * loading state, then a success/error toast. No backend calls —
 * this is a frontend-only simulation for demo purposes.
 * Demo credentials: admin / admin123
 */
function initLoginForm() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  const loginBtn = document.getElementById("loginBtn");
  const btnLabel = loginBtn.querySelector(".btn-label");
  const btnSpinner = loginBtn.querySelector(".btn-spinner");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const rememberCheckbox = document.getElementById("rememberMe");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      e.stopPropagation();
      form.classList.add("was-validated");
      return;
    }
    form.classList.add("was-validated");

    // Handle "remember me" (demo persistence only)
    if (rememberCheckbox.checked) {
      localStorage.setItem("classtrack_remembered_user", usernameInput.value.trim());
    } else {
      localStorage.removeItem("classtrack_remembered_user");
    }

    // Simulate an async login request
    setLoadingState(true);

    setTimeout(() => {
      setLoadingState(false);

      const isDemoUser =
        usernameInput.value.trim().toLowerCase() === "admin" &&
        passwordInput.value === "admin123";

      if (isDemoUser) {
        showToast("Login successful", "Welcome back! Redirecting to your dashboard…", "success");
        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 900);
      } else {
        showToast("Login failed", "Incorrect username or password. Try admin / admin123.", "danger");
      }
    }, 1100);
  });

  function setLoadingState(isLoading) {
    loginBtn.disabled = isLoading;
    btnLabel.textContent = isLoading ? "Signing in…" : "Sign in";
    btnSpinner.classList.toggle("d-none", !isLoading);
  }
}

/** Forgot password is out of scope for this frontend-only demo. */
function initForgotPasswordStub() {
  const link = document.getElementById("forgotPasswordLink");
  if (!link) return;

  link.addEventListener("click", (e) => {
    e.preventDefault();
    showToast(
      "Password reset",
      "This is a UI simulation — password reset isn't wired to a backend yet.",
      "warning"
    );
  });
}

/**
 * Reusable Bootstrap Toast generator.
 * @param {string} title
 * @param {string} message
 * @param {"success"|"danger"|"warning"|"primary"} variant
 */
function showToast(title, message, variant = "primary") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const iconMap = {
    success: "bi-check-circle-fill",
    danger: "bi-x-circle-fill",
    warning: "bi-exclamation-triangle-fill",
    primary: "bi-info-circle-fill",
  };

  const toastEl = document.createElement("div");
  toastEl.className = "toast align-items-center border-0";
  toastEl.setAttribute("role", "alert");
  toastEl.setAttribute("aria-live", "assertive");
  toastEl.setAttribute("aria-atomic", "true");

  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">
        <div class="d-flex align-items-start gap-2">
          <i class="bi ${iconMap[variant] || iconMap.primary} text-${variant} fs-5"></i>
          <div>
            <strong class="d-block">${title}</strong>
            <span class="small text-muted">${message}</span>
          </div>
        </div>
      </div>
      <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;

  container.appendChild(toastEl);
  const toast = new bootstrap.Toast(toastEl, { delay: 4000 });
  toast.show();

  toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
}
