/* ================================================================
   CLASSTRACK — Demo Data Store & LocalStorage Sync
   ================================================================ */

const CT_DATA = {
  // Professor Accounts
  professors: [
    { id: 'professor', password: 'prof123', name: 'Dr. Rajesh Kumar', dept: 'CSE', deptFull: 'Computer Science Engineering', email: 'rajesh.kumar@classtrack.edu', phone: '9900112233' },
    { id: 'prof002',   password: 'pass123',  name: 'Dr. Priya Nair',   dept: 'ECE', deptFull: 'Electronics & Communication',  email: 'priya.nair@classtrack.edu',   phone: '9900112244' },
  ],
  // Default Students (in case local storage is empty)
  students: [
    { id: 1,  rfid: '23BTRIS039', name: 'Shruti Poddar',   dept: 'ISE', deptFull: 'Information Science', sem: 6, semFull: '6th Semester', section: 'A', roll: 'IS23039', email: 'shruti.poddar@classtrack.demo', phone: '9876543210', status: 'active' },
    { id: 2,  rfid: '23BTRIS021', name: 'Aarav Sharma',    dept: 'ECE', deptFull: 'Electronics & Communication', sem: 6, semFull: '6th Semester', section: 'B', roll: 'EC23021', email: 'aarav@classtrack.demo',    phone: '9876543211', status: 'active' },
    { id: 3,  rfid: '23BTRIS045', name: 'Priya Patel',     dept: 'CSE', deptFull: 'Computer Science', sem: 6, semFull: '6th Semester', section: 'A', roll: 'CS23045', email: 'priya@classtrack.demo',    phone: '9876543212', status: 'active' },
    { id: 4,  rfid: '23BTRIS067', name: 'Rohan Verma',     dept: 'MECH', deptFull: 'Mechanical Engineering', sem: 6, semFull: '6th Semester', section: 'C', roll: 'ME23067', email: 'rohan@classtrack.demo',    phone: '9876543213', status: 'active' },
    { id: 5,  rfid: '23BTRIS102', name: 'Sneha Reddy',     dept: 'ISE', deptFull: 'Information Science', sem: 6, semFull: '6th Semester', section: 'A', roll: 'IS23102', email: 'sneha@classtrack.demo',    phone: '9876543214', status: 'active' },
    { id: 6,  rfid: '23BTRIS084', name: 'Karan Singh',     dept: 'IT', deptFull: 'Information Technology', sem: 6, semFull: '6th Semester', section: 'B', roll: 'IT23084', email: 'karan@classtrack.demo',    phone: '9876543215', status: 'active' },
    { id: 7,  rfid: '23BTRIS002', name: 'Arjun Singh',     dept: 'ECE', deptFull: 'Electronics & Communication', sem: 6, semFull: '6th Semester', section: 'A', roll: 'EC23002', email: 'arjun@classtrack.demo',    phone: '9876543216', status: 'active' },
    { id: 8,  rfid: '23BTRIS003', name: 'Meera Krishnan',  dept: 'CSE', deptFull: 'Computer Science', sem: 6, semFull: '6th Semester', section: 'B', roll: 'CS23003', email: 'meera@classtrack.demo',    phone: '9876543217', status: 'inactive' },
    { id: 9,  rfid: '23BTRIS004', name: 'Vikram Patel',    dept: 'MECH', deptFull: 'Mechanical Engineering', sem: 6, semFull: '6th Semester', section: 'A', roll: 'ME23004', email: 'vikram@classtrack.demo',   phone: '9876543218', status: 'active' },
    { id: 10, rfid: '23BTRIS005', name: 'Aisha Khan',      dept: 'IT', deptFull: 'Information Technology', sem: 6, semFull: '6th Semester', section: 'C', roll: 'IT23005', email: 'aisha@classtrack.demo',    phone: '9876543219', status: 'active' },
    { id: 11, rfid: '23BTRIS011', name: 'Divya Pillai',    dept: 'CSE', deptFull: 'Computer Science', sem: 6, semFull: '6th Semester', section: 'A', roll: 'CS23011', email: 'divya@classtrack.demo',    phone: '9876543220', status: 'active' },
    { id: 12, rfid: '23BTRIS012', name: 'Ananya Bose',     dept: 'ECE', deptFull: 'Electronics & Communication', sem: 6, semFull: '6th Semester', section: 'B', roll: 'EC23012', email: 'ananya@classtrack.demo',   phone: '9876543221', status: 'active' },
    { id: 13, rfid: '23BTRIS013', name: 'Siddharth Joshi', dept: 'IT', deptFull: 'Information Technology', sem: 6, semFull: '6th Semester', section: 'A', roll: 'IT23013', email: 'siddharth@classtrack.demo',phone: '9876543222', status: 'active' },
    { id: 14, rfid: '23BTRIS014', name: 'Pooja Iyer',      dept: 'MECH', deptFull: 'Mechanical Engineering', sem: 6, semFull: '6th Semester', section: 'C', roll: 'ME23014', email: 'pooja@classtrack.demo',    phone: '9876543223', status: 'inactive' },
    { id: 15, rfid: '23BTRIS015', name: 'Nivedita Roy',    dept: 'CSE', deptFull: 'Computer Science', sem: 6, semFull: '6th Semester', section: 'B', roll: 'CS23015', email: 'nivedita@classtrack.demo', phone: '9876543224', status: 'active' },
  ],
  attendance: [],
  recentScans: [],
  
  weeklyData: {
    labels: ['Mon','Tue','Wed','Thu','Fri','Sat'],
    present: [11, 13, 10, 12, 10, 9],
    absent:  [4,  2,  5,  3,  5,  6],
  },
  
  deptData: {
    labels: ['CSE', 'ECE', 'IT', 'MECH', 'ISE'],
    counts: [5, 3, 3, 2, 2],
  },
  
  monthlyTrend: {
    labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul'],
    percent: [82, 85, 79, 88, 86, 91, 87],
  },
  
  notifications: [
    { icon: 'bi-check-circle-fill text-success', title: 'Attendance Marked', msg: 'Shruti Poddar scanned in at 09:02 AM', time: '2m ago' },
    { icon: 'bi-exclamation-triangle-fill text-warning', title: 'Low Attendance Alert', msg: 'Meera Krishnan below 75% attendance', time: '15m ago' },
    { icon: 'bi-person-plus-fill text-primary', title: 'New Student Added', msg: 'Pooja Iyer added to MECH Sem 6', time: '1h ago' },
    { icon: 'bi-x-circle-fill text-danger', title: 'Invalid RFID Scan', msg: 'Unknown card scanned at 08:55 AM', time: '2h ago' },
  ],
};

