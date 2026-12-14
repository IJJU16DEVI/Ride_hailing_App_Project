import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { isLoggedIn } = useAuth();

  return (
    <>
      <section className="hero-section text-white text-center">
        <div className="container py-5">
          <h1 className="display-4 fw-bold mb-3">GoRide</h1>
          <p className="lead mb-4">Fast, safe & affordable rides across the city and beyond</p>
          <div className="d-flex gap-3 justify-content-center flex-wrap">
            <Link to={isLoggedIn ? '/book' : '/login'} className="btn btn-light btn-lg px-4">
              Book a Ride
            </Link>
            {!isLoggedIn && (
              <Link to="/register" className="btn btn-outline-light btn-lg px-4">Sign Up</Link>
            )}
          </div>
          <div className="d-flex gap-4 justify-content-center mt-4 small opacity-75 flex-wrap">
            <span><i className="bi bi-shield-check me-1"></i>Safe rides</span>
            <span><i className="bi bi-geo-alt me-1"></i>Real distance pricing</span>
            <span><i className="bi bi-phone me-1"></i>OTP verified start</span>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <h2 className="text-center mb-4">How it works</h2>
          <div className="row g-4 text-center">
            {[
              { icon: 'geo-alt', title: 'Set locations', desc: 'Enter pickup & destination. We calculate real distance via maps.' },
              { icon: 'search', title: 'Find rider', desc: 'We match you with a nearby Bike, Auto or Car driver.' },
              { icon: 'key', title: 'OTP start', desc: 'Share OTP when rider arrives. Ride starts only after verification.' },
              { icon: 'credit-card', title: 'Pay & go', desc: 'Pay via UPI, Card or Cash when you reach. Track all rides.' },
            ].map((s) => (
              <div className="col-md-3" key={s.title}>
                <div className="card border-0 shadow-sm h-100 p-3">
                  <i className={`bi bi-${s.icon} fs-2 text-success mb-2`}></i>
                  <h6>{s.title}</h6>
                  <p className="small text-muted mb-0">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
