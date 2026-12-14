import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRide } from '../context/RideContext';

export default function Notifications() {
  const { isLoggedIn } = useAuth();
  const { notifications, markNotifsRead } = useRide();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoggedIn) navigate('/login');
    else markNotifsRead();
  }, [isLoggedIn, navigate, markNotifsRead]);

  if (!isLoggedIn) return null;

  return (
    <div className="container py-4" style={{ maxWidth: 560 }}>
      <h3 className="mb-4">Notifications</h3>
      {notifications.length === 0 ? (
        <p className="text-muted">No notifications yet.</p>
      ) : (
        notifications.map((n) => (
          <div key={n.id} className={`card border-0 shadow-sm mb-2 ${!n.read ? 'border-start border-success border-3' : ''}`}>
            <div className="card-body py-2 px-3">
              <div className="d-flex justify-content-between">
                <strong className="small">{n.title}</strong>
                <span className="text-muted" style={{ fontSize: 11 }}>{new Date(n.time).toLocaleTimeString()}</span>
              </div>
              <p className="small text-muted mb-0">{n.body}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
