import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '', type: 'success' });
  const [newCandidate, setNewCandidate] = useState({ name: '', party: '', symbol: '🏵️', description: '', color: '#f97316' });
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [userFilter, setUserFilter] = useState('all');

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    fetchAll();
  }, [tab]);

  const fetchAll = async () => {
    try {
      const [s, u, c, e] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/users'),
        API.get('/admin/candidates'),
        API.get('/admin/election')
      ]);
      setStats(s.data.stats);
      setUsers(u.data.users);
      setCandidates(c.data.candidates);
      setElection(e.data.election);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: 'success' }), 3500);
  };

  const handleVerify = async (userId, action) => {
    try {
      await API.put(`/admin/users/${userId}/verify`, { action });
      showMsg(action === 'approve' ? '✅ User approve ho gaya!' : '❌ User reject ho gaya');
      fetchAll();
    } catch (err) { showMsg('Error: ' + err.response?.data?.message, 'error'); }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('User delete karna chahte hain?')) return;
    await API.delete(`/admin/users/${userId}`);
    showMsg('User delete ho gaya');
    fetchAll();
  };

  const handleElectionToggle = async () => {
    try {
      const res = await API.put('/admin/election/toggle');
      showMsg(res.data.message);
      fetchAll();
    } catch (err) { showMsg('Error', 'error'); }
  };

  const handleElectionReset = async () => {
    if (!window.confirm('Sabhi votes reset karna chahte hain? Yeh undo nahi hoga!')) return;
    const res = await API.put('/admin/election/reset');
    showMsg(res.data.message);
    fetchAll();
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    try {
      if (editingCandidate) {
        await API.put(`/admin/candidates/${editingCandidate._id}`, newCandidate);
        showMsg('✅ Candidate update ho gaya');
        setEditingCandidate(null);
      } else {
        await API.post('/admin/candidates', newCandidate);
        showMsg('✅ Naya candidate add ho gaya');
      }
      setNewCandidate({ name: '', party: '', symbol: '🏵️', description: '', color: '#f97316' });
      fetchAll();
    } catch (err) { showMsg('Error: ' + err.response?.data?.message, 'error'); }
  };

  const handleDeleteCandidate = async (id) => {
    if (!window.confirm('Candidate delete karna chahte hain?')) return;
    await API.delete(`/admin/candidates/${id}`);
    showMsg('Candidate delete ho gaya');
    fetchAll();
  };

  const filteredUsers = userFilter === 'all' ? users : users.filter(u => u.verificationStatus === userFilter);

  const tabBtns = [
    { key: 'dashboard', label: '📊 Dashboard' },
    { key: 'users', label: `👥 Users${stats?.pendingUsers > 0 ? ` (${stats.pendingUsers})` : ''}` },
    { key: 'candidates', label: '🏅 Candidates' },
    { key: 'election', label: '🏛️ Election' },
  ];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-xl shadow">👑</div>
            <div>
              <h1 className="font-display font-bold text-xl">GaonVote Admin</h1>
              <p className="text-gray-400 text-xs">Welcome, {user?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {stats && (
              <div className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${stats.electionActive ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-gray-700 text-gray-400'}`}>
                <span className={`w-2 h-2 rounded-full ${stats.electionActive ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`} />
                {stats.electionActive ? 'Chunav Live' : 'Chunav Inactive'}
              </div>
            )}
            <button onClick={() => { logout(); navigate('/'); }} className="text-gray-400 hover:text-white text-sm transition-colors">
              Logout →
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 overflow-x-auto">
          <div className="flex gap-1">
            {tabBtns.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`py-4 px-5 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${tab === t.key ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Toast Message */}
        {msg.text && (
          <div className={`px-4 py-3 rounded-xl mb-5 text-sm font-medium animate-slide-up shadow ${msg.type === 'error' ? 'bg-red-50 border border-red-300 text-red-700' : 'bg-green-50 border border-green-300 text-green-700'}`}>
            {msg.text}
          </div>
        )}

        {/* ===== DASHBOARD ===== */}
        {tab === 'dashboard' && stats && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-display font-bold text-gray-800 mb-6">Analytics Dashboard</h2>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Kul Users', value: stats.totalUsers, icon: '👥', bg: 'bg-blue-500' },
                { label: 'Approved Voters', value: stats.approvedUsers, icon: '✅', bg: 'bg-green-500' },
                { label: 'Pending Approval', value: stats.pendingUsers, icon: '⏳', bg: 'bg-yellow-500' },
                { label: 'Votes Pade', value: stats.totalVotes, icon: '🗳️', bg: 'bg-orange-500' },
                { label: 'Voter Turnout', value: stats.turnout + '%', icon: '📊', bg: 'bg-purple-500' },
                { label: 'Rejected Users', value: stats.rejectedUsers, icon: '❌', bg: 'bg-red-500' },
              ].map((s, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 shadow hover:shadow-md transition-shadow">
                  <div className={`w-12 h-12 ${s.bg} rounded-xl flex items-center justify-center text-2xl shadow flex-shrink-0`}>{s.icon}</div>
                  <div>
                    <p className="text-2xl font-display font-bold text-gray-800">{s.value}</p>
                    <p className="text-gray-500 text-xs">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow">
              <h3 className="font-display font-bold text-gray-800 mb-4 text-lg">⚡ Quick Actions</h3>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setTab('users')} className="btn-secondary text-sm py-2.5 px-5">
                  👥 Users Verify Karein {stats.pendingUsers > 0 && <span className="ml-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{stats.pendingUsers}</span>}
                </button>
                <button onClick={() => setTab('candidates')} className="btn-secondary text-sm py-2.5 px-5">🏅 Candidates Manage Karein</button>
                <button onClick={handleElectionToggle}
                  className={`font-semibold py-2.5 px-5 rounded-xl text-sm transition-all active:scale-95 ${stats.electionActive ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}>
                  {stats.electionActive ? '⏹ Chunav Rokein' : '▶️ Chunav Shuru Karein'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===== USERS ===== */}
        {tab === 'users' && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-display font-bold text-gray-800">Users Management</h2>
              <div className="flex gap-2">
                {['all', 'pending', 'approved', 'rejected'].map(f => (
                  <button key={f} onClick={() => setUserFilter(f)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all capitalize ${userFilter === f ? 'bg-orange-500 text-white' : 'bg-white text-gray-500 border border-gray-200 hover:border-orange-300'}`}>
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 text-center py-16 text-gray-400 shadow">
                <p className="text-4xl mb-3">👤</p>
                <p>Koi user nahi mila</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredUsers.map(u => (
                  <div key={u._id} className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center font-display font-bold text-white text-lg shadow">
                        {u.name[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 text-base">{u.name}</p>
                        <p className="text-sm text-gray-400">📱 {u.mobile} &nbsp;|&nbsp; 📍 {u.village}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {u.hasVoted ? '🗳️ Vote de chuka hai' : '⭕ Abhi vote nahi diya'}
                          &nbsp;|&nbsp; {new Date(u.createdAt).toLocaleDateString('hi-IN')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`badge-${u.verificationStatus} text-xs`}>
                        {u.verificationStatus === 'pending' ? '⏳ Pending' : u.verificationStatus === 'approved' ? '✅ Approved' : '❌ Rejected'}
                      </span>
                      {u.verificationStatus !== 'approved' && (
                        <button onClick={() => handleVerify(u._id, 'approve')} className="btn-success text-xs py-1.5 px-3">Approve</button>
                      )}
                      {u.verificationStatus !== 'rejected' && (
                        <button onClick={() => handleVerify(u._id, 'reject')} className="btn-danger py-1.5 px-3 text-xs">Reject</button>
                      )}
                      <button onClick={() => handleDeleteUser(u._id)} className="text-red-400 hover:text-red-600 text-sm px-2 transition-colors" title="Delete">🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== CANDIDATES ===== */}
        {tab === 'candidates' && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-display font-bold text-gray-800 mb-6">Candidates Management</h2>

            {/* Add/Edit Form */}
            <div className="bg-white rounded-2xl border-2 border-orange-200 p-6 mb-6 shadow">
              <h3 className="font-display font-bold text-gray-700 mb-4 text-lg">
                {editingCandidate ? '✏️ Candidate Edit Karein' : '➕ Naya Candidate Add Karein'}
              </h3>
              <form onSubmit={handleAddCandidate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Candidate Naam *</label>
                  <input className="input-field" placeholder="Poora naam" required
                    value={newCandidate.name} onChange={e => setNewCandidate({ ...newCandidate, name: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Party Naam *</label>
                  <input className="input-field" placeholder="Party ka naam" required
                    value={newCandidate.party} onChange={e => setNewCandidate({ ...newCandidate, party: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Symbol (Emoji)</label>
                  <input className="input-field text-2xl" placeholder="🏵️" maxLength="4"
                    value={newCandidate.symbol} onChange={e => setNewCandidate({ ...newCandidate, symbol: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Candidate Color</label>
                  <div className="flex gap-2 items-center">
                    <input type="color" className="h-11 w-20 rounded-xl border-2 border-gray-200 cursor-pointer"
                      value={newCandidate.color} onChange={e => setNewCandidate({ ...newCandidate, color: e.target.value })} />
                    <span className="text-sm text-gray-400">{newCandidate.color}</span>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Description / Tagline</label>
                  <input className="input-field" placeholder="Candidate ke baare mein ek line..."
                    value={newCandidate.description} onChange={e => setNewCandidate({ ...newCandidate, description: e.target.value })} />
                </div>
                <div className="md:col-span-2 flex gap-3">
                  <button type="submit" className="btn-primary">{editingCandidate ? '✅ Update Karein' : '➕ Add Karein'}</button>
                  {editingCandidate && (
                    <button type="button" onClick={() => { setEditingCandidate(null); setNewCandidate({ name: '', party: '', symbol: '🏵️', description: '', color: '#f97316' }); }}
                      className="btn-secondary">Cancel</button>
                  )}
                </div>
              </form>
            </div>

            {/* Candidates List */}
            {candidates.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 text-center py-12 text-gray-400 shadow">
                <p className="text-4xl mb-3">🏅</p>
                <p>Abhi koi candidate nahi hai. Upar se add karein.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {candidates.map(c => (
                  <div key={c._id} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-start gap-4 shadow hover:shadow-md transition-shadow">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl flex-shrink-0 shadow"
                      style={{ backgroundColor: c.color + '22', border: `3px solid ${c.color}` }}>
                      {c.symbol}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-gray-800 text-lg">{c.name}</p>
                      <p className="text-sm text-gray-500">{c.party}</p>
                      {c.description && <p className="text-xs text-gray-400 mt-1 truncate">{c.description}</p>}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-sm font-semibold text-orange-600">🗳️ {c.voteCount} votes</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <button onClick={() => { setEditingCandidate(c); setNewCandidate({ name: c.name, party: c.party, symbol: c.symbol, description: c.description || '', color: c.color || '#f97316' }); window.scrollTo(0, 0); }}
                        className="text-blue-500 hover:text-blue-700 text-sm font-medium transition-colors">✏️ Edit</button>
                      <button onClick={() => handleDeleteCandidate(c._id)} className="text-red-400 hover:text-red-600 text-sm transition-colors">🗑️ Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== ELECTION ===== */}
        {tab === 'election' && election && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-display font-bold text-gray-800 mb-6">Election Control Panel</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Toggle */}
              <div className="bg-white rounded-2xl border-2 border-orange-200 p-6 shadow">
                <h3 className="font-display font-bold text-gray-700 mb-4 text-lg">⚡ Chunav Start/Stop</h3>
                <div className={`p-5 rounded-xl mb-5 text-center border-2 ${election.isActive ? 'bg-green-50 border-green-300' : 'bg-gray-50 border-gray-200'}`}>
                  <div className="text-5xl mb-2">{election.isActive ? '🟢' : '⏸️'}</div>
                  <p className={`text-2xl font-display font-bold ${election.isActive ? 'text-green-600' : 'text-gray-500'}`}>
                    {election.isActive ? 'Chunav Active Hai' : 'Chunav Inactive Hai'}
                  </p>
                  {election.startedAt && <p className="text-sm text-gray-400 mt-1">Shuru: {new Date(election.startedAt).toLocaleString('hi-IN')}</p>}
                  {election.endedAt && <p className="text-sm text-gray-400">Khatam: {new Date(election.endedAt).toLocaleString('hi-IN')}</p>}
                </div>
                <button onClick={handleElectionToggle}
                  className={`w-full font-display font-bold py-4 rounded-xl transition-all active:scale-95 text-xl shadow-lg ${election.isActive ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'}`}>
                  {election.isActive ? '⏹ Chunav Band Karein' : '▶️ Chunav Shuru Karein'}
                </button>
              </div>

              {/* Danger Zone */}
              <div className="bg-white rounded-2xl border-2 border-red-200 p-6 shadow">
                <h3 className="font-display font-bold text-red-700 mb-2 text-lg">⚠️ Danger Zone</h3>
                <p className="text-sm text-gray-500 mb-5 leading-relaxed">
                  Yeh button sabhi votes ko saaf kar dega aur election reset kar dega. Yeh action undo nahi ho sakta. Sochkar use karein!
                </p>
                <button onClick={handleElectionReset}
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-display font-bold py-3 rounded-xl transition-all active:scale-95 shadow">
                  🔄 Sabhi Votes Reset Karein
                </button>
              </div>

              {/* Live Stats */}
              {stats && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow md:col-span-2">
                  <h3 className="font-display font-bold text-gray-700 mb-5 text-lg">📊 Live Statistics</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Vote Dene Wale', value: stats.votedUsers, color: 'bg-orange-50 text-orange-600' },
                      { label: 'Eligible Voters', value: stats.approvedUsers, color: 'bg-green-50 text-green-600' },
                      { label: 'Total Votes', value: stats.totalVotes, color: 'bg-blue-50 text-blue-600' },
                      { label: 'Turnout %', value: stats.turnout + '%', color: 'bg-purple-50 text-purple-600' },
                    ].map((s, i) => (
                      <div key={i} className={`${s.color.split(' ')[0]} rounded-xl p-4 text-center`}>
                        <p className={`text-3xl font-display font-bold ${s.color.split(' ')[1]}`}>{s.value}</p>
                        <p className="text-gray-500 text-xs mt-1">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
