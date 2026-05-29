# Role-Based QR Code Attendance System

A **production-ready, full-stack MERN application** for classroom attendance tracking using QR codes. Teachers generate 5-minute QR sessions; students scan with their browser camera. Includes real-time attendance counter, SSE updates, class history, and industry-level UI.

## ✨ Features
- **Role-Based Auth**: Teacher & Student accounts with JWT
- **QR Code Sessions**: 5-minute auto-expiring tokens (MongoDB TTL index)
- **Real-Time Updates**: Server-Sent Events (SSE) for live attendance counter
- **Duplicate Prevention**: Compound unique index on `{ sessionId, studentId }`
- **Server-Side Validation**: Token verification, expiry check, anti-proxy measures
- **Teacher Dashboard**: Create classes, generate sessions, view attendee list, stop sessions early
- **Student Dashboard**: Scan QR with browser camera, instant feedback
- **Class History**: View past sessions with attendance counts
- **Modern UI**: Dark theme design system, responsive layout, reusable components
- **Seed Script**: Demo data for quick testing

---

## 🏗️ Architecture
| Layer | Tech |
|-------|------|
| Backend | Node.js + Express |
| Database | MongoDB Atlas + Mongoose |
| Frontend | React + Vite |
| Auth | JWT (6-hour expiry) |
| Real-Time | Server-Sent Events (SSE) |
| QR Scanner | `@zxing/browser` |
| QR Generator | `react-qr-code` |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm 8+
- MongoDB Atlas account (or local MongoDB)
- Git

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

**Update `.env`:**
```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/attendance?retryWrites=true&w=majority
JWT_SECRET=YourSuperSecretKeyHere123
FRONTEND_URL=http://localhost:5173
```

**Seed Demo Accounts:**
```bash
npm run seed
```
Creates:
- Teacher: `teacher@example.com` / `password123`
- Students: `alice@example.com`, `bob@example.com`, `charlie@example.com` (all `/password123`)
- Demo Class: "Demo 101"

**Start Backend:**
```bash
npm run dev
```
Server runs on `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
App runs on `http://localhost:5173`

---

## 📱 Demo Walkthrough

### As a Teacher
1. Navigate to `http://localhost:5173/login`
2. Login: `teacher@example.com` / `password123`
3. Create a class (e.g., "CS101 Lecture")
4. Select the class from the list
5. Click **"Generate Attendance Session"**
6. A QR code displays with a 5-minute countdown
7. Watch the **Live Count** update in real-time as students scan
8. Click **"Stop Session"** to end early
9. View **Attendees** and **History**

### As a Student
1. Navigate to `http://localhost:5173/register`
2. Create account with role = "Student" (or use existing: `alice@example.com` / `password123`)
3. Login to student dashboard
4. Click **"Scan QR Code"** to activate camera
5. Point camera at the teacher's QR code
6. Backend processes scan: validates token → checks expiry → prevents duplicates
7. See success message and attendance is marked

---

## 🔐 Security & Anti-Proxy

**Implemented:**
- ✅ Short-lived tokens: 5-minute TTL with server-side expiry validation
- ✅ Duplicate prevention: Compound unique DB index `{ sessionId, studentId }`
- ✅ Sequential validation in `/api/attendance/scan`: token → expiry → uniqueness
- ✅ Password hashing: bcrypt with salt rounds = 10
- ✅ JWT auth: 6-hour token expiry for API calls
- ✅ Real-time visibility: SSE updates reduce manipulation opportunities

**Recommended (Production):**
- Rate-limit scan attempts per student (use `express-rate-limit`)
- Enable HTTPS and strong JWT secret rotation
- Add IP-based geolocation checks for suspicious clusters
- Implement audit logging for compliance
- Use environment-specific CORS policies

---

## 📚 API Endpoints

### Auth
- `POST /api/auth/register` — Create account (role = TEACHER | STUDENT)
- `POST /api/auth/login` — Returns JWT token

### Classes (Teacher-Only)
- `GET /api/classes` — List teacher's classes
- `POST /api/classes` — Create class
- `GET /api/classes/:classId` — Class details + active session
- `GET /api/classes/:classId/history` — Session history with counts

### Sessions (Teacher-Only)
- `POST /api/sessions` — Create session (returns `uniqueToken`, 5-min expiry)
- `GET /api/sessions/class/:classId` — Active session for class
- `PATCH /api/sessions/:sessionId/expire` — Stop session early

