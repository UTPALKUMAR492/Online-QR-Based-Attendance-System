import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import './layout.css';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="header-inner">
          <Link to="/" className="brand">QR Attendance</Link>
          <nav className="nav">
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            {user && user.role === 'TEACHER' && <Link to="/teacher">Teacher</Link>}
            {user && user.role === 'STUDENT' && <Link to="/student">Student</Link>}
          </nav>
          <div className="header-actions">
            {user ? (
              <>
                <div className="user-badge">{user.name}</div>
                <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
              </>
            ) : null}
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="container">{children}</div>
      </main>

      <footer className="app-footer">
        <div className="container">© {new Date().getFullYear()} QR Attendance — Internship Project</div>
      </footer>
    </div>
  );
};

export default Layout;
