/* ================================================================
   CLASSTRACK — Main Dashboard Logic (LocalStorage & Real-Time Sync)
   ================================================================ */

const app = {
  charts: {},

  init() {
    if (!requireAuth()) return;
    
    this.initLayout();
    this.initNavigation();
    this.initDashboard();
    this.initRFIDPage();
    this.initStudentsPage();
    this.initAttendancePage();
    
    // Set greeting
    const user = JSON.parse(sessionStorage.getItem('ct_user') || localStorage.getItem('ct_user') || '{}');
    const greetingEl = document.getElementById('greetingMsg');
    
    if (user.role === 'Student') {
      const hasScanned = CT_DATA.hasScannedToday(user.rfid);
      const badgeClass = hasScanned ? 'ct-badge-success' : 'ct-badge-danger';
      const badgeText = hasScanned ? 'Present' : 'Absent';
      const badgeIcon = hasScanned ? 'bi-check-circle-fill' : 'bi-x-circle-fill';
      
      const parent = greetingEl.parentElement;
      if (parent) {
        parent.innerHTML = `
          <h2 id="greetingMsg">Welcome, ${user.name} 👋</h2>
          <div class="mt-2 d-flex flex-wrap align-items-center gap-3 text-secondary" style="font-size: 0.925rem; font-weight: 500;">
            <div>USN: <strong class="text-primary font-monospace">${user.rfid}</strong></div>
            <div>Dept: <strong>${user.deptFull || user.dept}</strong></div>
            <div>Sem: <strong>${user.semFull || (user.sem + 'th Semester')}</strong></div>
            <div>Sec: <strong>${user.section || 'A'}</strong></div>
            <div class="d-flex align-items-center gap-2">
              Status: 
              <span class="ct-badge ${badgeClass} d-inline-flex align-items-center gap-1 py-1 px-2" id="studentAttStatus" style="font-size: 0.8rem; font-weight: 600;">
                <i class="bi ${badgeIcon}"></i>${badgeText}
              </span>
            </div>
          </div>
        `;
      }

      // Configure Student Nav items
      const navMyAtt = document.getElementById('navMyAttendance');
      if (navMyAtt) navMyAtt.style.display = 'block';
      
      // Hide admin nav items
      document.querySelectorAll('.nav-item[data-page="students"], .nav-item[data-page="attendance"], .nav-item[data-page="reports"]').forEach(el => {
        el.style.display = 'none';
      });
      
      // Hide sidebar section labels for admin management
      const labels = document.querySelectorAll('.sidebar-section-label');
      labels.forEach(lbl => {
        if (lbl.textContent.includes('Management')) {
          lbl.style.display = 'none';
        }
      });

      // Render Student Specific details
      this.renderStudentDashboardDetails();
      this.renderMyAttendancePage();
    } else {
      greetingEl.textContent = `${getTimeGreeting()}, ${user.name ? user.name.split(' ')[0] : 'Admin'}`;
    }

    this.updateProfileDetails();
    
    // Set initial page from hash or default to dashboard
    const hash = window.location.hash.substring(1);
    this.navigate(hash || 'dashboard');
  },

  updateProfileDetails() {
    const user = JSON.parse(sessionStorage.getItem('ct_user') || localStorage.getItem('ct_user') || '{}');
    if (!user.name) return;

    const initials = CT_DATA.getInitials(user.name);
    
    // Sidebar User
    const sbAvatar = document.querySelector('#sidebar .ct-avatar');
    if (sbAvatar) {
      sbAvatar.textContent = initials;
      sbAvatar.style.background = CT_DATA.getDeptColor(user.dept || 'CSE');
    }
    const sbName = document.querySelector('.sidebar-user-name');
    if (sbName) sbName.textContent = user.name;
    const sbRole = document.querySelector('.sidebar-user-role');
    if (sbRole) sbRole.textContent = user.role === 'Student' ? user.rfid : user.role;

    // Topbar User
    const tbName = document.querySelector('.topbar-user-name');
    if (tbName) tbName.textContent = user.name.split(' ')[0];
    const tbRole = document.querySelector('.topbar-user-role');
    if (tbRole) tbRole.textContent = user.role === 'Student' ? 'Student' : 'Admin';
    const tbAvatar = document.querySelector('.topbar-user .ct-avatar');
    if (tbAvatar) {
      tbAvatar.textContent = initials;
      tbAvatar.style.background = CT_DATA.getDeptColor(user.dept || 'CSE');
    }

    // User Dropdown (top right)
    const dropName = document.querySelector('.user-dropdown-name');
    if (dropName) dropName.textContent = user.name;
    const dropRole = document.querySelector('.user-dropdown-role');
    if (dropRole) dropRole.textContent = user.email || 'student@classtrack.demo';

    // Settings Profile Card
    const setAvatar = document.querySelector('.settings-avatar-wrap .ct-avatar');
    if (setAvatar) {
      setAvatar.textContent = initials;
      setAvatar.style.background = CT_DATA.getDeptColor(user.dept || 'CSE');
    }
    const setName = document.querySelector('.settings-name');
    if (setName) setName.textContent = user.name;
    const setRole = document.querySelector('.settings-role');
    if (setRole) setRole.textContent = user.role === 'Student' ? `Student (USN: ${user.rfid})` : user.role;
    
    const setDetails = document.querySelector('.settings-profile-card div[style*="font-size: 0.8rem"]');
    if (setDetails) {
      setDetails.innerHTML = `
        <div><i class="bi bi-envelope me-2"></i> ${user.email || ''}</div>
        <div><i class="bi bi-building me-2"></i> Dept: ${user.deptFull || user.dept || ''}</div>
        <div><i class="bi bi-mortarboard me-2"></i> Semester: ${user.semFull || (user.sem ? user.sem + 'th Semester' : '')}</div>
        ${user.section ? `<div><i class="bi bi-grid-3x3-gap me-2"></i> Section: ${user.section}</div>` : ''}
        <div><i class="bi bi-telephone me-2"></i> Phone: ${user.phone || ''}</div>
      `;
    }

    // Settings Form Fields initialization
    const elEmail = document.getElementById('settingsEmail');
    const elPhone = document.getElementById('settingsPhone');
    if (elEmail && !elEmail.value) elEmail.value = user.email || '';
    if (elPhone && !elPhone.value) elPhone.value = user.phone || '';
  },

  handleSettingsSubmit() {
    const user = JSON.parse(sessionStorage.getItem('ct_user') || localStorage.getItem('ct_user') || '{}');
    if (!user.name) return;

    const email = document.getElementById('settingsEmail').value.trim();
    const phone = document.getElementById('settingsPhone').value.trim();
    const password = document.getElementById('settingsPassword').value;
    const confirmPassword = document.getElementById('settingsConfirmPassword').value;

    if (!email || !phone) {
      showToast('Error', 'Email and Phone are required.', 'danger');
      return;
    }

    if (password && password !== confirmPassword) {
      showToast('Error', 'New passwords do not match.', 'danger');
      return;
    }

    // Find the student in CT_DATA.students
    const studentIndex = CT_DATA.students.findIndex(s => s.rfid.toUpperCase() === user.rfid.toUpperCase());
    if (studentIndex === -1) {
      showToast('Error', 'Student record not found.', 'danger');
      return;
    }

    // Update student in local storage list
    CT_DATA.students[studentIndex].email = email;
    CT_DATA.students[studentIndex].phone = phone;
    if (password) {
      CT_DATA.students[studentIndex].password = password;
    }
    CT_DATA.save();

    // Update current session/local storage user
    user.email = email;
    user.phone = phone;
    sessionStorage.setItem('ct_user', JSON.stringify(user));
    localStorage.setItem('ct_user', JSON.stringify(user));

    showToast('Success', 'Profile updated successfully!', 'success');

    // Reset password fields
    document.getElementById('settingsPassword').value = '';
    document.getElementById('settingsConfirmPassword').value = '';

    // Update profile displays in real-time
    this.updateProfileDetails();
    
    // Also re-render greeting to reflect updated details if any
    const greetingEl = document.getElementById('greetingMsg');
    if (greetingEl && user.role === 'Student') {
      const hasScanned = CT_DATA.hasScannedToday(user.rfid);
      const badgeClass = hasScanned ? 'ct-badge-success' : 'ct-badge-danger';
      const badgeText = hasScanned ? 'Present' : 'Absent';
      const badgeIcon = hasScanned ? 'bi-check-circle-fill' : 'bi-x-circle-fill';
      
      const parent = greetingEl.parentElement;
      if (parent) {
        parent.innerHTML = `
          <h2 id="greetingMsg">Welcome, ${user.name} 👋</h2>
          <div class="mt-2 d-flex flex-wrap align-items-center gap-3 text-secondary" style="font-size: 0.925rem; font-weight: 500;">
            <div>USN: <strong class="text-primary font-monospace">${user.rfid}</strong></div>
            <div>Dept: <strong>${user.deptFull || user.dept}</strong></div>
            <div>Sem: <strong>${user.semFull || (user.sem + 'th Semester')}</strong></div>
            <div>Sec: <strong>${user.section || 'A'}</strong></div>
            <div class="d-flex align-items-center gap-2">
              Status: 
              <span class="ct-badge ${badgeClass} d-inline-flex align-items-center gap-1 py-1 px-2" id="studentAttStatus" style="font-size: 0.8rem; font-weight: 600;">
                <i class="bi ${badgeIcon}"></i>${badgeText}
              </span>
            </div>
          </div>
        `;
      }
    }
  },

  // ── Layout & UI ───────────────────────────────────────────────
  initLayout() {
    // Sidebar Toggle
    const sidebar = document.getElementById('sidebar');
    const topbar = document.getElementById('topbar');
    const mainContent = document.getElementById('mainContent');
    const toggleBtn = document.getElementById('sidebarToggle');
    
    toggleBtn.addEventListener('click', () => {
      if (window.innerWidth <= 900) {
        // create backdrop if not exists
        let bd = document.querySelector('.sidebar-backdrop');
        if (!bd) {
          bd = document.createElement('div');
          bd.className = 'sidebar-backdrop';
          document.body.appendChild(bd);
          bd.addEventListener('click', () => {
            sidebar.classList.remove('mobile-open');
            bd.classList.remove('visible');
          });
        }
        setTimeout(() => bd.classList.toggle('visible'), 10);
      } else {
        sidebar.classList.toggle('collapsed');
        topbar.classList.toggle('sidebar-collapsed');
        mainContent.classList.toggle('sidebar-collapsed');
      }
    });

    // Dropdowns
    const setupDropdown = (toggleId, dropId) => {
      const toggle = document.getElementById(toggleId);
      const drop = document.getElementById(dropId);
      if (!toggle || !drop) return;
      
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        // close others
        document.querySelectorAll('.notif-dropdown.show, .user-dropdown.show').forEach(el => {
          if (el !== drop) el.classList.remove('show');
        });
        drop.classList.toggle('show');
      });
      drop.addEventListener('click', e => e.stopPropagation());
    };
    
    setupDropdown('notifToggle', 'notifDropdown');
    setupDropdown('topbarUserToggle', 'userDropdown');
    setupDropdown('userMenuToggle', 'userDropdown'); // Sidebar bottom
    
    document.addEventListener('click', () => {
      document.querySelectorAll('.notif-dropdown, .user-dropdown').forEach(el => el.classList.remove('show'));
    });

    // Logout
    const doLogout = () => {
      sessionStorage.removeItem('ct_logged_in');
      sessionStorage.removeItem('ct_user');
      localStorage.removeItem('ct_logged_in');
      localStorage.removeItem('ct_user');
      window.location.href = 'login.html';
    };
    document.getElementById('logoutBtnNav')?.addEventListener('click', doLogout);
    document.getElementById('logoutBtnTop')?.addEventListener('click', doLogout);

    // Render Notifications
    const nList = document.getElementById('notifList');
    if (nList) {
      nList.innerHTML = CT_DATA.notifications.map(n => `
        <div class="notif-item">
          <i class="bi ${n.icon} notif-icon"></i>
          <div class="notif-content">
            <div class="notif-title">${n.title}</div>
            <div class="notif-msg">${n.msg}</div>
            <div class="notif-time">${n.time}</div>
          </div>
        </div>
      `).join('');
    }
  },

  // ── Navigation ──────────────────────────────────────────────────
  initNavigation() {
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigate(item.dataset.page);
        if (window.innerWidth <= 900) {
          document.getElementById('sidebar').classList.remove('mobile-open');
          document.querySelector('.sidebar-backdrop')?.classList.remove('visible');
        }
      });
    });
  },

  navigate(pageId) {
    if (!document.getElementById(pageId)) return;
    
    // Update active nav
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    document.querySelector(`.nav-item[data-page="${pageId}"]`)?.classList.add('active');
    
    // Update view
    document.querySelectorAll('.page-section').forEach(el => el.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    
    // Update hash
    window.location.hash = pageId;
    
    // Specific page init
    if (pageId === 'reports') this.initReportsPage();
    if (pageId === 'dashboard') this.updateDashboardCharts();
    if (pageId === 'myAttendance') this.renderMyAttendancePage();
  },

  // ── Dashboard Page ──────────────────────────────────────────────
  initDashboard() {
    this.updateDashboardStats();
    this.renderRecentScans();
    
    // Initialize chart if Chart.js is loaded
    if (typeof Chart !== 'undefined') {
      const ctx = document.getElementById('dashLineChart');
      if (ctx) {
        const weeklyData = this.getWeeklyChartData();
        this.charts.dash = new Chart(ctx, {
          type: 'line',
          data: {
            labels: CT_DATA.weeklyData.labels,
            datasets: [
              {
                label: 'Present',
                data: weeklyData.present,
                borderColor: '#2563EB',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
              },
              {
                label: 'Absent',
                data: weeklyData.absent,
                borderColor: '#EF4444',
                borderWidth: 2,
                borderDash: [5, 5],
                fill: false,
                tension: 0.4
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
              x: { grid: { display: false } }
            }
          }
        });
      }
    }
  },

  getWeeklyChartData() {
    const present = [...CT_DATA.weeklyData.present];
    const absent = [...CT_DATA.weeklyData.absent];
    
    // Dynamically update last element (e.g. Saturday) with today's live data
    const totalActive = CT_DATA.students.filter(s => s.status === 'active').length;
    const presentToday = CT_DATA.getPresentToday();
    const absentToday = totalActive - presentToday;
    
    present[present.length - 1] = presentToday;
    absent[absent.length - 1] = absentToday;
    
    return { present, absent };
  },

  updateDashboardStats() {
    const total = CT_DATA.students.length;
    const present = CT_DATA.getPresentToday();
    const pct = CT_DATA.getAttendancePct();
    
    const elTotal = document.getElementById('dashTotalStudents');
    const elPresent = document.getElementById('dashPresent');
    const elAbsent = document.getElementById('dashAbsent');
    const elPct = document.getElementById('dashAttPct');
    
    if (elTotal) elTotal.textContent = total;
    if (elPresent) elPresent.textContent = present;
    if (elAbsent) elAbsent.textContent = total - present;
    if (elPct) elPct.textContent = `${pct}%`;
    
    const bar = document.getElementById('dashAttBar');
    if (bar) {
      bar.style.width = `${pct}%`;
      if (pct < 75) { bar.className = 'ct-progress-bar danger'; }
      else if (pct < 85) { bar.className = 'ct-progress-bar warning'; }
      else { bar.className = 'ct-progress-bar success'; }
    }
  },

  renderRecentScans() {
    const container = document.getElementById('recentScansFeed');
    if (!container) return;
    
    container.innerHTML = CT_DATA.recentScans.map(scan => `
      <div class="activity-item animate-fade-in-up">
        <div class="activity-dot ${scan.status === 'absent' ? 'absent' : ''}"></div>
        <div class="activity-info">
          <div class="activity-name">${scan.name}</div>
          <div class="activity-meta">${scan.dept} • USN: ${scan.rfid}</div>
        </div>
        <div class="activity-time">${scan.time}</div>
      </div>
    `).join('');
  },

  updateDashboardCharts() {
    if (this.charts.dash) {
      const weeklyData = this.getWeeklyChartData();
      this.charts.dash.data.datasets[0].data = weeklyData.present;
      this.charts.dash.data.datasets[1].data = weeklyData.absent;
      this.charts.dash.update();
    }
  },

  // ── Student Dashboard Specifics ───────────────────────────────────
  renderStudentDashboardDetails() {
    const user = JSON.parse(sessionStorage.getItem('ct_user') || localStorage.getItem('ct_user') || '{}');
    if (user.role !== 'Student') return;

    const detailsContainer = document.getElementById('studentDashboardDetails');
    const statsGrid = document.querySelector('#dashboard .stats-grid');
    
    if (!detailsContainer) return;
    
    // Hide default admin stats grid
    if (statsGrid) statsGrid.style.display = 'none';
    detailsContainer.style.display = 'block';

    const hasScanned = CT_DATA.hasScannedToday(user.rfid);
    const todayStr = formatDateDisplay ? formatDateDisplay(new Date()) : new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
    
    // Find today's scan time if scanned
    let scanTime = '--:--';
    if (hasScanned) {
      const todayLogs = CT_DATA.getTodayAttendance();
      const myLog = todayLogs.find(a => a.rfid.toUpperCase() === user.rfid.toUpperCase());
      if (myLog) scanTime = myLog.time;
    }

    // Find last attendance date (excluding today)
    const pastLogs = CT_DATA.attendance.filter(a => a.rfid.toUpperCase() === user.rfid.toUpperCase() && a.date !== new Date().toISOString().slice(0,10));
    const lastAttendanceDate = pastLogs.length > 0 ? formatDateDisplay(new Date(pastLogs[0].date)) : 'N/A';

    // Calculate student personal stats
    const totalWorkingDays = 50;
    const daysPresent = CT_DATA.attendance.filter(a => a.rfid.toUpperCase() === user.rfid.toUpperCase() && a.status === 'present').length;
    const pct = Math.round((daysPresent / totalWorkingDays) * 100);

    detailsContainer.innerHTML = `
      <div class="row g-4 mb-4">
        <!-- Success alert -->
        ${hasScanned ? `
        <div class="col-12">
          <div class="alert alert-success d-flex align-items-center gap-2 mb-0 border-0 shadow-sm animate-fade-in-up" role="alert" style="border-radius: var(--radius-md); background: rgba(34, 197, 94, 0.1); color: var(--success); font-weight:600;">
            <i class="bi bi-check-circle-fill" style="font-size: 1.2rem;"></i>
            <div>✔ Attendance marked successfully.</div>
          </div>
        </div>
        ` : ''}

        <!-- Status Card -->
        <div class="col-md-6 col-lg-3">
          <div class="stat-card stat-card-success">
            <div class="stat-card-header">
              <div class="stat-card-icon"><i class="bi bi-calendar-check-fill"></i></div>
            </div>
            <div class="stat-card-value" style="font-size: 1.6rem; font-weight: 800; display: flex; align-items: center; gap: 8px;">
              ${hasScanned ? '<span class="text-success">✅ Present</span>' : '<span class="text-danger">❌ Absent</span>'}
            </div>
            <div class="stat-card-label">Attendance Status</div>
          </div>
        </div>

        <!-- Scan Time Card -->
        <div class="col-md-6 col-lg-3">
          <div class="stat-card stat-card-primary">
            <div class="stat-card-header">
              <div class="stat-card-icon"><i class="bi bi-clock-fill"></i></div>
            </div>
            <div class="stat-card-value" style="font-size: 1.6rem; font-weight: 800;">${scanTime}</div>
            <div class="stat-card-label">Today's Scan Time</div>
          </div>
        </div>

        <!-- Last Attendance Card -->
        <div class="col-md-6 col-lg-3">
          <div class="stat-card stat-card-secondary">
            <div class="stat-card-header">
              <div class="stat-card-icon"><i class="bi bi-calendar-event-fill"></i></div>
            </div>
            <div class="stat-card-value" style="font-size: 1.4rem; font-weight: 800;">${hasScanned ? todayStr : lastAttendanceDate}</div>
            <div class="stat-card-label">Last Attendance</div>
          </div>
        </div>

        <!-- Attendance Percentage Card -->
        <div class="col-md-6 col-lg-3">
          <div class="stat-card stat-card-warning">
            <div class="stat-card-header">
              <div class="stat-card-icon"><i class="bi bi-percent"></i></div>
            </div>
            <div class="stat-card-value" style="font-size: 1.8rem; font-weight: 800;">${pct}%</div>
            <div class="stat-card-label">Attendance Percentage</div>
            <div class="ct-progress mt-3">
              <div class="ct-progress-bar" id="studentDashAttBar" style="width: ${pct}%"></div>
            </div>
          </div>
        </div>
      </div>
    `;
    
    // Smooth progress bar update
    setTimeout(() => {
      const pbar = document.getElementById('studentDashAttBar');
      if (pbar) {
        if (pct < 75) pbar.className = 'ct-progress-bar danger';
        else if (pct < 85) pbar.className = 'ct-progress-bar warning';
        else pbar.className = 'ct-progress-bar success';
      }
    }, 50);
  },

  renderMyAttendancePage() {
    const user = JSON.parse(sessionStorage.getItem('ct_user') || localStorage.getItem('ct_user') || '{}');
    if (user.role !== 'Student') return;

    // Elements
    const myWorkingDays = document.getElementById('myWorkingDays');
    const myPresentDays = document.getElementById('myPresentDays');
    const myAbsentDays = document.getElementById('myAbsentDays');
    const myAttPct = document.getElementById('myAttPct');
    const myAttBar = document.getElementById('myAttBar');
    const tbody = document.getElementById('myAttendanceTableBody');

    if (!tbody) return;

    const totalWorkingDays = 50;
    const myLogs = CT_DATA.attendance.filter(a => a.rfid.toUpperCase() === user.rfid.toUpperCase());
    const daysPresent = myLogs.filter(a => a.status === 'present').length;
    const daysAbsent = totalWorkingDays - daysPresent;
    const pct = Math.round((daysPresent / totalWorkingDays) * 100);

    // Update stats cards
    if (myWorkingDays) myWorkingDays.textContent = totalWorkingDays;
    if (myPresentDays) myPresentDays.textContent = daysPresent;
    if (myAbsentDays) myAbsentDays.textContent = daysAbsent;
    if (myAttPct) myAttPct.textContent = `${pct}%`;
    
    // Update progress bar
    if (myAttBar) {
      myAttBar.style.width = `${pct}%`;
      if (pct < 75) { myAttBar.className = 'ct-progress-bar danger'; }
      else if (pct < 85) { myAttBar.className = 'ct-progress-bar warning'; }
      else { myAttBar.className = 'ct-progress-bar success'; }
    }

    // Render personal table logs
    if (myLogs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">No attendance logs found.</td></tr>`;
      return;
    }

    tbody.innerHTML = myLogs.map(a => `
      <tr>
        <td>
          <div class="fw-semibold">${a.date}</div>
          <div class="small text-muted">${a.time}</div>
        </td>
        <td>${user.deptFull || a.dept}</td>
        <td>Sem ${a.sem || user.sem}</td>
        <td class="font-monospace small text-muted">${a.rfid}</td>
        <td><span class="ct-badge ct-badge-success"><i class="bi bi-check-circle me-1"></i>Present</span></td>
      </tr>
    `).join('');
  },

  // ── RFID Scan Page ──────────────────────────────────────────────
  initRFIDPage() {
    // Populate test cards
    const grid = document.getElementById('testCardsGrid');
    if (grid) {
      grid.innerHTML = CT_DATA.students.slice(0, 6).map(s => `
        <div class="quick-rfid-btn" onclick="document.getElementById('rfidInput').value='${s.rfid}'; app.handleScan();">
          ${s.rfid}
          <div class="quick-rfid-name">${s.name.split(' ')[0]}</div>
        </div>
      `).join('');
    }
    this.videoStream = null;
  },

  toggleScanner(type) {
    const manBtn = document.getElementById('btnManualScanner');
    const camBtn = document.getElementById('btnCameraScanner');
    const manCon = document.getElementById('manualScannerContainer');
    const camCon = document.getElementById('cameraScannerContainer');

    if (type === 'manual') {
      manBtn.classList.add('active');
      camBtn.classList.remove('active');
      manCon.style.display = 'block';
      camCon.style.display = 'none';
      this.stopCamera();
    } else {
      camBtn.classList.add('active');
      manBtn.classList.remove('active');
      camCon.style.display = 'block';
      manCon.style.display = 'none';
      this.startCamera();
    }
  },

  async startCamera() {
    const video = document.getElementById('cameraPreview');
    if (!video) return;
    try {
      this.videoStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      video.srcObject = this.videoStream;
    } catch (err) {
      console.error("Camera error:", err);
      showToast('Camera Error', 'Could not access device camera.', 'danger');
    }
  },

  stopCamera() {
    if (this.videoStream) {
      this.videoStream.getTracks().forEach(track => track.stop());
      this.videoStream = null;
    }
  },

  simulateCameraScan() {
    if (!CT_DATA.students.length) return;
    const randomStudent = CT_DATA.students[Math.floor(Math.random() * CT_DATA.students.length)];
    const rfidInput = document.getElementById('rfidInput');
    if (rfidInput) rfidInput.value = randomStudent.rfid;
    this.handleScan();
  },

  handleScan() {
    const input = document.getElementById('rfidInput');
    const rfid = input.value.trim().toUpperCase();
    if (!rfid) return;
    
    input.value = '';
    
    // Simulate scan delay
    const anim = document.querySelector('.rfid-anim-inner');
    anim.innerHTML = '<div class="spinner-border text-white" style="width:2rem;height:2rem;"></div>';
    
    setTimeout(() => {
      anim.innerHTML = '<i class="bi bi-wifi"></i>';
      
      const res = CT_DATA.markAttendance(rfid);
      
      const resBox = document.getElementById('scanResult');
      resBox.className = `scan-result show ${res.status}`;
      
      let html = '';
      if (res.status === 'success') {
        const todayStr = formatDateDisplay ? formatDateDisplay(new Date()) : new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
        html = `
          <div class="scan-result-header text-success animate-fade-in-up">
            <i class="bi bi-check-circle-fill scan-result-icon"></i>
            <div>
              <div class="scan-result-title" style="font-weight: 700;">Attendance Marked Successfully</div>
            </div>
          </div>
          <div class="scan-result-info mt-2 animate-fade-in-up" style="display: flex; flex-direction: column; gap: 4px; font-size: 0.85rem; text-align: left; padding-left: 10px; border-left: 2px solid var(--success);">
            <div>Student Name: <strong>${res.student.name}</strong></div>
            <div>USN: <strong class="font-monospace">${res.student.rfid}</strong></div>
            <div>Department: <strong>${res.student.deptFull || res.student.dept}</strong></div>
            <div>Semester: <strong>${res.student.semFull || (res.student.sem + 'th Semester')}</strong></div>
            <div>Date: <strong>${todayStr}</strong></div>
            <div>Time: <strong>${res.time}</strong></div>
          </div>
        `;
      } else if (res.status === 'duplicate') {
        html = `
          <div class="scan-result-header text-warning animate-fade-in-up">
            <i class="bi bi-exclamation-triangle-fill scan-result-icon"></i>
            <div>
              <div class="scan-result-title" style="font-weight: 700;">Attendance Already Marked Today</div>
              <div class="small text-muted" style="font-size: 0.78rem; margin-top: 2px; font-weight: 500;">Today's attendance has already been recorded.</div>
            </div>
          </div>
        `;
      } else {
        html = `
          <div class="scan-result-header text-danger animate-fade-in-up">
            <i class="bi bi-x-circle-fill scan-result-icon"></i>
            <div>
              <div class="scan-result-title" style="font-weight: 700;">Invalid Student RFID</div>
              <div class="small text-muted" style="font-size: 0.78rem; margin-top: 2px; font-weight: 500;">Student Not Registered</div>
            </div>
          </div>
        `;
      }
      
      resBox.innerHTML = html;
      
      // Clear result after 5s
      setTimeout(() => {
        if (resBox.innerHTML === html) resBox.classList.remove('show');
      }, 5000);
      
      // Update views in real-time
      this.updateDashboardStats();
      this.renderRecentScans();
      this.updateDashboardCharts();
      this.updateReportsCharts();
      this.renderStudentDashboardDetails();
      this.renderMyAttendancePage();
      this.renderAttendanceLogs();
      this.renderStudents();
      
      // Update greeting badge if the logged in student is this one
      const user = JSON.parse(sessionStorage.getItem('ct_user') || localStorage.getItem('ct_user') || '{}');
      if (user.role === 'Student' && user.rfid.toUpperCase() === rfid && res.status === 'success') {
        const badge = document.getElementById('studentAttStatus');
        if (badge) {
          badge.className = 'ct-badge ct-badge-success d-inline-flex align-items-center gap-1 py-1 px-2';
          badge.innerHTML = '<i class="bi bi-check-circle-fill"></i>Present';
        }
      }

      // Show toast alert
      if (res.status === 'success') {
        showToast('Scanned', `${res.student.name} marked present.`, 'success');
      } else if (res.status === 'duplicate') {
        showToast('Info', 'Attendance already marked today.', 'warning');
      } else {
        showToast('Failed', 'Invalid RFID Card scanned.', 'danger');
      }
      
    }, 600);
  },

  // ── Students Page ───────────────────────────────────────────────
  initStudentsPage() {
    this.renderStudents();
    
    document.getElementById('studentSearch')?.addEventListener('input', () => this.renderStudents());
    document.getElementById('deptFilter')?.addEventListener('change', () => this.renderStudents());
  },

  renderStudents() {
    const tbody = document.getElementById('studentsTableBody');
    if (!tbody) return;
    
    const search = document.getElementById('studentSearch')?.value.toLowerCase() || '';
    const dept = document.getElementById('deptFilter')?.value || 'all';
    
    const filtered = CT_DATA.students.filter(s => {
      const matchSearch = s.name.toLowerCase().includes(search) || s.roll.toLowerCase().includes(search) || s.rfid.toLowerCase().includes(search);
      const matchDept = dept === 'all' || s.dept === dept;
      return matchSearch && matchDept;
    });
    
    document.getElementById('studentCount').textContent = filtered.length;
    
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No students found.</td></tr>`;
      return;
    }
    
    tbody.innerHTML = filtered.map(s => `
      <tr>
        <td>
          <div class="student-cell">
            <div class="ct-avatar ct-avatar-sm" style="background: ${CT_DATA.getDeptColor(s.dept)}">${CT_DATA.getInitials(s.name)}</div>
            <div>
              <div class="fw-semibold text-primary-color">${s.name}</div>
              <div class="small text-muted">${s.email}</div>
            </div>
          </div>
        </td>
        <td class="fw-medium">${s.roll || s.rfid}</td>
        <td><span class="ct-badge" style="background:${CT_DATA.getDeptColor(s.dept)}20;color:${CT_DATA.getDeptColor(s.dept)}">${s.dept} (Sem ${s.sem})</span></td>
        <td class="font-monospace text-muted small">${s.rfid}</td>
        <td>
          <span class="ct-badge ct-badge-${s.status === 'active' ? 'success' : 'danger'}">
            ${s.status}
          </span>
        </td>
        <td>
          <button class="btn-ct-icon" title="View Profile" onclick="app.viewStudent('${s.rfid}')"><i class="bi bi-eye"></i></button>
          <button class="btn-ct-icon ms-1" title="Edit"><i class="bi bi-pencil"></i></button>
          <button class="btn-ct-icon danger ms-1" title="Delete"><i class="bi bi-trash"></i></button>
        </td>
      </tr>
    `).join('');
  },

  viewStudent(rfid) {
    const student = CT_DATA.students.find(s => s.rfid === rfid);
    if (!student) return;

    const totalWorkingDays = 50;
    const studentLogs = CT_DATA.attendance.filter(a => a.rfid === rfid);
    const presentDays = studentLogs.filter(a => a.status === 'present').length;
    const absentDays = totalWorkingDays - presentDays;
    const attendancePct = Math.round((presentDays / totalWorkingDays) * 100);

    let perfStatus = '';
    let perfColor = '';
    if (attendancePct >= 85) { perfStatus = 'Excellent'; perfColor = 'success'; }
    else if (attendancePct >= 75) { perfStatus = 'Good'; perfColor = 'primary'; }
    else if (attendancePct >= 65) { perfStatus = 'Average'; perfColor = 'warning'; }
    else { perfStatus = 'Low Attendance'; perfColor = 'danger'; }

    const content = document.getElementById('studentProfileContent');
    if (!content) return;
    
    content.innerHTML = `
      <div class="row">
        <div class="col-md-4 text-center border-end py-3">
          <div class="ct-avatar ct-avatar-xl mx-auto mb-3" style="background: ${CT_DATA.getDeptColor(student.dept)}; width: 80px; height: 80px; font-size: 2rem;">
            ${CT_DATA.getInitials(student.name)}
          </div>
          <h5 class="fw-bold mb-1">${student.name}</h5>
          <div class="text-muted small font-monospace mb-2">${student.rfid}</div>
          <span class="ct-badge ct-badge-${perfColor} mb-3">${perfStatus}</span>
          
          <div class="text-start px-3 mt-4" style="font-size: 0.85rem;">
            <div class="mb-2"><strong>Dept:</strong> ${student.deptFull || student.dept}</div>
            <div class="mb-2"><strong>Sem:</strong> ${student.semFull || student.sem + 'th'}</div>
            <div class="mb-2"><strong>Section:</strong> ${student.section || 'A'}</div>
          </div>
        </div>
        <div class="col-md-8 py-3 px-4">
          <div class="row g-3 mb-4">
            <div class="col-4">
              <div class="stat-card p-2 text-center" style="background: rgba(37,99,235,0.05); border:1px solid rgba(37,99,235,0.1);">
                <div class="text-primary fw-bold fs-4">${attendancePct}%</div>
                <div class="small text-muted">Attendance</div>
              </div>
            </div>
            <div class="col-4">
              <div class="stat-card p-2 text-center" style="background: rgba(34,197,94,0.05); border:1px solid rgba(34,197,94,0.1);">
                <div class="text-success fw-bold fs-4">${presentDays}</div>
                <div class="small text-muted">Present</div>
              </div>
            </div>
            <div class="col-4">
              <div class="stat-card p-2 text-center" style="background: rgba(239,68,68,0.05); border:1px solid rgba(239,68,68,0.1);">
                <div class="text-danger fw-bold fs-4">${absentDays}</div>
                <div class="small text-muted">Absent</div>
              </div>
            </div>
          </div>
          
          <h6 class="fw-semibold mb-3">Attendance Trend</h6>
          <div style="height: 150px; position: relative;">
            <canvas id="studentProfileChart"></canvas>
          </div>
          
          <h6 class="fw-semibold mb-2 mt-4">Recent Scans</h6>
          <div class="small" style="max-height: 120px; overflow-y: auto;">
            ${studentLogs.slice(0, 5).map(log => `
              <div class="d-flex justify-content-between border-bottom py-2">
                <div><i class="bi bi-calendar me-2 text-muted"></i>${log.date}</div>
                <div class="text-muted"><i class="bi bi-clock me-1"></i>${log.time}</div>
              </div>
            `).join('')}
            ${studentLogs.length === 0 ? '<div class="text-muted">No recent scans found.</div>' : ''}
          </div>
        </div>
      </div>
    `;

    openModal('studentProfileModal');

    // Init Chart
    if (typeof Chart !== 'undefined') {
      setTimeout(() => {
        const ctx = document.getElementById('studentProfileChart');
        if (ctx) {
          new Chart(ctx, {
            type: 'bar',
            data: {
              labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
              datasets: [{
                label: 'Present Days',
                data: [4, 5, 3, 5],
                backgroundColor: '#2563EB',
                borderRadius: 4
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true, max: 5 } }
            }
          });
        }
      }, 100);
    }
  },

  handleAddStudentSubmit() {
    const name = document.getElementById('addStudentName').value.trim();
    const roll = document.getElementById('addStudentRoll').value.trim();
    const dept = document.getElementById('addStudentDept').value;
    const rfid = document.getElementById('addStudentRFID').value.trim().toUpperCase();
    
    if (!name || !roll || !rfid) return;
    
    const newStudent = {
      rfid,
      name,
      dept,
      deptFull: dept === 'CSE' ? 'Computer Science' : dept === 'ECE' ? 'Electronics & Communication' : dept === 'IT' ? 'Information Technology' : dept === 'ISE' ? 'Information Science' : 'Mechanical Engineering',
      sem: 6,
      semFull: '6th Semester',
      roll,
      email: `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}@classtrack.demo`,
      phone: '9876543200',
    };
    
    CT_DATA.addStudent(newStudent);
    
    showToast('Success', `${name} registered successfully.`, 'success');
    closeModal('addStudentModal');
    
    // Reset form
    document.getElementById('addStudentForm').reset();
    
    // Update views in real-time
    this.renderStudents();
    this.initRFIDPage();
    this.updateDashboardStats();
    this.updateReportsCharts();
  },

  // ── Attendance Page ─────────────────────────────────────────────
  initAttendancePage() {
    this.renderAttendanceLogs();
    document.getElementById('attSearch')?.addEventListener('input', () => this.renderAttendanceLogs());
    document.getElementById('attDate')?.addEventListener('change', () => this.renderAttendanceLogs());
  },

  renderAttendanceLogs() {
    const tbody = document.getElementById('attendanceTableBody');
    if (!tbody) return;
    
    const search = document.getElementById('attSearch')?.value.toLowerCase() || '';
    const date = document.getElementById('attDate')?.value || '';
    
    const filtered = CT_DATA.attendance.filter(a => {
      const matchSearch = a.name.toLowerCase().includes(search) || a.rfid.toLowerCase().includes(search);
      const matchDate = date === '' || a.date === date;
      return matchSearch && matchDate;
    });
    
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">No records found for selected date.</td></tr>`;
      return;
    }
    
    tbody.innerHTML = filtered.map(a => `
      <tr>
        <td>
          <div class="fw-semibold">${a.date}</div>
          <div class="small text-muted">${a.time}</div>
        </td>
        <td class="fw-medium">${a.name}</td>
        <td>${a.dept} (Sem ${a.sem})</td>
        <td class="font-monospace small text-muted">${a.rfid}</td>
        <td><span class="ct-badge ct-badge-success"><i class="bi bi-check-circle me-1"></i>Present</span></td>
      </tr>
    `).join('');
  },

  // ── Reports Page ────────────────────────────────────────────────
  initReportsPage() {
    if (typeof Chart === 'undefined') return;
    
    // Calculate Pie Chart counts dynamically
    const counts = { CSE: 0, ECE: 0, IT: 0, MECH: 0, ISE: 0 };
    CT_DATA.students.forEach(s => {
      if (s.status === 'active' && counts[s.dept] !== undefined) {
        counts[s.dept]++;
      }
    });

    // Dept Pie Chart
    const pieCtx = document.getElementById('deptPieChart');
    if (pieCtx && !this.charts.pie) {
      this.charts.pie = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
          labels: Object.keys(counts),
          datasets: [{
            data: Object.values(counts),
            backgroundColor: ['#2563EB', '#7C3AED', '#059669', '#D97706', '#06B6D4'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: {
            legend: { position: 'right' }
          }
        }
      });
    }
    
    // Monthly trend (Bar chart)
    const todayPct = CT_DATA.getAttendancePct();
    const percent = [...CT_DATA.monthlyTrend.percent];
    percent[percent.length - 1] = todayPct;

    const barCtx = document.getElementById('monthlyTrendChart');
    if (barCtx && !this.charts.bar) {
      this.charts.bar = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: CT_DATA.monthlyTrend.labels,
          datasets: [{
            label: 'Attendance %',
            data: percent,
            backgroundColor: '#3B82F6',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, max: 100 }
          }
        }
      });
    }
  },

  updateReportsCharts() {
    if (this.charts.pie) {
      const counts = { CSE: 0, ECE: 0, IT: 0, MECH: 0, ISE: 0 };
      CT_DATA.students.forEach(s => {
        if (s.status === 'active' && counts[s.dept] !== undefined) {
          counts[s.dept]++;
        }
      });
      this.charts.pie.data.datasets[0].data = Object.values(counts);
      this.charts.pie.update();
    }
    
    if (this.charts.bar) {
      const todayPct = CT_DATA.getAttendancePct();
      const percent = [...CT_DATA.monthlyTrend.percent];
      percent[percent.length - 1] = todayPct;
      this.charts.bar.data.datasets[0].data = percent;
      this.charts.bar.update();
    }
  }
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
