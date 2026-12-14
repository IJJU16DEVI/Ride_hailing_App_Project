import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRide } from '../context/RideContext';
import { formatINR } from '../utils/storage';
import MapView from '../components/MapView';

const CANCEL_REASONS = [
  'Changed my mind',
  'Found another ride',
  'Driver taking too long',
  'Wrong pickup / drop location',
  'Price too high',
  'Other',
];

export default function LiveRide() {
  const { isLoggedIn } = useAuth();
  const { activeRide, assignDriver, verifyOTP, completeRide, payRide, cancelRide } = useRide();
  const navigate = useNavigate();
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [searchingDots, setSearchingDots] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [customReason, setCustomReason] = useState('');
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    if (!isLoggedIn) navigate('/login');
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    if (!activeRide) navigate('/book');
  }, [activeRide, navigate]);

  // Auto-start searching → assign after a few seconds
  useEffect(() => {
    if (activeRide?.status === 'searching') {
      const t = setTimeout(() => assignDriver(), 3500);
      return () => clearTimeout(t);
    }
  }, [activeRide?.status, assignDriver]);

  // Searching animation
  useEffect(() => {
    if (activeRide?.status !== 'searching') return;
    const iv = setInterval(() => setSearchingDots((d) => (d.length >= 3 ? '' : d + '.')), 400);
    return () => clearInterval(iv);
  }, [activeRide?.status]);

  if (!activeRide) return null;

  const status = activeRide.status;
  const canCancel = ['searching', 'assigned', 'arriving', 'otp'].includes(status);

  const statusLabel = {
    searching: 'Searching for rider…',
    assigned: 'Rider assigned',
    arriving: 'Rider arriving – share OTP',
    otp: 'Enter OTP to start',
    ongoing: 'Ride in progress',
    payment: 'Complete payment',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };

  const handleOTP = () => {
    const res = verifyOTP(otpInput);
    if (!res.success) setOtpError(res.message);
    else setOtpError('');
  };

  const handlePay = () => {
    payRide(payMethod);
    navigate('/bookings');
  };

  const openCancelModal = () => {
    setCancelReason(CANCEL_REASONS[0]);
    setCustomReason('');
    setCancelError('');
    setShowCancelModal(true);
  };

  const confirmCancel = () => {
    const reason =
      cancelReason === 'Other'
        ? (customReason.trim() || 'Other')
        : cancelReason;
    const res = cancelRide(reason);
    if (res && res.success === false) {
      setCancelError(res.message);
      return;
    }
    setShowCancelModal(false);
    navigate('/bookings');
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">Live Ride</h4>
        <span
          className={`badge ${
            status === 'ongoing'
              ? 'bg-success'
              : status === 'payment'
              ? 'bg-warning text-dark'
              : status === 'cancelled'
              ? 'bg-secondary'
              : 'bg-primary'
          }`}
        >
          {statusLabel[status] || status}
        </span>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          {/* Searching */}
          {status === 'searching' && (
            <div className="card border-0 shadow-sm text-center p-4">
              <div
                className="spinner-border text-success mb-3"
                style={{ width: 48, height: 48 }}
              ></div>
              <h5>
                Finding a nearby {activeRide.vehicle}
                {searchingDots}
              </h5>
              <p className="text-muted small">
                Matching you with the best available rider
              </p>
              <button
                className="btn btn-outline-danger btn-sm mt-2"
                onClick={openCancelModal}
              >
                Cancel ride
              </button>
            </div>
          )}

          {/* Assigned / Arriving */}
          {(status === 'assigned' || status === 'arriving') &&
            activeRide.driver && (
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <div className="d-flex gap-3 align-items-center mb-3">
                    <img
                      src={activeRide.driver.photo}
                      alt=""
                      className="rounded-circle"
                      width="64"
                      height="64"
                    />
                    <div>
                      <h5 className="mb-0">{activeRide.driver.name}</h5>
                      <div className="text-warning small">
                        ★ {activeRide.driver.rating} · {activeRide.driver.trips}{' '}
                        trips
                      </div>
                      <div className="small text-muted">
                        {activeRide.driver.vehicle} · {activeRide.driver.plate}
                      </div>
                    </div>
                  </div>
                  {status === 'arriving' && (
                    <>
                      <div className="alert alert-info py-2">
                        <strong>OTP to start ride:</strong>
                        <div className="fs-3 fw-bold letter-spacing">
                          {activeRide.otp}
                        </div>
                        <p className="small mb-0">
                          Share this OTP with the rider when they arrive.
                        </p>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">
                          Enter OTP (rider will ask)
                        </label>
                        <div className="input-group">
                          <input
                            className="form-control form-control-lg text-center"
                            maxLength={4}
                            value={otpInput}
                            onChange={(e) =>
                              setOtpInput(e.target.value.replace(/\D/g, ''))
                            }
                            placeholder="••••"
                          />
                          <button
                            className="btn btn-success"
                            onClick={handleOTP}
                          >
                            Verify & Start
                          </button>
                        </div>
                        {otpError && (
                          <div className="text-danger small mt-1">
                            {otpError}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                  {status === 'assigned' && (
                    <p className="text-muted small mb-0">
                      Rider is heading to your pickup location…
                    </p>
                  )}
                  {canCancel && (
                    <button
                      className="btn btn-outline-danger btn-sm w-100 mt-3"
                      onClick={openCancelModal}
                    >
                      Cancel ride
                    </button>
                  )}
                </div>
              </div>
            )}

          {/* Ongoing */}
          {status === 'ongoing' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body text-center">
                <i className="bi bi-speedometer2 text-success fs-1"></i>
                <h5 className="mt-2">Ride in progress</h5>
                <p className="text-muted">
                  Enjoy your trip to {activeRide.dropText?.split(',')[0]}
                </p>
                {activeRide.driver && (
                  <p className="small">
                    Driver: {activeRide.driver.name} ·{' '}
                    {activeRide.driver.plate}
                  </p>
                )}
                <button className="btn btn-success mt-2" onClick={completeRide}>
                  I have reached destination
                </button>
              </div>
            </div>
          )}

          {/* Payment */}
          {status === 'payment' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h5 className="mb-3">Complete Payment</h5>
                <div className="bg-light rounded p-3 mb-3">
                  <div className="d-flex justify-content-between">
                    <span>Trip</span>
                    <span
                      className="small text-end"
                      style={{ maxWidth: 180 }}
                    >
                      {activeRide.pickupText?.split(',')[0]} →{' '}
                      {activeRide.dropText?.split(',')[0]}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span>Distance</span>
                    <span>{activeRide.distanceKm} km</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span>Vehicle</span>
                    <span>{activeRide.vehicle}</span>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between fw-bold fs-5">
                    <span>Total</span>
                    <span className="text-success">
                      {formatINR(activeRide.fare)}
                    </span>
                  </div>
                </div>
                <label className="form-label">Payment method</label>
                <div className="d-flex gap-2 mb-3">
                  {['UPI', 'Card', 'Cash'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`btn flex-fill ${
                        payMethod === m ? 'btn-success' : 'btn-outline-secondary'
                      }`}
                      onClick={() => setPayMethod(m)}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <button
                  className="btn btn-success w-100 btn-lg"
                  onClick={handlePay}
                >
                  Pay {formatINR(activeRide.fare)}
                </button>
              </div>
            </div>
          )}

          {/* Trip summary always visible */}
          <div className="card border-0 shadow-sm mt-3">
            <div className="card-body small">
              <div className="mb-1">
                <strong>From:</strong> {activeRide.pickupText}
              </div>
              <div className="mb-1">
                <strong>To:</strong> {activeRide.dropText}
              </div>
              <div className="mb-1">
                <strong>Distance:</strong> {activeRide.distanceKm} km · ~
                {activeRide.durationMin} min
              </div>
              <div>
                <strong>Type:</strong>{' '}
                {activeRide.isIntercity ? 'Inter-state' : 'Local'} ·{' '}
                {activeRide.vehicle}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <MapView
            pickup={activeRide.pickup}
            drop={activeRide.drop}
            geometry={activeRide.geometry}
            height={400}
          />
        </div>
      </div>

      {/* Cancel confirmation modal */}
      {showCancelModal && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Cancel ride?</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCancelModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p className="text-muted small mb-3">
                  Please tell us why you are cancelling. This helps improve the
                  service.
                </p>
                <div className="d-flex flex-column gap-2">
                  {CANCEL_REASONS.map((r) => (
                    <label
                      key={r}
                      className={`form-check border rounded p-2 mb-0 ${
                        cancelReason === r ? 'border-success bg-success-subtle' : ''
                      }`}
                      style={{ cursor: 'pointer' }}
                    >
                      <input
                        type="radio"
                        className="form-check-input me-2"
                        name="cancelReason"
                        checked={cancelReason === r}
                        onChange={() => setCancelReason(r)}
                      />
                      {r}
                    </label>
                  ))}
                </div>
                {cancelReason === 'Other' && (
                  <input
                    type="text"
                    className="form-control mt-2"
                    placeholder="Please specify…"
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    maxLength={120}
                  />
                )}
                {cancelError && (
                  <div className="alert alert-danger py-2 mt-3 mb-0 small">
                    {cancelError}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowCancelModal(false)}
                >
                  Keep ride
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={confirmCancel}
                >
                  Confirm cancellation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
