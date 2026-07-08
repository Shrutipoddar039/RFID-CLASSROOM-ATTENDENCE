# ClassTrack — Automatic RFID Attendance System (Frontend Simulation)

Frontend-only B.Tech project. No backend, no database — all data is mocked in JavaScript.

**Stack:** HTML5, CSS3, Vanilla JS, Bootstrap 5, Bootstrap Icons, Google Fonts (Sora + Inter), Chart.js.

## Build progress

- [x] 1. Login Page — `login.html`
- [ ] 2. Dashboard
- [ ] 3. Student Registration
- [ ] 4. Student List
- [ ] 5. RFID Scan Page
- [ ] 6. Attendance History
- [ ] 7. Reports Page
- [ ] 8. Analytics Page
- [ ] 9. Settings Page

## Folder structure

```
rfid-attendance-frontend/
├── index.html          (redirects to login.html)
├── login.html
├── css/
│   ├── style.css        (design tokens + component/page styles)
│   └── responsive.css   (breakpoint overrides)
├── js/
│   └── main.js          (shared behaviour; page-specific JS added per page)
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
└── README.md
```

## Demo login

- Username: `admin`
- Password: `admin123`

(Any other combination shows a "login failed" toast — this is a UI simulation only.)
