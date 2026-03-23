import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../utils/api';

const Register = () => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', mobile: '', village: '' });
  const [userId, setUserId] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await API.post('/auth/register', form);
      setUserId(res.data.userId);
      setDemoOtp(res.data.otp);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Kuch error aaya, dobara try karein');
    } finally { setLoading(false); }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await API.post('/auth/verify-otp', { userId, otp });
      navigate('/login?registered=true');
    } catch (err) {
      setError(err.response?.data?.message || 'OTP galat hai');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl shadow-lg mb-4">
            <span className="text-3xl">📝</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-gray-800">Register Karein</h1>
          <p className="text-gray-500 mt-1">Chunav mein bhag lene ke liye pehle register karein</p>
        </div>

        <div className="card shadow-xl">
          {/* Progress Steps */}
          <div className="flex items-center mb-8">
            {['Jankari Bharein', 'OTP Verify'].map((s, i) => (
              <React.Fragment key={i}>
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step > i ? 'bg-orange-500 text-white' : step === i + 1 ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                    {step > i + 1 ? '✓' : i + 1}
                  </div>
                  <span className={`text-sm font-medium hidden sm:block ${step === i + 1 ? 'text-orange-600' : 'text-gray-400'}`}>{s}</span>
                </div>
                {i < 1 && <div className="flex-1 h-0.5 bg-gray-200 mx-2" />}
              </React.Fragment>
            ))}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">पूरा नाम <span className="text-red-400">*</span></label>
                <input className="input-field" placeholder="Apna poora naam likhein"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Mobile Number <span className="text-red-400">*</span></label>
                <div className="flex gap-2">
                  <span className="flex items-center px-3 bg-gray-100 border-2 border-gray-200 rounded-xl text-gray-600 font-medium text-sm">+91</span>
                  <input className="input-field flex-1" placeholder="10 digit number" maxLength="10"
                    value={form.mobile} onChange={e => setForm({ ...form, mobile: e.target.value })} required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">गाँव का नाम <span className="text-red-400">*</span></label>
                <input className="input-field" placeholder="Apne gaon ka naam likhein"
                  value={form.village} onChange={e => setForm({ ...form, village: e.target.value })} required />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full text-base">
                {loading ? '⏳ Wait karein...' : '📲 OTP Bhejein →'}
              </button>
              <p className="text-center text-sm text-gray-500">
                Pehle se account hai? <Link to="/login" className="text-orange-600 font-semibold hover:underline">Login Karein</Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4">
                <p className="font-semibold text-orange-700 text-sm">📱 OTP bheja gaya: {form.mobile}</p>
                {demoOtp && (
                  <div className="mt-2 bg-white border border-orange-300 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">🔐 Demo OTP (console me bhi hai):</p>
                    <p className="text-3xl font-display font-bold text-orange-600 tracking-widest text-center">{demoOtp}</p>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">6-Digit OTP Daalen</label>
                <input className="input-field text-center text-3xl tracking-widest font-bold py-4"
                  placeholder="● ● ● ● ● ●" maxLength="6"
                  value={otp} onChange={e => setOtp(e.target.value)} required />
              </div>
              <button type="submit" disabled={loading} className="btn-success w-full text-base">
                {loading ? '⏳ Verify ho raha hai...' : '✅ OTP Verify Karein'}
              </button>
              <button type="button" onClick={() => { setStep(1); setError(''); }} className="btn-secondary w-full">
                ← Wapas Jaayein
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
