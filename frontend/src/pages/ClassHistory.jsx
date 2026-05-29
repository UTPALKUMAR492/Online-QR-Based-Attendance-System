import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthProvider';
import apiClient from '../api/apiClient';

const ClassHistory = ({ classId }) => {
  const [sessions, setSessions] = useState([]);
  const [cls, setCls] = useState(null);

  useEffect(() => {
    if (!classId) return;
    (async () => {
      try {
        const res = await apiClient.get(`/api/classes/${classId}/history`);
        setCls(res.data.class);
        setSessions(res.data.sessions || []);
      } catch (err) {
        // ignore
      }
    })();
  }, [classId]);

  if (!cls) return null;

  return (
    <div style={{marginTop:16}}>
      <h3>History for {cls.className}</h3>
      {sessions.length === 0 ? <p>No sessions yet.</p> : (
        <ul>
          {sessions.map((s) => (
            <li key={s._id}>
              {new Date(s.createdAt).toLocaleString()} — {s.attendanceCount} attendees
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ClassHistory;
