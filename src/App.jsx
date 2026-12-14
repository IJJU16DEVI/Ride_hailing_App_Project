import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { RideProvider } from './context/RideContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Book from './pages/Book';
import LiveRide from './pages/LiveRide';
import Bookings from './pages/Bookings';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RideProvider>
          <div className="d-flex flex-column min-vh-100">
            <Navbar />
            <main className="flex-grow-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/book" element={<Book />} />
                <Route path="/live" element={<LiveRide />} />
                <Route path="/bookings" element={<Bookings />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/notifications" element={<Notifications />} />
              </Routes>
            </main>
            <footer className="py-3 text-center text-white small" style={{ background: '#0b3d2e' }}>
              © {new Date().getFullYear()} GoRide · Frontend demo · Not for production payments
            </footer>
          </div>
        </RideProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
