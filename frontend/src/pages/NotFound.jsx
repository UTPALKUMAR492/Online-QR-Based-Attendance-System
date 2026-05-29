import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="page-shell">
    <div className="card">
      <h1>404</h1>
      <p>Page not found.</p>
      <Link to="/login">Return to login</Link>
    </div>
  </div>
);

export default NotFound;
