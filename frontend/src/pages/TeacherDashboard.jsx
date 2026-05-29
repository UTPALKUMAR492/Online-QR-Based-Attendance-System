import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { useAuth } from '../auth/AuthProvider';
import QRCodeGenerator from '../components/QRCodeGenerator';
import Layout from '../components/Layout';
import Button from '../components/Button';
import ClassHistory from './ClassHistory';

const TeacherDashboard = () => {
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [attendanceCount, setAttendanceCount] = useState(0);
  const [attendees, setAttendees] = useState([]);
  const [countdown, setCountdown] = useState(null);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [newClass, setNewClass] = useState({ className: '', subjectCode: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await apiClient.get('/api/classes');
      setClasses(response.data.classes);
    } catch (err) {
      setMessage(err.message || 'Unable to load classes');
    }
  };

  const fetchSession = async (classId) => {
    if (!classId) {
      setActiveSession(null);
      return;
    }
    try {
      const response = await apiClient.get(`/api/sessions/class/${classId}`);
      setActiveSession(response.data.session);
    } catch (err) {
      setMessage(err.message || 'Unable to load session');
    }
  };

  const handleClassSelect = async (classId) => {
    setSelectedClassId(classId);
    await fetchSession(classId);
  };

  const handleCreateClass = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      await apiClient.post('/api/classes', newClass);
      setNewClass({ className: '', subjectCode: '' });
      await fetchClasses();
      setMessage('Class created successfully');
    } catch (err) {
      setMessage(err.message || 'Unable to create class');
    }
  };

  const handleGenerateSession = async () => {
    if (!selectedClassId) {
      setMessage('Select a class first');
      return;
    }
    try {
      const response = await apiClient.post('/api/sessions', { classId: selectedClassId });
      setActiveSession(response.data.session);
      setMessage('Attendance session generated');
    } catch (err) {
      setMessage(err.message || 'Unable to generate session');
    }
  };

  const fetchAttendanceCount = async (sessionId) => {
    try {
      const res = await apiClient.get(`/api/attendance/session/${sessionId}/count`);
      setAttendanceCount(res.data.count || 0);
    } catch (err) {
      // ignore count errors silently
    }
  };

  const fetchAttendees = async (sessionId) => {
    try {
      const res = await apiClient.get(`/api/attendance/session/${sessionId}/list`);
      setAttendees(res.data.list || []);
    } catch (err) {
      // ignore
    }
  };

  const handleExpireSession = async () => {
    if (!activeSession) return;
    try {
      const res = await apiClient.patch(`/api/sessions/${activeSession._id}/expire`);
      setActiveSession(res.data.session);
      setMessage('Session expired');
    } catch (err) {
      setMessage(err.message || 'Unable to stop session');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Poll attendance count while a session is active and update countdown
  useEffect(() => {
    let countInterval = null;
    let countdownInterval = null;
    let es = null;
    if (activeSession && activeSession.expiresAt) {
      // initial fetch
      fetchAttendanceCount(activeSession._id);
      fetchAttendees(activeSession._id);

      // start SSE stream for live updates if token available
      if (token) {
        try {
          const base = apiClient.defaults.baseURL || window.location.origin;
          es = new EventSource(`${base}/api/attendance/session/${activeSession._id}/stream?token=${token}`);

          es.addEventListener('init', (e) => {
            try {
              const d = JSON.parse(e.data);
              if (d.count !== undefined) setAttendanceCount(d.count);
            } catch (err) {}
          });

          es.addEventListener('attendance', (e) => {
            try {
              const d = JSON.parse(e.data);
              if (d.attendance) {
                setAttendees((cur) => [...cur, d.attendance]);
                setAttendanceCount((c) => c + 1);
              }
            } catch (err) {}
          });
        } catch (err) {
          // fallback to polling
        }
      }

      // polling fallback (keeps counters accurate)
      countInterval = setInterval(() => {
        fetchAttendanceCount(activeSession._id);
      }, 3000);

      countdownInterval = setInterval(() => {
        const remaining = Math.max(0, new Date(activeSession.expiresAt).getTime() - Date.now());
        setCountdown(Math.ceil(remaining / 1000));
        if (remaining <= 0) {
          clearInterval(countInterval);
          clearInterval(countdownInterval);
          fetchAttendanceCount(activeSession._id);
        }
      }, 1000);
    } else {
      setAttendanceCount(0);
      setAttendees([]);
      setCountdown(null);
    }

    return () => {
      if (countInterval) clearInterval(countInterval);
      if (countdownInterval) clearInterval(countdownInterval);
      if (es) {
        try { es.close(); } catch(e) {}
      }
    };
  }, [activeSession]);

  return (
    <Layout>
      <div style={{maxWidth:1100, margin:'12px auto'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18}}>
          <div>
            <h1 style={{margin:0}}>Teacher Dashboard</h1>
            <p style={{color:'var(--muted)'}}>{user.name} — {user.role}</p>
          </div>
          <div style={{display:'flex', gap:8}}>
            <Button className="btn-ghost" onClick={handleLogout}>Logout</Button>
          </div>
        </div>

        <div className="grid-two">
        <section className="card">
          <h2>Classes</h2>
          {classes.length === 0 ? (
            <p>No classes created yet.</p>
          ) : (
            <ul className="list-group">
              {classes.map((item) => (
                <li key={item._id} className={item._id === selectedClassId ? 'active' : ''} onClick={() => handleClassSelect(item._id)}>
                  <strong>{item.className}</strong>
                  <span>{item.subjectCode}</span>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={handleCreateClass} className="form-inline">
            <input value={newClass.className} onChange={(e) => setNewClass({ ...newClass, className: e.target.value })} placeholder="Class Name" required />
            <input value={newClass.subjectCode} onChange={(e) => setNewClass({ ...newClass, subjectCode: e.target.value })} placeholder="Subject Code" required />
            <button type="submit">Create Class</button>
          </form>
        </section>

        <section className="card">
          <div className="section-header">
            <h2>Attendance Session</h2>
            <div style={{display: 'flex', gap: 8}}>
              <button onClick={handleGenerateSession} disabled={!selectedClassId}>Generate Attendance Session</button>
              {activeSession && <button className="secondary" onClick={handleExpireSession}>Stop Session</button>}
            </div>
          </div>
          {activeSession ? (
            <div>
              <QRCodeGenerator token={activeSession.uniqueToken} expiresAt={activeSession.expiresAt} />
              <div style={{marginTop: 12}}>
                <strong>Live Count:</strong> {attendanceCount}
                {countdown !== null && (
                  <div style={{marginTop:8}}><strong>Expires in:</strong> {countdown}s</div>
                )}
              </div>

              <div style={{marginTop:16}}>
                <h3>Attendees</h3>
                {attendees.length === 0 ? <p>No attendees yet.</p> : (
                  <ul>
                    {attendees.map((a) => (
                      <li key={a._id}>{a.studentId?.name || 'Unknown'} — {new Date(a.scanTime).toLocaleTimeString()}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <p>Select a class and generate a session to reveal a QR code.</p>
          )}
        </section>
        </div>

        {message && <div className="alert" style={{marginTop:12}}>{message}</div>}

        {selectedClassId && <ClassHistory classId={selectedClassId} />}
      </div>
    </Layout>
  );
};

export default TeacherDashboard;
