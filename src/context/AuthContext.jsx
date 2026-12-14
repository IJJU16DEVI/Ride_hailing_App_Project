import { createContext, useContext, useState, useEffect } from 'react';
import { getFromStorage, saveToStorage, removeFromStorage } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // seed demo user
    const users = getFromStorage('goride_users', []);
    if (users.length === 0) {
      saveToStorage('goride_users', [{
        id: 1,
        name: 'Demo User',
        email: 'demo@goride.com',
        phone: '9876543210',
        password: 'Demo@123',
      }]);
    }
    setUser(getFromStorage('goride_current_user'));
    setLoading(false);
  }, []);

  const register = ({ name, email, phone, password }) => {
    const users = getFromStorage('goride_users', []);
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, message: 'Email already registered' };
    }
    if (!name || name.length < 2) return { success: false, message: 'Enter a valid name' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { success: false, message: 'Invalid email' };
    if (!/^[6-9]\d{9}$/.test(phone)) return { success: false, message: 'Valid 10-digit phone required' };
    if (!password || password.length < 6) return { success: false, message: 'Password min 6 characters' };

    const newUser = { id: Date.now(), name: name.trim(), email: email.toLowerCase().trim(), phone, password };
    users.push(newUser);
    saveToStorage('goride_users', users);
    const session = { id: newUser.id, name: newUser.name, email: newUser.email, phone: newUser.phone };
    saveToStorage('goride_current_user', session);
    setUser(session);
    return { success: true };
  };

  const login = (email, password) => {
    const users = getFromStorage('goride_users', []);
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!found) return { success: false, message: 'Invalid email or password' };
    const session = { id: found.id, name: found.name, email: found.email, phone: found.phone };
    saveToStorage('goride_current_user', session);
    setUser(session);
    return { success: true };
  };

  const logout = () => {
    removeFromStorage('goride_current_user');
    setUser(null);
  };

  const updateProfile = (updates) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    saveToStorage('goride_current_user', updated);
    setUser(updated);
    const users = getFromStorage('goride_users', []);
    const idx = users.findIndex((u) => u.email === user.email);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...updates };
      saveToStorage('goride_users', users);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
