import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRide } from '../context/RideContext';

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const { unreadCount, activeRide } = useRide();
  const navigate = useNavigate();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark sticky-top" style={{ background: '#0b3d2e' }}>
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          Go<span style={{ color: '#00a86b' }}>Ride</span>
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="nav">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
            {isLoggedIn && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/book">Book Ride</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/bookings">My Rides</NavLink>
                </li>
                {activeRide && (
                  <li className="nav-item">
                    <NavLink className="nav-link text-warning" to="/live">
                      <i className="bi bi-broadcast me-1"></i>Live Ride
                    </NavLink>
                  </li>
                )}
                <li className="nav-item">
                  <NavLink className="nav-link position-relative" to="/notifications">
                    <i className="bi bi-bell"></i>
                    {unreadCount > 0 && (
                      <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: 10 }}>
                        {unreadCount}
                      </span>
                    )}
                  </NavLink>
                </li>
                <li className="nav-item dropdown">
                  <a className="nav-link dropdown-toggle" href="#" data-bs-toggle="dropdown">
                    <i className="bi bi-person-circle me-1"></i>{user?.name?.split(' ')[0]}
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li><Link className="dropdown-item" to="/profile">My Profile</Link></li>
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button className="dropdown-item text-danger" onClick={() => { logout(); navigate('/login'); }}>
                        Logout
                      </button>
                    </li>
                  </ul>
                </li>
              </>
            )}
            {!isLoggedIn && (
              <>
                <li className="nav-item"><NavLink className="nav-link" to="/login">Login</NavLink></li>
                <li className="nav-item"><Link className="btn btn-sm btn-success ms-lg-2" to="/register">Sign Up</Link></li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
