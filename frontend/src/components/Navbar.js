import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const navLinks = user
    ? user.role === 'admin'
      ? [
          { to: '/admin', label: 'Dashboard' },
          { to: '/results', label: 'Results' },
        ]
      : [
          { to: '/vote', label: '🗳️ Vote Karein' },
          { to: '/results', label: '📊 Natije' },
        ]
    : [];

  return (
    <nav className="bg-white shadow-sm border-b-2 border-orange-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-display font-bold text-sm">GV</span>
            </div>
            <div>
              <span className="font-display font-bold text-orange-600 text-xl">GaonVote</span>
              <span className="text-xs text-gray-400 block leading-none">ग्राम मतदान प्रणाली</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`font-medium text-sm transition-colors ${
                  location.pathname === link.to
                    ? 'text-orange-600 font-semibold'
                    : 'text-gray-600 hover:text-orange-500'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <>
                <Link to="/login" className="text-gray-600 hover:text-orange-500 font-medium text-sm transition-colors">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Register</Link>
              </>
            )}
            {user && (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-700">{user.name}</p>
                  <p className="text-xs text-gray-400">{user.role === 'admin' ? '👑 Admin' : `📍 ${user.village}`}</p>
                </div>
                <button onClick={handleLogout} className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors">
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu btn */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg text-gray-600">
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-orange-100 px-4 py-4 space-y-3 animate-fade-in">
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
              className="block text-gray-700 font-medium py-2 hover:text-orange-500">{link.label}</Link>
          ))}
          {!user && (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="block text-gray-700 font-medium py-2">Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="block btn-primary text-center">Register</Link>
            </>
          )}
          {user && (
            <div className="border-t border-gray-100 pt-3">
              <p className="text-sm text-gray-600 mb-2">Logged in: <strong>{user.name}</strong></p>
              <button onClick={handleLogout} className="text-red-500 font-medium text-sm">Logout</button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
