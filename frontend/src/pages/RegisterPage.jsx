import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { useAuth } from '../auth/AuthProvider';
import Layout from '../components/Layout';
import Button from '../components/Button';

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STUDENT' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiClient.post('/api/auth/register', form);
      login(res.data);
      if (res.data.user.role === 'TEACHER') navigate('/teacher');
      else navigate('/student');
    } catch (err) {
      setError(err.message || 'Registration failed');
    }
  };

  return (
    <Layout>
      <div style={{maxWidth:600, margin:'36px auto'}}>
        <div className="card card-lg">
          <h1 style={{marginTop:0}}>Create account</h1>
          <p style={{color:'var(--muted)'}}>Choose a role and create your account.</p>
          <form onSubmit={handleSubmit} style={{marginTop:12}}>
            <label>Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <label>Email</label>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" required />
            <label>Password</label>
            <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" required />
            <label>Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="STUDENT">Student</option>
              <option value="TEACHER">Teacher</option>
            </select>
            {error && <div className="alert">{error}</div>}
            <Button className="btn-primary" type="submit">Create Account</Button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default RegisterPage;
