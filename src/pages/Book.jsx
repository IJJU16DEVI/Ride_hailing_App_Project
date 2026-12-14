import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRide } from '../context/RideContext';
import { searchPlaces, getRoute, calculateFare } from '../utils/geo';
import { formatINR } from '../utils/storage';
import MapView from '../components/MapView';

export default function Book() {
  const { isLoggedIn } = useAuth();
  const { createRide, activeRide } = useRide();
  const navigate = useNavigate();

  const [pickupQ, setPickupQ] = useState('');
  const [dropQ, setDropQ] = useState('');
  const [pickupResults, setPickupResults] = useState([]);
  const [dropResults, setDropResults] = useState([]);
  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);
  const [vehicle, setVehicle] = useState('Car');
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const pickupTimer = useRef(null);
  const dropTimer = useRef(null);

  useEffect(() => {
    if (!isLoggedIn) navigate('/login', { state: { from: '/book' } });
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    if (activeRide) navigate('/live');
  }, [activeRide, navigate]);

  const search = (q, setter) => {
    if (q.length < 3) { setter([]); return; }
    searchPlaces(q).then(setter).catch(() => setter([]));
  };

  const onPickupChange = (v) => {
    setPickupQ(v);
    setPickup(null);
    clearTimeout(pickupTimer.current);
    pickupTimer.current = setTimeout(() => search(v, setPickupResults), 400);
  };

  const onDropChange = (v) => {
    setDropQ(v);
    setDrop(null);
    clearTimeout(dropTimer.current);
    dropTimer.current = setTimeout(() => search(v, setDropResults), 400);
  };

  const selectPickup = (p) => {
    setPickup(p);
    setPickupQ(p.display);
    setPickupResults([]);
  };

  const selectDrop = (p) => {
    setDrop(p);
    setDropQ(p.display);
    setDropResults([]);
  };

  useEffect(() => {
    if (!pickup || !drop) { setRoute(null); return; }
    setLoading(true);
    setError('');
    getRoute(pickup, drop)
      .then(setRoute)
      .catch(() => setError('Could not calculate route. Try different locations.'))
      .finally(() => setLoading(false));
  }, [pickup, drop]);

  const isIntercity = pickup && drop && pickup.state && drop.state && pickup.state !== drop.state;
  const fare = route ? calculateFare(route.distanceKm, vehicle, isIntercity) : 0;

  const handleBook = () => {
    if (!pickup || !drop || !route) return;
    createRide({
      pickup,
      drop,
      pickupText: pickup.display,
      dropText: drop.display,
      vehicle,
      distanceKm: route.distanceKm,
      durationMin: route.durationMin,
      isIntercity,
      fare,
      geometry: route.geometry,
    });
    navigate('/live');
  };

  if (!isLoggedIn) return null;

  return (
    <div className="container py-4">
      <h3 className="mb-4">Book a Ride</h3>
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="mb-3 position-relative">
                <label className="form-label fw-semibold"><i className="bi bi-geo-alt-fill text-success me-1"></i>Pickup</label>
                <input className="form-control" value={pickupQ} onChange={(e) => onPickupChange(e.target.value)} placeholder="Enter pickup location" />
                {pickupResults.length > 0 && (
                  <ul className="list-group position-absolute w-100 shadow" style={{ zIndex: 20, maxHeight: 200, overflowY: 'auto' }}>
                    {pickupResults.map((r, i) => (
                      <li key={i} className="list-group-item list-group-item-action small" style={{ cursor: 'pointer' }} onClick={() => selectPickup(r)}>
                        {r.display}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="mb-3 position-relative">
                <label className="form-label fw-semibold"><i className="bi bi-geo-alt-fill text-danger me-1"></i>Destination</label>
                <input className="form-control" value={dropQ} onChange={(e) => onDropChange(e.target.value)} placeholder="Enter destination" />
                {dropResults.length > 0 && (
                  <ul className="list-group position-absolute w-100 shadow" style={{ zIndex: 20, maxHeight: 200, overflowY: 'auto' }}>
                    {dropResults.map((r, i) => (
                      <li key={i} className="list-group-item list-group-item-action small" style={{ cursor: 'pointer' }} onClick={() => selectDrop(r)}>
                        {r.display}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <label className="form-label fw-semibold">Vehicle</label>
              <div className="d-flex gap-2 mb-3">
                {['Bike', 'Auto', 'Car'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`btn flex-fill ${vehicle === v ? 'btn-success' : 'btn-outline-secondary'}`}
                    onClick={() => setVehicle(v)}
                  >
                    <i className={`bi bi-${v === 'Bike' ? 'bicycle' : v === 'Auto' ? 'scooter' : 'car-front'} d-block mb-1`}></i>
                    {v}
                  </button>
                ))}
              </div>

              {loading && <div className="text-center py-3"><div className="spinner-border text-success"></div><p className="small mt-2">Calculating route…</p></div>}
              {error && <div className="alert alert-warning py-2">{error}</div>}

              {route && (
                <div className="bg-light rounded p-3 mb-3">
                  <div className="d-flex justify-content-between mb-1">
                    <span>Distance</span><strong>{route.distanceKm} km</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span>Duration</span><strong>~{route.durationMin} min</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span>Type</span>
                    <strong>{isIntercity ? 'Inter-state / Long distance' : 'Local'}</strong>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between">
                    <span className="fw-bold">Estimated Fare</span>
                    <span className="fs-5 fw-bold text-success">{formatINR(fare)}</span>
                  </div>
                  {isIntercity && <p className="small text-muted mb-0 mt-1">Intercity surcharge applied</p>}
                </div>
              )}

              <button
                className="btn btn-success w-100 btn-lg"
                disabled={!route || loading}
                onClick={handleBook}
              >
                Book {vehicle} · {route ? formatINR(fare) : '—'}
              </button>
              <p className="small text-muted mt-2 mb-0 text-center">
                Try: “MG Road, Bangalore” → “Electronic City, Bangalore” or inter-state cities
              </p>
            </div>
          </div>
        </div>
        <div className="col-lg-7">
          <MapView pickup={pickup} drop={drop} geometry={route?.geometry} height={420} />
        </div>
      </div>
    </div>
  );
}
