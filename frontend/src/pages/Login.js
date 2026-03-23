import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const Login = () => {
  const [step, setStep] = useState(1);
  const [mobile, setMobile] = useState('');
  const [userId, setUserId] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await API.post('/auth/send-otp', { mobile });
      setUserId(res.data.userId);
      setDemoOtp(res.data.otp);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Error aaya');
    } finally { setLoading(false); }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await API.post('/auth/login-verify', { userId, otp });
      login(res.data.user, res.data.token);
      navigate(res.data.user.role === 'admin' ? '/admin' : '/vote');
    } catch (err) {
      setError(err.response?.data?.message || 'OTP galat hai');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl shadow-lg mb-4">
            <span className="text-3xl">🔐</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-gray-800">Login Karein</h1>
          <p className="text-gray-500 mt-1">Apne mobile se OTP ke zariye login karein</p>
        </div>

        {params.get('registered') && (
          <div className="bg-green-50 border-2 border-green-300 text-green-700 px-4 py-3 rounded-xl mb-4 text-sm font-medium flex items-center gap-2">
            ✅ Registration successful! Admin approval ke baad vote de sakte hain.
          </div>
        )}

        <div className="card shadow-xl">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">⚠️ {error}</div>
          )}

          {step === 1 ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Registered Mobile Number</label>
                <div className="flex gap-2">
                  <span className="flex items-center px-3 bg-gray-100 border-2 border-gray-200 rounded-xl text-gray-600 text-sm font-medium">+91</span>
                  <input className="input-field flex-1" placeholder="10 digit mobile number" maxLength="10"
                    value={mobile} onChange={e => setMobile(e.target.value)} required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full text-base">
                {loading ? '⏳ Sending...' : '📲 OTP Bhejein →'}
              </button>
              <p className="text-center text-sm text-gray-500">
                Naya account? <Link to="/register" className="text-orange-600 font-semibold hover:underline">Register Karein</Link>
              </p>
              <div className="border-t border-gray-100 pt-4 text-center">
                <Link to="/admin-login" className="text-sm text-gray-400 hover:text-orange-500 transition-colors">
                  👑 Admin? Yahan Login Karein →
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-5">
              <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4">
                <p className="font-semibold text-orange-700 text-sm">📱 OTP bheja gaya: +91 {mobile}</p>
                {demoOtp && (
                  <div className="mt-2 bg-white border border-orange-300 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">🔐 Demo OTP:</p>
                    <p className="text-3xl font-display font-bold text-orange-600 tracking-widest text-center">{demoOtp}</p>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">OTP Daalen</label>
                <input className="input-field text-center text-3xl tracking-widest font-bold py-4"
                  placeholder="● ● ● ● ● ●" maxLength="6"
                  value={otp} onChange={e => setOtp(e.target.value)} required />
              </div>
              <button type="submit" disabled={loading} className="btn-success w-full text-base">
                {loading ? '⏳ Login ho raha hai...' : '✅ Login Karein'}
              </button>
              <button type="button" onClick={() => { setStep(1); setOtp(''); setError(''); }} className="btn-secondary w-full">
                ← Wapas Jaayein
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
