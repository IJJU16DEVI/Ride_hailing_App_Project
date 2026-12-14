import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, isLoggedIn, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!isLoggedIn) navigate('/login');
    else if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [isLoggedIn, user, navigate]);

  if (!isLoggedIn) return null;

  const save = (e) => {
    e.preventDefault();
    updateProfile({ name, phone });
    setMsg('Profile updated');
    setTimeout(() => setMsg(''), 2000);
  };

  return (
    <div className="container py-4" style={{ maxWidth: 480 }}>
      <h3 className="mb-4">My Profile</h3>
      {msg && <div className="alert alert-success py-2">{msg}</div>}
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <p className="text-muted small">Email: <strong>{user?.email}</strong></p>
          <form onSubmit={save}>
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Phone</label>
              <input className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <button className="btn btn-success">Save</button>
          </form>
          <hr />
          <button className="btn btn-outline-danger btn-sm" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
        </div>
      </div>
    </div>
  );
}