// ── Generator Function for Mock 50 Days Attendance ────────────────
function generateMockAttendance(students) {
  const attendance = [];
  const now = new Date();
  
  // We want to generate 50 working days of history
  let daysGenerated = 0;
  let currentDate = new Date(now);
  currentDate.setDate(currentDate.getDate() - 1); // Start from yesterday
  
  const dates = [];
  while (daysGenerated < 50) {
    if (currentDate.getDay() !== 0) { // Skip Sunday
      dates.push(new Date(currentDate));
      daysGenerated++;
    }
    currentDate.setDate(currentDate.getDate() - 1);
  }
  
  let idCounter = 1;
  students.forEach(student => {
    // Determine target present count (between 40 and 46 days present out of 50)
    const targetPresent = Math.floor(Math.random() * 7) + 40; 
    
    const shuffledDates = [...dates].sort(() => 0.5 - Math.random());
    const presentDates = shuffledDates.slice(0, targetPresent);
    
    presentDates.forEach(date => {
      const dateStr = date.toISOString().slice(0, 10);
      
      // Random scan time between 08:50 AM and 09:20 AM
      const min = Math.floor(Math.random() * 30);
      const hourVal = min < 10 ? '09' : '08';
      const minVal = min < 10 ? '0' + min : 50 + (min - 10);
      const timeStr = `${hourVal}:${minVal} AM`;
      
      attendance.push({
        id: idCounter++,
        rfid: student.rfid,
        studentId: student.id,
        name: student.name,
        dept: student.dept,
        sem: student.sem,
        date: dateStr,
        time: timeStr,
        status: 'present'
      });
    });
  });
  
  // Sort attendance by date desc, time desc
  attendance.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.time.localeCompare(a.time);
  });
  
  return attendance;
}

