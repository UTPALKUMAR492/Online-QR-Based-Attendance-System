import { Link } from 'react-router-dom';
import Layout from '../components/Layout';

const NotFound = () => (
  <Layout>
    <div style={{maxWidth:640, margin:'48px auto'}}>
      <div className="card card-lg">
        <h1>404 — Not Found</h1>
        <p style={{color:'var(--muted)'}}>The page you're looking for doesn't exist.</p>
        <Link to="/login">Return to login</Link>
      </div>
    </div>
  </Layout>
);

export default NotFound;