### Attendance (Authenticated)
- `POST /api/attendance/scan` — Student scans QR token
  - Validation order: token exists → not expired → not duplicate
- `GET /api/attendance/session/:sessionId/count` — Live count (teacher)
- `GET /api/attendance/session/:sessionId/list` — Attendee list (teacher)
- `GET /api/attendance/session/:sessionId/stream?token=<jwt>` — SSE event stream (teacher)

---

## 📁 Project Structure

```
OnlineQRAttendanceSystem/
├── backend/
│   ├── src/
│   │   ├── config/db.js              # MongoDB connection
│   │   ├── models/                   # Schemas: User, Class, Session, Attendance
│   │   ├── controllers/              # Business logic
│   │   ├── routes/                   # API endpoints
│   │   ├── middleware/               # Auth, role, error handling
│   │   ├── utils/events.js           # EventEmitter for SSE
│   │   ├── scripts/seed.js           # Demo data
│   │   └── server.js                 # App entry
│   ├── .env.example
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/               # Button, Card, Layout, QRScanner, QRCodeGenerator
│   │   ├── pages/                    # Login, Register, Teacher/Student Dashboards
│   │   ├── auth/AuthProvider.jsx     # JWT context
│   │   ├── api/apiClient.js          # Axios instance
│   │   ├── App.jsx                   # Routes
│   │   ├── main.jsx
│   │   └── styles.css                # Modern dark theme
│   ├── .env.example
│   ├── vite.config.js
│   ├── package.json
│   └── index.html
├── .gitignore
└── README.md (this file)
```

---

## 🎨 UI Design System
- **Color Scheme**: Dark theme with accent gradients (indigo → cyan)
- **Components**: Reusable Button, Card, Layout with header/footer
- **Responsive**: Works on desktop, tablet, mobile
- **Accessibility**: Semantic HTML, keyboard navigation

---

## 🧪 Testing the Flows

**Test Duplicate Prevention:**
```bash
# Teacher generates session (5 min)
# Student 1 scans → success
# Student 1 scans again → error "Attendance already marked"
```

**Test Expiry:**
```bash
# Teacher generates session
# Wait for countdown to 0 or click "Stop Session"
# Student tries to scan → error "QR Code has expired"
```

**Test Real-Time Updates:**
- Open teacher dashboard in one browser
- Open student dashboard in another
- Student scans → teacher's **Live Count** increments instantly (SSE or polling)

---

## 🔧 Development Notes

### Available Scripts

**Backend:**
```bash
npm install        # Install dependencies
npm run dev        # Start with nodemon (auto-reload)
npm run seed       # Seed demo accounts & class
npm start          # Start production server
```

**Frontend:**
```bash
npm install        # Install dependencies
npm run dev        # Start Vite dev server
npm run build      # Build for production
npm run serve      # Preview production build
```

### Environment Variables

**Backend (.env):**
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — Secret key for JWT signing
- `PORT` — Server port (default 5000)
- `FRONTEND_URL` — CORS origin

**Frontend (.env):**
- `VITE_API_URL` — Backend API URL (default `http://localhost:5000`)

---

## 📝 Database Models

### User
```javascript
{ name, email (unique), password (hashed), role: "TEACHER" | "STUDENT", timestamps }
```

### Class
```javascript
{ className, subjectCode, teacherId (ref User), timestamps }
```

### Session
```javascript
{ classId (ref Class), uniqueToken (unique), createdAt, expiresAt, TTL index }
// Expires 5 minutes after creation; MongoDB removes automatically
```

### Attendance
```javascript
{ sessionId (ref Session), studentId (ref User), scanTime, unique index: {sessionId, studentId} }
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| `MONGO_URI required` | Set `MONGO_URI` in `backend/.env` |
| Camera not working | Browser needs HTTPS or localhost; check camera permissions |
| QR code won't scan | Ensure brightness/focus; try a different device |
| Real-time count not updating | Check SSE connection in browser DevTools Network tab |
| JWT expired | Login again to refresh token |

---

## 📄 License
MIT — Internship Project

---

## 👤 Author
Created for internship: Role-Based QR Code Attendance System  
GitHub: [UTPALKUMAR492](https://github.com/UTPALKUMAR492/Online-QR-Based-Attendance-System)
