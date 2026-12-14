import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from || '/book';

  const handle = (e) => {
    e.preventDefault();
    const res = login(email, password);
    if (res.success) navigate(from, { replace: true });
    else setError(res.message);
  };

  return (
    <div className="container py-5" style={{ maxWidth: 420 }}>
      <div className="card border-0 shadow">
        <div className="card-body p-4">
          <div className="text-center mb-4">
            <div className="brand-logo mb-1">Go<span>Ride</span></div>
            <p className="text-muted small">Your ride, your way</p>
          </div>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <form onSubmit={handle}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button className="btn btn-success w-100">Login</button>
          </form>
          <p className="text-center small mt-3 mb-0">
            No account? <Link to="/register">Sign up</Link>
          </p>
          <div className="mt-3 p-2 bg-light rounded small text-muted text-center">
            Demo: <code>demo@goride.com</code> / <code>Demo@123</code>
          </div>
        </div>
      </div>
    </div>
  );
}
