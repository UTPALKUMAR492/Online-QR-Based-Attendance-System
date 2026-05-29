# Role-Based QR Code Attendance System

## Architecture
- Backend: Node.js + Express
- Database: MongoDB Atlas with Mongoose
- Frontend: React + Vite
- Auth: JWT-based role-aware authentication
- QR Code workflows: Teacher generates a short-lived session token, student scans QR code in browser camera

## Backend Setup
1. Open terminal in `backend`
2. Run `npm install`
3. Copy `.env.example` to `.env`
4. Update `MONGO_URI`, `JWT_SECRET`, and `FRONTEND_URL`
5. Start backend with `npm run dev`

## Frontend Setup
1. Open terminal in `frontend`
2. Run `npm install`
3. Start frontend with `npm run dev`
4. Default local access: `http://localhost:5173`

## Notes
- Teacher and Student accounts should be seeded or registered with `/api/auth/register`.
- Teacher creates classes and generates attendance sessions.
- Student scans QR with browser camera and backend verifies token, expiry, and duplicate attendance.
