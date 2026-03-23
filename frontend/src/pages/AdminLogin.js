import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const AdminLogin = () => {
  const [form, setForm] = useState({ mobile: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await API.post('/auth/admin-login', form);
      login(res.data.user, res.data.token);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl shadow-2xl mb-4">
            <span className="text-5xl">👑</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-white">Admin Panel</h1>
          <p className="text-gray-400 mt-1">Sirf authorized admin ke liye</p>
        </div>

        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-8 shadow-2xl">
          {error && (
            <div className="bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded-xl mb-4 text-sm">⚠️ {error}</div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-1">Admin Mobile Number</label>
              <input
                className="w-full bg-gray-700 border-2 border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 placeholder-gray-500 transition-colors"
                placeholder="Admin mobile number"
                value={form.mobile} onChange={e => setForm({ ...form, mobile: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-1">Password</label>
              <input type="password"
                className="w-full bg-gray-700 border-2 border-gray-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 placeholder-gray-500 transition-colors"
                placeholder="Admin password"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-600 text-white font-display font-bold py-3 px-6 rounded-xl transition-all active:scale-95 shadow-lg text-base mt-2">
              {loading ? '⏳ Checking...' : '🔐 Admin Login →'}
            </button>
          </form>

          <div className="mt-5 p-4 bg-gray-700/50 rounded-xl">
            <p className="text-xs text-gray-400 font-semibold mb-1">Demo Credentials:</p>
            <p className="text-xs text-amber-400">📱 Mobile: 9999999999</p>
            <p className="text-xs text-amber-400">🔑 Password: admin123</p>
          </div>

          <div className="mt-4 text-center">
            <Link to="/login" className="text-gray-500 hover:text-gray-300 text-sm transition-colors">
              ← User Login par wapas jaayein
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