// ── Initialize Local Storage ──────────────────────────────────────
const savedStudents = localStorage.getItem('ct_students');
if (savedStudents) {
  CT_DATA.students = JSON.parse(savedStudents);
} else {
  localStorage.setItem('ct_students', JSON.stringify(CT_DATA.students));
}

const savedAttendance = localStorage.getItem('ct_attendance');
if (savedAttendance) {
  CT_DATA.attendance = JSON.parse(savedAttendance);
} else {
  const generated = generateMockAttendance(CT_DATA.students);
  CT_DATA.attendance = generated;
  localStorage.setItem('ct_attendance', JSON.stringify(generated));
}

const savedRecentScans = localStorage.getItem('ct_recentScans');
if (savedRecentScans) {
  CT_DATA.recentScans = JSON.parse(savedRecentScans);
} else {
  // Take top 5 entries from attendance
  const initialRecent = CT_DATA.attendance.slice(0, 5).map(a => ({
    rfid: a.rfid,
    name: a.name,
    dept: a.dept,
    time: a.time,
    status: 'present'
  }));
  CT_DATA.recentScans = initialRecent;
  localStorage.setItem('ct_recentScans', JSON.stringify(initialRecent));
}

// ── Computed helpers ──────────────────────────────────────────────
CT_DATA.getTodayAttendance = function() {
  const today = new Date().toISOString().slice(0,10);
  return this.attendance.filter(a => a.date === today);
};

CT_DATA.getPresentToday = function() {
  return this.getTodayAttendance().filter(a => a.status === 'present').length;
};

CT_DATA.getAttendancePct = function() {
  const total = this.students.filter(s => s.status === 'active').length;
  const present = this.getPresentToday();
  return total > 0 ? Math.round((present / total) * 100) : 0;
};

CT_DATA.getStudentByRFID = function(rfid) {
  return this.students.find(s => s.rfid.toUpperCase() === rfid.toUpperCase()) || null;
};

CT_DATA.hasScannedToday = function(rfid) {
  const today = new Date().toISOString().slice(0,10);
  return this.attendance.some(a => a.rfid.toUpperCase() === rfid.toUpperCase() && a.date === today);
};

CT_DATA.markAttendance = function(rfid) {
  const student = this.getStudentByRFID(rfid);
  if (!student) return { status: 'invalid', message: 'Invalid RFID Card', student: null };
  if (this.hasScannedToday(rfid)) return { status: 'duplicate', message: 'Attendance Already Marked Today', student };
  
  const now = new Date();
  let hours = now.getHours();
  let minutes = now.getMinutes();
  let ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; 
  minutes = minutes < 10 ? '0' + minutes : minutes;
  const time = `${hours}:${minutes} ${ampm}`;
  const date = now.toISOString().slice(0,10);
  
  const entry = {
    id: this.attendance.length + 1, rfid, studentId: student.id,
    name: student.name, dept: student.dept, sem: student.sem, date, time, status: 'present',
  };
  
  // Add to arrays
  this.attendance.unshift(entry);
  this.recentScans.unshift({ rfid, name: student.name, dept: student.dept, time, status: 'present' });
  if (this.recentScans.length > 10) this.recentScans.pop();
  
  // Persist back to LocalStorage
  localStorage.setItem('ct_attendance', JSON.stringify(this.attendance));
  localStorage.setItem('ct_recentScans', JSON.stringify(this.recentScans));
  
  return { status: 'success', message: 'Attendance Marked Successfully', student, time };
};

