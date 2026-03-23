import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const Home = () => {
  const { user } = useAuth();
  const [election, setElection] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    API.get('/vote/election-status').then(r => setElection(r.data.election)).catch(() => {});
    // Public stats from results endpoint
    API.get('/vote/candidates').then(r => {
      setStats({ totalVotes: r.data.totalVotes, candidates: r.data.candidates.length });
    }).catch(() => {});
  }, []);

  return (
    <div className="india-pattern min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 opacity-90" />
        <div className="absolute inset-0 india-pattern opacity-30" />

        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-5 rounded-full" />
        <div className="absolute -bottom-16 -left-16 w-80 h-80 bg-white opacity-5 rounded-full" />

        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-32 text-center">
          {/* Ashoka Chakra inspired icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-2xl mb-6 animate-pulse-slow">
            <span className="text-4xl">🏛️</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-4 leading-tight">
            GaonVote
          </h1>
          <p className="text-orange-100 text-xl md:text-2xl font-display mb-3">
            ग्राम पंचायत चुनाव प्रणाली
          </p>
          <p className="text-orange-200 text-base md:text-lg max-w-2xl mx-auto mb-10">
            Apne gaon ke pradhan ka chunav karein — Safe, Secure, aur Transparent digital voting
          </p>

          {/* Election Status Badge */}
          {election && (
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-8 ${
              election.isActive
                ? 'bg-green-500 text-white animate-pulse'
                : 'bg-white/20 text-white'
            }`}>
              <span className={`w-2 h-2 rounded-full ${election.isActive ? 'bg-white' : 'bg-orange-200'}`} />
              {election.isActive ? '🟢 Chunav Chal Raha Hai!' : '⏸️ Chunav Shuru Nahi Hua'}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!user ? (
              <>
                <Link to="/register" className="bg-white text-orange-600 font-display font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 text-lg hover:bg-orange-50 active:scale-95">
                  📝 Register Karein
                </Link>
                <Link to="/login" className="bg-transparent border-2 border-white text-white font-display font-bold py-3 px-8 rounded-xl hover:bg-white/10 transition-all duration-200 text-lg active:scale-95">
                  🔐 Login Karein
                </Link>
              </>
            ) : user.role === 'admin' ? (
              <Link to="/admin" className="bg-white text-orange-600 font-display font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all text-lg active:scale-95">
                👑 Admin Panel
              </Link>
            ) : (
              <Link to="/vote" className="bg-white text-orange-600 font-display font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all text-lg active:scale-95">
                🗳️ Vote Karein
              </Link>
            )}
            <Link to="/results" className="bg-transparent border-2 border-white text-white font-display font-bold py-3 px-8 rounded-xl hover:bg-white/10 transition-all text-lg active:scale-95">
              📊 Natije Dekhein
            </Link>
          </div>

          {/* Stats */}
          {stats && (
            <div className="flex justify-center gap-8 mt-12">
              <div className="text-center">
                <p className="text-3xl font-display font-bold text-white">{stats.totalVotes}</p>
                <p className="text-orange-200 text-sm">Votes Pade</p>
              </div>
              <div className="w-px bg-white/30" />
              <div className="text-center">
                <p className="text-3xl font-display font-bold text-white">{stats.candidates}</p>
                <p className="text-orange-200 text-sm">Candidates</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-display font-bold text-center text-gray-800 mb-3">
          GaonVote Kyun Chunein?
        </h2>
        <p className="text-center text-gray-500 mb-12">Hamare system ki khasiyatein</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: '🔐',
              title: 'Surakshit Matdan',
              desc: 'OTP verification aur JWT authentication se aapka vote bilkul safe hai. Ek insaan sirf ek baar vote de sakta hai.',
              color: 'border-orange-300 bg-orange-50'
            },
            {
              icon: '✅',
              title: 'Admin Verification',
              desc: 'Koi bhi seedha vote nahi de sakta. Admin pehle user ko verify karta hai, tab hi voting ki ijazat milti hai.',
              color: 'border-green-300 bg-green-50'
            },
            {
              icon: '📊',
              title: 'Live Natije',
              desc: 'Real-time vote count aur percentage ke saath live results dekh sakte hain. Progress bars aur charts ke saath.',
              color: 'border-blue-300 bg-blue-50'
            },
            {
              icon: '📱',
              title: 'Mobile Friendly',
              desc: 'Har device par perfectly kaam karta hai. Ghar baithe phone se hi vote karein.',
              color: 'border-purple-300 bg-purple-50'
            },
            {
              icon: '🏘️',
              title: 'Gaon Ka Apna System',
              desc: 'Hindi aur English dono languages mein support. Gram panchayat ke liye specially designed.',
              color: 'border-amber-300 bg-amber-50'
            },
            {
              icon: '🔒',
              title: 'No Duplicate Vote',
              desc: 'Ek baar vote dene ke baad dobara vote dene ki koi gunjayish nahi. Poora system fraud-proof hai.',
              color: 'border-red-300 bg-red-50'
            }
          ].map((f, i) => (
            <div key={i} className={`card border-2 ${f.color} hover:shadow-lg transition-shadow duration-200 animate-slide-up`}
              style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="text-4xl mb-3">{f.icon}</div>
              <h3 className="font-display font-bold text-gray-800 text-lg mb-2">{f.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gradient-to-r from-orange-50 to-amber-50 py-16">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-display font-bold text-center text-gray-800 mb-12">
            Kaise Kaam Karta Hai?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '1', icon: '📝', title: 'Register Karein', desc: 'Apna naam, mobile aur gaon ka naam enter karein' },
              { step: '2', icon: '✅', title: 'Admin Approve', desc: 'Admin aapke request ko verify karke approve karega' },
              { step: '3', icon: '🔐', title: 'OTP Login', desc: 'Mobile OTP se login karein aur verify ho jaayein' },
              { step: '4', icon: '🗳️', title: 'Vote Karein', desc: 'Apne pasandida candidate ko vote dein' },
            ].map((s, i) => (
              <div key={i} className="text-center relative">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-500 text-white rounded-full text-2xl shadow-lg mb-4 font-display font-bold">
                  {s.icon}
                </div>
                <div className="absolute top-5 left-1/2 w-full h-0.5 bg-orange-200 -z-10 hidden md:block" />
                <span className="inline-block bg-orange-100 text-orange-700 text-xs font-bold px-2 py-0.5 rounded-full mb-2">
                  Step {s.step}
                </span>
                <h3 className="font-display font-bold text-gray-800 mb-1">{s.title}</h3>
                <p className="text-gray-500 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 py-8 text-center">
        <p className="font-display text-lg text-white mb-1">🏛️ GaonVote</p>
        <p className="text-sm">Gram Panchayat Digital Election System</p>
        <p className="text-xs mt-2 text-gray-500">Made with ❤️ for Indian Villages | Demo Version</p>
      </footer>
    </div>
  );
};

export default Home;
