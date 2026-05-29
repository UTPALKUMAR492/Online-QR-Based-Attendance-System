import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { useAuth } from '../auth/AuthProvider';
import QRCodeGenerator from '../components/QRCodeGenerator';

const TeacherDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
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

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="page-shell">
      <div className="topbar">
        <div>
          <h1>Teacher Dashboard</h1>
          <p>{user.name} — {user.role}</p>
        </div>
        <button className="secondary" onClick={handleLogout}>Logout</button>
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
            <button onClick={handleGenerateSession} disabled={!selectedClassId}>Generate Attendance Session</button>
          </div>
          {activeSession ? (
            <QRCodeGenerator token={activeSession.uniqueToken} expiresAt={activeSession.expiresAt} />
          ) : (
            <p>Select a class and generate a session to reveal a QR code.</p>
          )}
        </section>
      </div>

      {message && <div className="alert">{message}</div>}
    </div>
  );
};

export default TeacherDashboard;
