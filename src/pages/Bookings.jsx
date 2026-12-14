import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRide } from '../context/RideContext';
import { formatINR } from '../utils/storage';

export default function Bookings() {
  const { isLoggedIn } = useAuth();
  const { bookings } = useRide();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoggedIn) navigate('/login', { state: { from: '/bookings' } });
  }, [isLoggedIn, navigate]);

  if (!isLoggedIn) return null;

  const completed = bookings.filter((b) => b.status === 'completed' || !b.status);
  const cancelled = bookings.filter((b) => b.status === 'cancelled');
  const bikeCount = completed.filter((b) => b.vehicle === 'Bike').length;
  const autoCount = completed.filter((b) => b.vehicle === 'Auto').length;
  const carCount = completed.filter((b) => b.vehicle === 'Car').length;
  const totalSpent = completed.reduce((s, b) => s + (b.fare || 0), 0);

  return (
    <div className="container py-4">
      <h3 className="mb-4">My Rides</h3>

      {bookings.length > 0 && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm text-center p-3">
              <div className="fs-4 fw-bold text-success">{completed.length}</div>
              <div className="small text-muted">Completed</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm text-center p-3">
              <div className="fs-4 fw-bold text-secondary">{cancelled.length}</div>
              <div className="small text-muted">Cancelled</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm text-center p-3">
              <div className="fs-4 fw-bold">
                {bikeCount} / {autoCount} / {carCount}
              </div>
              <div className="small text-muted">Bike / Auto / Car</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm text-center p-3">
              <div className="fs-4 fw-bold text-primary">{formatINR(totalSpent)}</div>
              <div className="small text-muted">Total Spent</div>
            </div>
          </div>
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-journal-x fs-1 text-muted"></i>
          <h5 className="mt-3">No rides yet</h5>
          <Link to="/book" className="btn btn-success mt-2">
            Book your first ride
          </Link>
        </div>
      ) : (
        bookings.map((b) => {
          const isCancelled = b.status === 'cancelled';
          return (
            <div className="card border-0 shadow-sm mb-3" key={b.id}>
              <div className="card-body">
                <div className="d-flex justify-content-between flex-wrap gap-2 mb-2">
                  <div>
                    <span className="badge bg-success me-2">{b.vehicle}</span>
                    {b.isIntercity && (
                      <span className="badge bg-info me-2">Intercity</span>
                    )}
                    {isCancelled ? (
                      <span className="badge bg-secondary">Cancelled</span>
                    ) : (
                      <span className="badge bg-success">Completed</span>
                    )}
                    <span className="text-muted small ms-2">{b.id}</span>
                  </div>
                  <div
                    className={`fw-bold ${
                      isCancelled ? 'text-muted text-decoration-line-through' : 'text-success'
                    }`}
                  >
                    {formatINR(b.fare)}
                  </div>
                </div>
                <div className="mb-1">
                  <i className="bi bi-geo-alt-fill text-success me-1"></i>
                  <span className="small">
                    {b.pickupText?.split(',').slice(0, 2).join(',')}
                  </span>
                </div>
                <div className="mb-2">
                  <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                  <span className="small">
                    {b.dropText?.split(',').slice(0, 2).join(',')}
                  </span>
                </div>
                {isCancelled && b.cancelReason && (
                  <div className="alert alert-secondary py-1 px-2 small mb-2">
                    <i className="bi bi-info-circle me-1"></i>
                    Reason: {b.cancelReason}
                  </div>
                )}
                <div className="d-flex justify-content-between small text-muted">
                  <span>
                    {b.distanceKm} km · {b.durationMin} min
                    {!isCancelled && ` · ${b.paymentMethod || '—'}`}
                  </span>
                  <span>
                    {new Date(
                      b.cancelledAt || b.completedAt || b.createdAt
                    ).toLocaleString('en-IN')}
                  </span>
                </div>
                {b.driver && (
                  <div className="small text-muted mt-1">
                    Driver: {b.driver.name} · {b.driver.plate}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
