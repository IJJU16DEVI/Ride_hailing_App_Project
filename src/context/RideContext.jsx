import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getFromStorage, saveToStorage, generateId, generateOTP } from '../utils/storage';
import { useAuth } from './AuthContext';
import { DRIVER_POOL, calculateFare } from '../utils/geo';

const RideContext = createContext(null);

export function RideProvider({ children }) {
  const { user } = useAuth();
  const [activeRide, setActiveRide] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) {
      setBookings(getFromStorage(`goride_bookings_${user.email}`, []));
      setActiveRide(getFromStorage(`goride_active_${user.email}`, null));
      setNotifications(getFromStorage(`goride_notifs_${user.email}`, []));
    } else {
      setBookings([]);
      setActiveRide(null);
      setNotifications([]);
    }
  }, [user]);

  const persistActive = useCallback((ride) => {
    setActiveRide(ride);
    if (user) saveToStorage(`goride_active_${user.email}`, ride);
  }, [user]);

  const persistBookings = useCallback((list) => {
    setBookings(list);
    if (user) saveToStorage(`goride_bookings_${user.email}`, list);
  }, [user]);

  const addNotification = useCallback((title, body, type = 'info') => {
    const n = { id: Date.now(), title, body, type, time: new Date().toISOString(), read: false };
    setNotifications((prev) => {
      const next = [n, ...prev].slice(0, 30);
      if (user) saveToStorage(`goride_notifs_${user.email}`, next);
      return next;
    });
  }, [user]);

  const markNotifsRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      if (user) saveToStorage(`goride_notifs_${user.email}`, next);
      return next;
    });
  };

  // Create booking after user confirms fare
  const createRide = (data) => {
    const otp = generateOTP();
    const ride = {
      id: generateId('RIDE'),
      ...data,
      status: 'searching', // searching | assigned | arriving | otp | ongoing | payment | completed | cancelled
      otp,
      driver: null,
      createdAt: new Date().toISOString(),
      fare: data.fare,
    };
    persistActive(ride);
    addNotification('Searching for rider', `Looking for a ${data.vehicle} near you…`, 'info');
    return ride;
  };

  // Simulate finding a driver
  const assignDriver = () => {
    if (!activeRide) return;
    const pool = DRIVER_POOL.filter((d) => d.vehicle === activeRide.vehicle);
    const driver = pool[Math.floor(Math.random() * pool.length)] || DRIVER_POOL[0];
    const updated = { ...activeRide, status: 'assigned', driver, assignedAt: new Date().toISOString() };
    persistActive(updated);
    addNotification('Rider assigned!', `${driver.name} is on the way. Vehicle: ${driver.plate}`, 'success');
    // after short delay → arriving
    setTimeout(() => {
      const next = { ...updated, status: 'arriving' };
      persistActive(next);
      addNotification('Rider arriving', `${driver.name} is arriving at your pickup location.`, 'info');
    }, 4000);
  };

  const verifyOTP = (inputOtp) => {
    if (!activeRide || activeRide.status !== 'arriving' && activeRide.status !== 'otp') return { success: false, message: 'Invalid state' };
    if (String(inputOtp) !== String(activeRide.otp)) return { success: false, message: 'Incorrect OTP' };
    const updated = { ...activeRide, status: 'ongoing', startedAt: new Date().toISOString() };
    persistActive(updated);
    addNotification('Ride started', 'Have a safe trip!', 'success');
    return { success: true };
  };

  const completeRide = () => {
    if (!activeRide) return;
    const updated = { ...activeRide, status: 'payment' };
    persistActive(updated);
    addNotification('Destination reached', 'Please complete the payment.', 'info');
  };

  const payRide = (method = 'UPI') => {
    if (!activeRide) return;
    const completed = {
      ...activeRide,
      status: 'completed',
      paymentMethod: method,
      paidAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };
    const nextBookings = [completed, ...bookings];
    persistBookings(nextBookings);
    persistActive(null);
    addNotification('Payment successful', `₹${completed.fare} paid. Thank you for riding with GoRide!`, 'success');
    return completed;
  };

  const cancelRide = (reason = 'Changed my mind') => {
    if (!activeRide) return null;
    // Only allow cancel before the ride has started
    const cancellable = ['searching', 'assigned', 'arriving', 'otp'];
    if (!cancellable.includes(activeRide.status)) {
      return { success: false, message: 'Cannot cancel after ride has started' };
    }
    const cancelled = {
      ...activeRide,
      status: 'cancelled',
      cancelReason: reason,
      cancelledAt: new Date().toISOString(),
    };
    const nextBookings = [cancelled, ...bookings];
    persistBookings(nextBookings);
    persistActive(null);
    addNotification('Ride cancelled', `Your ride was cancelled. Reason: ${reason}`, 'warning');
    return { success: true, ride: cancelled };
  };

  return (
    <RideContext.Provider
      value={{
        activeRide,
        bookings,
        notifications,
        createRide,
        assignDriver,
        verifyOTP,
        completeRide,
        payRide,
        cancelRide,
        addNotification,
        markNotifsRead,
        unreadCount: notifications.filter((n) => !n.read).length,
      }}
    >
      {children}
    </RideContext.Provider>
  );
}

export function useRide() {
  return useContext(RideContext);
}
