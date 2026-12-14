import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => {
    e.preventDefault();
    const res = register(form);
    if (res.success) navigate('/book');
    else setError(res.message);
  };

  return (
    <div className="container py-5" style={{ maxWidth: 440 }}>
      <div className="card border-0 shadow">
        <div className="card-body p-4">
          <h4 className="text-center mb-3">Create Account</h4>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <form onSubmit={handle}>
            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Phone</label>
              <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button className="btn btn-success w-100">Sign Up</button>
          </form>
          <p className="text-center small mt-3 mb-0">Already have an account? <Link to="/login">Login</Link></p>
        </div>
      </div>
    </div>
  );
}
