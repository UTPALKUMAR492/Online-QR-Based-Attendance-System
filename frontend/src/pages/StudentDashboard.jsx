import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { useAuth } from '../auth/AuthProvider';
import QRScanner from '../components/QRScanner';
import Layout from '../components/Layout';
import Button from '../components/Button';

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
    <Layout>
      <div style={{maxWidth:760, margin:'24px auto'}}>
        <div className="card card-lg">
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div>
              <h1 style={{margin:0}}>Student Dashboard</h1>
              <p style={{color:'var(--muted)'}}>{user.name} — {user.role}</p>
            </div>
            <div>
              <Button className="btn-ghost" onClick={handleLogout}>Logout</Button>
            </div>
          </div>

          <div style={{marginTop:18}}>
            <h2>Scan Attendance QR</h2>
            <p style={{color:'var(--muted)'}}>{statusMessage}</p>
            <div style={{marginTop:12}}>
              <Button className="btn-primary" onClick={() => setScanActive((c) => !c)}>
                {scanActive ? 'Stop Scanner' : 'Scan QR Code'}
              </Button>
            </div>

            {scanActive && <div style={{marginTop:12}}><QRScanner onScan={handleScan} onError={handleError} /></div>}
            {loading && <p style={{marginTop:12}}>Submitting attendance...</p>}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default StudentDashboard;
