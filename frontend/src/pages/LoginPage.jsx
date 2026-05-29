import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { useAuth } from '../auth/AuthProvider';
import Layout from '../components/Layout';
import Button from '../components/Button';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const response = await apiClient.post('/api/auth/login', { email, password });
      login(response.data);
      if (response.data.user.role === 'TEACHER') navigate('/teacher');
      else navigate('/student');
    } catch (err) {
      setError(err.message || 'Login failed');
    }
  };

  return (
    <Layout>
      <div style={{maxWidth:520, margin:'36px auto'}}>
        <div className="card card-lg">
          <h1 style={{marginTop:0}}>Sign in</h1>
          <p style={{color:'var(--muted)'}}>Enter your account details to continue.</p>
          <form onSubmit={handleSubmit} style={{marginTop:12}}>
            <label>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            <label>Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
            {error && <div className="alert">{error}</div>}
            <div style={{display:'flex', gap:8}}>
              <Button className="btn-primary" type="submit">Login</Button>
              <Link to="/register" style={{alignSelf:'center', color:'var(--muted)'}}>Register</Link>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default LoginPage;
