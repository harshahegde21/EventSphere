import React from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { Calendar, LogOut, LogIn, Shield, Sun, Moon } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';

// Pages
import HomePage from './pages/HomePage';
import EventDetailsPage from './pages/EventDetailsPage';
import AdminDashboard from './pages/AdminDashboard';
import EventFormPage from './pages/EventFormPage';
import EventRegistrationsPage from './pages/EventRegistrationsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AllRegistrationsPage from './pages/AllRegistrationsPage';

// Protected Route for Admin
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader"></div>;
  if (!user || user.role !== 'admin') return <Navigate to="/login" />;
  return children;
};

// Protected Route for logged-in users
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader"></div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

// Navbar component
const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <Calendar size={28} />
        <span>EventSphere</span>
      </Link>
      <div className="nav-links">
        <Link to="/" className="nav-link">Events</Link>
        {user && user.role === 'admin' && (
          <Link to="/admin" className="nav-link">
            <Shield size={16} style={{ marginRight: '4px' }} /> Admin
          </Link>
        )}
        
        <button onClick={toggleTheme} className="theme-toggle" title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {user ? (
          <div className="flex items-center gap-2">
            <span className="badge">{user.name} ({user.role})</span>
            <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem' }}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        ) : (
          <Link to="/login" className="btn btn-primary" style={{ padding: '0.4rem 1rem' }}>
            <LogIn size={16} /> Sign In
          </Link>
        )}
      </div>
    </nav>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="app-container">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/events/:id" element={<EventDetailsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="/admin/events/new" element={<AdminRoute><EventFormPage /></AdminRoute>} />
                <Route path="/admin/events/:id/edit" element={<AdminRoute><EventFormPage /></AdminRoute>} />
                <Route path="/admin/events/:id/registrations" element={<AdminRoute><EventRegistrationsPage /></AdminRoute>} />
                <Route path="/admin/registrations" element={<AdminRoute><AllRegistrationsPage /></AdminRoute>} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
