import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import API from '../utils/api';

const COLORS = ['#f97316', '#16a34a', '#2563eb', '#dc2626', '#7c3aed', '#0891b2'];

const Results = () => {
  const [candidates, setCandidates] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchResults = async () => {
    try {
      const [c, e] = await Promise.all([
        API.get('/vote/candidates'),
        API.get('/vote/election-status')
      ]);
      setCandidates(c.data.candidates);
      setTotalVotes(c.data.totalVotes);
      setElection(e.data.election);
    } catch (err) { } finally { setLoading(false); }
  };

  const leader = candidates[0];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-orange-50">
      <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-orange-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-display font-bold text-gray-800">📊 Chunav Natije</h1>
          <p className="text-gray-500 mt-1">{election?.title || 'Gram Panchayat Chunav'}</p>
          <div className="mt-3 flex items-center justify-center gap-3">
            <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold ${election?.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              <span className={`w-2 h-2 rounded-full ${election?.isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              {election?.isActive ? '🔴 Live - Chunav Chal Raha Hai' : 'Chunav Khatam / Shuru Nahi Hua'}
            </span>
          </div>
        </div>

        {/* Leader Banner */}
        {leader && totalVotes > 0 && (
          <div className="card border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 mb-6 text-center shadow-lg">
            <div className="text-4xl mb-2">🏆</div>
            <p className="text-xs text-amber-600 font-bold uppercase tracking-widest mb-1">Abhi Aage Hai</p>
            <h2 className="text-3xl font-display font-bold text-gray-800">{leader.name}</h2>
            <p className="text-gray-500 text-lg">{leader.party}</p>
            <div className="flex justify-center gap-8 mt-4">
              <div className="bg-white rounded-xl px-6 py-3 shadow">
                <p className="text-3xl font-display font-bold text-orange-600">{leader.voteCount}</p>
                <p className="text-xs text-gray-400">Votes</p>
              </div>
              <div className="bg-white rounded-xl px-6 py-3 shadow">
                <p className="text-3xl font-display font-bold text-orange-600">{leader.percentage}%</p>
                <p className="text-xs text-gray-400">Percentage</p>
              </div>
            </div>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="card text-center shadow">
            <p className="text-3xl font-display font-bold text-orange-600">{totalVotes}</p>
            <p className="text-gray-500 text-sm mt-1">Kul Votes</p>
          </div>
          <div className="card text-center shadow">
            <p className="text-3xl font-display font-bold text-green-600">{candidates.length}</p>
            <p className="text-gray-500 text-sm mt-1">Candidates</p>
          </div>
          <div className="card text-center shadow">
            <p className="text-xl font-display font-bold text-blue-600">{election?.isActive ? '🟢 Active' : '⏸️ Inactive'}</p>
            <p className="text-gray-500 text-sm mt-1">Status</p>
          </div>
        </div>

        {/* Charts */}
        {totalVotes > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Bar Chart */}
            <div className="card shadow">
              <h3 className="font-display font-bold text-gray-800 mb-4 text-lg">📊 Vote Count</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={candidates} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val) => [`${val} votes`, 'Votes']} />
                  <Bar dataKey="voteCount" radius={[6, 6, 0, 0]}>
                    {candidates.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart */}
            <div className="card shadow">
              <h3 className="font-display font-bold text-gray-800 mb-4 text-lg">🥧 Vote Share</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={candidates} dataKey="voteCount" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ percentage }) => `${percentage}%`}>
                    {candidates.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend formatter={(val) => <span style={{ fontSize: '11px' }}>{val}</span>} />
                  <Tooltip formatter={(val) => [`${val} votes`]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Progress Bars */}
        <div className="card shadow">
          <h3 className="font-display font-bold text-gray-800 mb-6 text-lg">🏅 Candidates ka Haal</h3>
          {candidates.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Abhi koi candidate nahi hai</p>
          ) : (
            <div className="space-y-6">
              {candidates.map((c, i) => (
                <div key={c._id}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-sm"
                        style={{ backgroundColor: COLORS[i % COLORS.length] + '22', border: `2px solid ${COLORS[i % COLORS.length]}` }}>
                        {c.symbol || '🏵️'}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 flex items-center gap-2">
                          {c.name}
                          {i === 0 && totalVotes > 0 && <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">🏆 1st</span>}
                        </p>
                        <p className="text-xs text-gray-400">{c.party}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-display font-bold text-gray-800 text-lg">{c.voteCount} <span className="text-gray-400 font-normal text-xs">votes</span></p>
                      <p className="text-sm font-bold" style={{ color: COLORS[i % COLORS.length] }}>{c.percentage}%</p>
                    </div>
                  </div>
                  <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${c.percentage}%`, backgroundColor: COLORS[i % COLORS.length] }} />
                  </div>
                </div>
              ))}
            </div>
          )}
          {totalVotes === 0 && candidates.length > 0 && (
            <p className="text-center text-gray-400 text-sm mt-6 py-4 bg-gray-50 rounded-xl">
              🗳️ Abhi koi vote nahi pada hai
            </p>
          )}
        </div>

        <p className="text-center text-gray-400 text-xs mt-4">🔄 Har 10 second mein auto-refresh hota hai</p>
      </div>
    </div>
  );
};

export default Results;