CT_DATA.addStudent = function(studentObj) {
  studentObj.id = this.students.length + 1;
  studentObj.status = 'active';
  this.students.unshift(studentObj);
  localStorage.setItem('ct_students', JSON.stringify(this.students));
  
  // Generate past attendance history for this new student (86% attendance rate)
  const newStudentHistory = [];
  const daysLimit = 50;
  const skipCount = 7; 
  
  let current = new Date();
  let dayOffset = 1; 
  let loggedDays = 0;
  
  while (loggedDays < daysLimit) {
    let pastDate = new Date(current);
    pastDate.setDate(current.getDate() - dayOffset);
    dayOffset++;
    
    if (pastDate.getDay() === 0) continue;
    
    loggedDays++;
    if (loggedDays <= skipCount) {
      continue;
    }
    
    const dateStr = pastDate.toISOString().slice(0,10);
    const min = Math.floor(Math.random() * 30);
    const hourVal = min < 10 ? '09' : '08';
    const minVal = min < 10 ? '0' + min : 50 + (min - 10);
    const timeStr = `${hourVal}:${minVal} AM`;
    
    newStudentHistory.push({
      id: this.attendance.length + newStudentHistory.length + 1,
      rfid: studentObj.rfid,
      studentId: studentObj.id,
      name: studentObj.name,
      dept: studentObj.dept,
      sem: studentObj.sem,
      date: dateStr,
      time: timeStr,
      status: 'present'
    });
  }
  
  this.attendance = [...this.attendance, ...newStudentHistory];
  this.attendance.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.time.localeCompare(a.time);
  });
  
  localStorage.setItem('ct_attendance', JSON.stringify(this.attendance));
  return studentObj;
};

CT_DATA.getInitials = function(name) {
  return name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase();
};

CT_DATA.getDeptColor = function(dept) {
  const map = { CSE: '#2563EB', ECE: '#7C3AED', IT: '#059669', MECH: '#D97706', ISE: '#06B6D4' };
  return map[dept] || '#6B7280';
};

CT_DATA.save = function() {
  localStorage.setItem('ct_students', JSON.stringify(this.students));
  localStorage.setItem('ct_attendance', JSON.stringify(this.attendance));
  localStorage.setItem('ct_recentScans', JSON.stringify(this.recentScans));
};

CT_DATA.getStudentAttendancePct = function(rfid) {
  const totalWorkingDays = 50;
  const daysPresent = this.attendance.filter(a => a.rfid.toUpperCase() === rfid.toUpperCase() && a.status === 'present').length;
  return Math.min(100, Math.round((daysPresent / totalWorkingDays) * 100));
};

CT_DATA.getPerformanceStatus = function(pct) {
  if (pct >= 90) return { label: 'Excellent',     cls: 'ct-badge-success',  icon: 'bi-trophy-fill' };
  if (pct >= 75) return { label: 'Good',           cls: 'ct-badge-primary',  icon: 'bi-patch-check-fill' };
  if (pct >= 60) return { label: 'Average',        cls: 'ct-badge-warning',  icon: 'bi-dash-circle-fill' };
  return           { label: 'Low Attendance',  cls: 'ct-badge-danger',   icon: 'bi-exclamation-triangle-fill' };
};

CT_DATA.getStudentMonthlyData = function(rfid) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const totals  = new Array(12).fill(0);
  const present = new Array(12).fill(0);
  this.attendance.forEach(a => {
    if (a.rfid.toUpperCase() !== rfid.toUpperCase()) return;
    const d = new Date(a.date);
    const m = d.getMonth();
    totals[m]++;
    if (a.status === 'present') present[m]++;
  });
  // Only include months that have data
  const labels = [];
  const data   = [];
  for (let i = 0; i < 12; i++) {
    if (totals[i] > 0) { labels.push(months[i]); data.push(present[i]); }
  }
  return { labels, data };
};
