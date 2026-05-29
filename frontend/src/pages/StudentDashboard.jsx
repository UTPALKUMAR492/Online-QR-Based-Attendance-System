import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { useAuth } from '../auth/AuthProvider';
import QRScanner from '../components/QRScanner';

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scanActive, setScanActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Tap scan to mark attendance');
  const [loading, setLoading] = useState(false);

  const handleScan = async (token) => {
    if (!token) return;
    setLoading(true);
    setScanActive(false);
    try {
      const response = await apiClient.post('/api/attendance/scan', { token });
      setStatusMessage(response.message || 'Attendance marked successfully');
    } catch (err) {
      setStatusMessage(err.message || 'Scan failed');
    } finally {
      setLoading(false);
    }
  };

  const handleError = (message) => {
    setStatusMessage(message);
    setScanActive(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="page-shell">
      <div className="topbar">
        <div>
          <h1>Student Dashboard</h1>
          <p>{user.name} — {user.role}</p>
        </div>
        <button className="secondary" onClick={handleLogout}>Logout</button>
      </div>

      <section className="card">
        <h2>Scan Attendance QR</h2>
        <p>{statusMessage}</p>
        <div className="toolbar">
          <button className="primary" onClick={() => setScanActive((current) => !current)}>
            {scanActive ? 'Stop Scanner' : 'Scan QR Code'}
          </button>
        </div>
        {scanActive && <QRScanner onScan={handleScan} onError={handleError} />}
        {loading && <p>Submitting attendance...</p>}
      </section>
    </div>
  );
};

export default StudentDashboard;
