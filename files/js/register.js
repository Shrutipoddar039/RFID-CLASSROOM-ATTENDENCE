/* ================================================================
   CLASSTRACK — Student Registration Handler
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registerForm');
  const alertContainer = document.getElementById('registerAlertContainer');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Clear previous errors and alerts
    alertContainer.innerHTML = '';
    const errors = document.querySelectorAll('.auth-field-error');
    errors.forEach(err => err.style.display = 'none');
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(inp => inp.classList.remove('error', 'success'));

    // Get field values
    const name = document.getElementById('regName').value.trim();
    const usn = document.getElementById('regUSN').value.trim().toUpperCase();
    const section = document.getElementById('regSection').value.trim().toUpperCase();
    const dept = document.getElementById('regDept').value;
    const sem = document.getElementById('regSem').value;
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const phone = document.getElementById('regPhone').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;

    let hasError = false;

    // Helper to show field error
    const showError = (fieldId, errorMsg) => {
      const field = document.getElementById(fieldId);
      field.classList.add('error');
      const errEl = field.closest('.auth-field').querySelector('.auth-field-error');
      if (errEl) {
        errEl.textContent = errorMsg;
        errEl.style.display = 'block';
      }
      hasError = true;
    };

    // Validation
    if (!name) showError('regName', 'Full Name is required.');
    if (!usn) showError('regUSN', 'USN / RFID ID is required.');
    if (!section) showError('regSection', 'Section is required.');
    if (!dept) showError('regDept', 'Please select a department.');
    if (!sem) showError('regSem', 'Please select a semester.');
    if (!email) {
      showError('regEmail', 'Email is required.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError('regEmail', 'Please enter a valid email address.');
    }
    if (!phone) showError('regPhone', 'Mobile Number is required.');
    if (!password) {
      showError('regPassword', 'Password is required.');
    } else if (password.length < 4) {
      showError('regPassword', 'Password must be at least 4 characters.');
    }
    if (!confirmPassword) {
      showError('regConfirmPassword', 'Please confirm your password.');
    } else if (password !== confirmPassword) {
      showError('regConfirmPassword', 'Passwords do not match.');
    }

    if (hasError) return;

    // Check unique USN
    const isUsnTaken = CT_DATA.students.some(s => s.rfid.toUpperCase() === usn);
    if (isUsnTaken) {
      showError('regUSN', 'This USN / RFID ID is already registered.');
      return;
    }

    // Check unique email
    const isEmailTaken = CT_DATA.students.some(s => s.email.toLowerCase() === email);
    if (isEmailTaken) {
      showError('regEmail', 'This email address is already registered.');
      return;
    }

    // Show loading spinner
    const btn = document.getElementById('regBtn');
    btn.classList.add('loading');

    setTimeout(() => {
      // Build department full name
      const deptNames = {
        CSE: 'Computer Science & Engineering',
        ECE: 'Electronics & Communication Engineering',
        IT: 'Information Technology',
        ISE: 'Information Science & Engineering',
        MECH: 'Mechanical Engineering'
      };

      // Create new student object
      const newStudent = {
        rfid: usn,
        name: name,
        dept: dept,
        deptFull: deptNames[dept] || dept,
        sem: parseInt(sem, 10),
        semFull: sem + 'th Semester',
        section: section,
        email: email,
        phone: phone,
        password: password,
        status: 'active',
        role: 'Student'
      };

      // Save student
      CT_DATA.addStudent(newStudent);

      // Stop spinner
      btn.classList.remove('loading');

      // Success alert
      alertContainer.innerHTML = `
        <div class="alert alert-success border-0 shadow-sm animate-fade-in-up" role="alert" style="background: rgba(34, 197, 94, 0.1); color: var(--success); font-weight: 500; border-radius: var(--radius-md);">
          <div class="fw-bold mb-1">✅ Registration Successful</div>
          Your account has been created successfully. You can now login.
        </div>
      `;

      // Reset form
      form.reset();

      // Show toast
      if (typeof showToast === 'function') {
        showToast('Registered', 'Account created successfully!', 'success');
      }

      // Redirect to login.html after 3 seconds
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 3000);

    }, 1200);
  });
});
