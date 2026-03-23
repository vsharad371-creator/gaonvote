import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const Vote = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [selected, setSelected] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [c, e] = await Promise.all([
        API.get('/vote/candidates'),
        API.get('/vote/election-status')
      ]);
      setCandidates(c.data.candidates);
      setElection(e.data.election);
    } catch (err) {
      setError('Data load nahi ho saka');
    } finally { setLoading(false); }
  };

  const handleVote = async () => {
    if (!selected) return;
    setVoting(true); setError('');
    try {
      const res = await API.post('/vote/cast', { candidateId: selected });
      setSuccess(res.data.message);
      await refreshUser();
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Vote nahi pada');
    } finally { setVoting(false); }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-orange-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 font-display text-lg">Load ho raha hai...</p>
      </div>
    </div>
  );

  const notVerified = !user?.isVerified;
  const alreadyVoted = user?.hasVoted;
  const electionInactive = !election?.isActive;
  const canVote = !notVerified && !alreadyVoted && !electionInactive && !success;

  return (
    <div className="min-h-screen bg-orange-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-display font-bold text-gray-800">🗳️ Vote Karein</h1>
          <p className="text-gray-500 mt-1">Apne pasandida candidate ko chunein</p>
          <div className="mt-3">
            <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold ${election?.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              <span className={`w-2 h-2 rounded-full ${election?.isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              {election?.isActive ? 'Chunav Chal Raha Hai' : 'Chunav Active Nahi Hai'}
            </span>
          </div>
        </div>

        {/* Status Banners */}
        {success && (
          <div className="bg-green-50 border-2 border-green-400 rounded-2xl p-8 mb-6 text-center animate-slide-up shadow-lg">
            <div className="text-6xl mb-4">🎉</div>
            <p className="text-green-700 font-display font-bold text-2xl">{success}</p>
            <p className="text-green-600 mt-2">Aapka vote safely record ho gaya hai. Dhanyawad!</p>
            <button onClick={() => navigate('/results')} className="mt-6 btn-success text-base px-8">
              📊 Live Natije Dekhein →
            </button>
          </div>
        )}

        {alreadyVoted && !success && (
          <div className="bg-blue-50 border-2 border-blue-300 rounded-2xl p-6 mb-6 text-center shadow">
            <div className="text-5xl mb-3">✅</div>
            <p className="text-blue-700 font-display font-bold text-xl">Aap vote de chuke hain!</p>
            <p className="text-blue-500 mt-2 text-sm">Ek व्यक्ति sirf ek baar vote de sakta hai</p>
            <button onClick={() => navigate('/results')} className="mt-4 btn-primary">📊 Natije Dekhein</button>
          </div>
        )}

        {notVerified && !success && (
          <div className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl p-6 mb-6 text-center shadow">
            <div className="text-5xl mb-3">{user?.verificationStatus === 'rejected' ? '❌' : '⏳'}</div>
            <p className="text-yellow-800 font-display font-bold text-xl">
              {user?.verificationStatus === 'rejected' ? 'Verification Rejected' : 'Verification Pending'}
            </p>
            <p className="text-yellow-600 mt-2 text-sm">
              {user?.verificationStatus === 'rejected'
                ? 'Admin ne aapki request reject ki hai. Admin se sampark karein.'
                : 'Admin se approval ka wait karein. Approve hone ke baad vote de sakte hain.'}
            </p>
          </div>
        )}

        {electionInactive && !notVerified && !alreadyVoted && !success && (
          <div className="bg-gray-50 border-2 border-gray-300 rounded-2xl p-6 mb-6 text-center shadow">
            <div className="text-5xl mb-3">⏸️</div>
            <p className="text-gray-700 font-display font-bold text-xl">Chunav Shuru Nahi Hua</p>
            <p className="text-gray-500 mt-2 text-sm">Admin ke election start karne ka intezaar karein</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">⚠️ {error}</div>
        )}

        {/* Candidates Grid */}
        {!alreadyVoted && !success && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {candidates.map(candidate => (
                <div key={candidate._id}
                  onClick={() => canVote && setSelected(candidate._id)}
                  className={`bg-white rounded-2xl border-2 p-6 transition-all duration-200 ${
                    canVote ? 'cursor-pointer hover:shadow-xl' : 'cursor-not-allowed opacity-70'
                  } ${selected === candidate._id
                      ? 'border-orange-500 shadow-orange-200 shadow-lg scale-105 bg-orange-50'
                      : 'border-gray-100 hover:border-orange-200 shadow-md'
                  }`}
                >
                  <div className="text-center mb-4">
                    <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl mx-auto mb-4 shadow-md"
                      style={{ backgroundColor: (candidate.color || '#f97316') + '22', border: `3px solid ${candidate.color || '#f97316'}` }}>
                      {candidate.symbol || '🏵️'}
                    </div>
                    <h3 className="font-display font-bold text-gray-800 text-xl">{candidate.name}</h3>
                    <span className="inline-block text-xs font-semibold px-3 py-1.5 rounded-full mt-2"
                      style={{ backgroundColor: (candidate.color || '#f97316') + '20', color: candidate.color || '#f97316' }}>
                      {candidate.party}
                    </span>
                  </div>
                  {candidate.description && (
                    <p className="text-gray-500 text-sm text-center leading-relaxed">{candidate.description}</p>
                  )}
                  {selected === candidate._id && (
                    <div className="mt-4 flex items-center justify-center gap-2 text-orange-600 font-semibold text-sm">
                      <span className="w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs">✓</span>
                      Chunav Gaya
                    </div>
                  )}
                </div>
              ))}
            </div>

            {canVote && (
              <div className="text-center">
                <p className="text-gray-500 text-sm mb-4">
                  {selected ? `✅ Aapne ${candidates.find(c => c._id === selected)?.name} ko chuna hai` : '👆 Pehle ek candidate chunein'}
                </p>
                <button onClick={handleVote} disabled={!selected || voting}
                  className={`font-display font-bold py-4 px-16 rounded-2xl text-xl shadow-lg transition-all duration-200 ${
                    selected && !voting
                      ? 'bg-green-600 hover:bg-green-700 text-white active:scale-95 hover:shadow-xl'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}>
                  {voting ? '⏳ Vote Pad Raha Hai...' : selected ? '✅ Vote Dein' : '👆 Candidate Chunein'}
                </button>
                {selected && (
                  <p className="text-xs text-gray-400 mt-3">⚠️ Vote dene ke baad change nahi ho sakta</p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Vote;
