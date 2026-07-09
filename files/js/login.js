/* ================================================================
   CLASSTRACK — Login Page Logic (Student + Professor)
   ================================================================ */

let currentRole = 'student'; // 'student' | 'professor'

document.addEventListener('DOMContentLoaded', () => {
  initPasswordToggle();
  initRememberMe();
  initStudentLoginForm();
  initProfessorLoginForm();
  initForgotPassword();
  initRipple('.ripple');
  document.getElementById('year').textContent = new Date().getFullYear();
});

// ── Role Switcher ─────────────────────────────────────────────────
function switchRole(role) {
  currentRole = role;

  const studentForm   = document.getElementById('studentLoginForm');
  const professorForm = document.getElementById('professorLoginForm');
  const tabStudent    = document.getElementById('tabStudent');
  const tabProfessor  = document.getElementById('tabProfessor');

  if (role === 'student') {
    studentForm.style.display = 'block';
    professorForm.style.display = 'none';
    tabStudent.classList.add('active');
    tabProfessor.classList.remove('active');
    // Clear professor alerts
    document.getElementById('professorAlertContainer').innerHTML = '';
  } else {
    studentForm.style.display = 'none';
    professorForm.style.display = 'block';
    tabProfessor.classList.add('active');
    tabStudent.classList.remove('active');
    // Clear student alerts
    document.getElementById('studentAlertContainer').innerHTML = '';
  }
}

// ── Password toggle ───────────────────────────────────────────────
function initPasswordToggle() {
  const toggle = document.getElementById('profPasswordToggle');
  const input  = document.getElementById('profPassword');
  const icon   = document.getElementById('profToggleIcon');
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
  const savedStudent = localStorage.getItem('ct_remembered_student');
  if (savedStudent) {
    try {
      const { name, usn } = JSON.parse(savedStudent);
      const nameEl = document.getElementById('studentName');
      const usnEl  = document.getElementById('studentUsn');
      if (nameEl) nameEl.value = name || '';
      if (usnEl)  usnEl.value  = usn  || '';
      const remEl = document.getElementById('rememberMe');
      if (remEl) remEl.checked = true;
    } catch(e) {}
  }

  const savedProf = localStorage.getItem('ct_remembered_prof');
  if (savedProf) {
    const profIdEl = document.getElementById('profId');
    if (profIdEl) { profIdEl.value = savedProf; }
    const remProfEl = document.getElementById('rememberProf');
    if (remProfEl) remProfEl.checked = true;
  }
}

// ── Student Login Form ────────────────────────────────────────────
function initStudentLoginForm() {
  const form = document.getElementById('studentLoginForm');
  const btn  = document.getElementById('studentLoginBtn');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name   = document.getElementById('studentName').value.trim();
    const usn    = document.getElementById('studentUsn').value.trim();
    const remember = document.getElementById('rememberMe').checked;

    let valid = true;

    if (!name) {
      setFieldError('studentNameField', 'studentNameError', true);
      valid = false;
    } else {
      setFieldError('studentNameField', 'studentNameError', false);
    }

    if (!usn || usn.length < 4) {
      setFieldError('studentUsnField', 'studentUsnError', true);
      valid = false;
    } else {
      setFieldError('studentUsnField', 'studentUsnError', false);
    }

    if (!valid) return;

    btn.classList.add('loading');
    btn.disabled = true;

    await simulateDelay(1200);

    btn.classList.remove('loading');
    btn.disabled = false;

    const alertContainer = document.getElementById('studentAlertContainer');
    if (alertContainer) alertContainer.innerHTML = '';

    // Auth check — match by name AND rfid (USN)
    const student = CT_DATA.students.find(
      s => s.name.toLowerCase() === name.toLowerCase() &&
           s.rfid.toUpperCase() === usn.toUpperCase()
    );

    if (student) {
      if (remember) {
        localStorage.setItem('ct_remembered_student', JSON.stringify({ name, usn }));
      } else {
        localStorage.removeItem('ct_remembered_student');
      }

      const userData = {
        id:       student.id || student.rfid,
        name:     student.name,
        rfid:     student.rfid,
        dept:     student.dept,
        deptFull: student.deptFull,
        sem:      student.sem,
        semFull:  student.semFull,
        section:  student.section || 'A',
        roll:     student.roll || student.rfid,
        email:    student.email,
        phone:    student.phone || '9876543210',
        role:     'Student'
      };

      localStorage.setItem('ct_logged_in', 'true');
      localStorage.setItem('ct_user',      JSON.stringify(userData));
      localStorage.setItem('ct_role',      'student');
      sessionStorage.setItem('ct_logged_in', 'true');
      sessionStorage.setItem('ct_user',      JSON.stringify(userData));
      sessionStorage.setItem('ct_role',      'student');

      showToast('Login successful', 'Redirecting to Student Dashboard…', 'success');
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
      shakeInputs(['studentName', 'studentUsn']);
    }
  });
}

// ── Professor Login Form ──────────────────────────────────────────
function initProfessorLoginForm() {
  const form = document.getElementById('professorLoginForm');
  const btn  = document.getElementById('professorLoginBtn');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const profId   = document.getElementById('profId').value.trim();
    const password = document.getElementById('profPassword').value;
    const remember = document.getElementById('rememberProf').checked;

    let valid = true;

    if (!profId) {
      setFieldError('profIdField', 'profIdError', true);
      valid = false;
    } else {
      setFieldError('profIdField', 'profIdError', false);
    }

    if (!password || password.length < 4) {
      setFieldError('profPasswordField', 'profPasswordError', true);
      valid = false;
    } else {
      setFieldError('profPasswordField', 'profPasswordError', false);
    }

    if (!valid) return;

    btn.classList.add('loading');
    btn.disabled = true;

    await simulateDelay(1200);

    btn.classList.remove('loading');
    btn.disabled = false;

    const alertContainer = document.getElementById('professorAlertContainer');
    if (alertContainer) alertContainer.innerHTML = '';

    // Auth check against professor accounts
    const professor = CT_DATA.professors.find(
      p => p.id === profId && p.password === password
    );

    if (professor) {
      if (remember) {
        localStorage.setItem('ct_remembered_prof', profId);
      } else {
        localStorage.removeItem('ct_remembered_prof');
      }

      const userData = {
        id:       professor.id,
        name:     professor.name,
        dept:     professor.dept,
        deptFull: professor.deptFull,
        email:    professor.email,
        phone:    professor.phone,
        role:     'Professor'
      };

      localStorage.setItem('ct_logged_in', 'true');
      localStorage.setItem('ct_user',      JSON.stringify(userData));
      localStorage.setItem('ct_role',      'professor');
      sessionStorage.setItem('ct_logged_in', 'true');
      sessionStorage.setItem('ct_user',      JSON.stringify(userData));
      sessionStorage.setItem('ct_role',      'professor');

      showToast('Login successful', 'Redirecting to Professor Dashboard…', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
    } else {
      if (alertContainer) {
        alertContainer.innerHTML = `
          <div class="alert alert-danger alert-dismissible fade show" role="alert" style="font-size: 0.85rem; border-radius: var(--radius-sm); margin-bottom: 1rem;">
            <i class="bi bi-exclamation-triangle-fill me-2"></i>
            Invalid Professor ID or Password. Please try again.
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close" style="padding: 0.8rem 1rem; font-size: 0.75rem;"></button>
          </div>
        `;
      }
      showToast('Login failed', 'Invalid Professor ID or Password.', 'danger');
      shakeInputs(['profId', 'profPassword']);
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

function shakeInputs(ids) {
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.animation = 'shakeField 0.4s ease';
    setTimeout(() => el.style.animation = '', 400);
  });
}

function initForgotPassword() {
  document.getElementById('forgotBtnStudent')?.addEventListener('click', () => {
    showToast('Info', 'Contact your class coordinator for credential assistance.', 'warning');
  });
  document.getElementById('forgotBtnProf')?.addEventListener('click', () => {
    showToast('Info', 'Demo credentials — ID: professor | Password: prof123', 'warning');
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
