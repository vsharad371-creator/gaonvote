const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Candidate = require('../models/Candidate');
const Election = require('../models/Election');
const { protect, adminOnly } = require('../middleware/auth');

// All routes need admin auth
router.use(protect, adminOnly);

// ============ USER MANAGEMENT ============

// @GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { status } = req.query;
    let filter = { role: 'user' };
    if (status) filter.verificationStatus = status;

    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/admin/users/:id/verify
router.put('/users/:id/verify', async (req, res) => {
  try {
    const { action, reason } = req.body; // action: 'approve' | 'reject'

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User nahi mila' });

    if (action === 'approve') {
      user.verificationStatus = 'approved';
      user.isVerified = true;
      user.rejectionReason = '';
    } else if (action === 'reject') {
      user.verificationStatus = 'rejected';
      user.isVerified = false;
      user.rejectionReason = reason || 'Documents valid nahi hain';
    } else {
      return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    await user.save();
    res.json({ success: true, message: `User ${action === 'approve' ? 'approve' : 'reject'} ho gaya`, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User delete ho gaya' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============ CANDIDATE MANAGEMENT ============

// @GET /api/admin/candidates
router.get('/candidates', async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ createdAt: -1 });
    res.json({ success: true, candidates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/admin/candidates
router.post('/candidates', async (req, res) => {
  try {
    const { name, party, symbol, description, color } = req.body;
    if (!name || !party) {
      return res.status(400).json({ success: false, message: 'Naam aur party zaroori hai' });
    }

    const candidate = await Candidate.create({ name, party, symbol, description, color });
    res.status(201).json({ success: true, message: 'Candidate add ho gaya', candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/admin/candidates/:id
router.put('/candidates/:id', async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate nahi mila' });
    res.json({ success: true, message: 'Candidate update ho gaya', candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @DELETE /api/admin/candidates/:id
router.delete('/candidates/:id', async (req, res) => {
  try {
    await Candidate.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Candidate delete ho gaya' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============ ELECTION MANAGEMENT ============

// @GET /api/admin/election
router.get('/election', async (req, res) => {
  try {
    let election = await Election.findOne();
    if (!election) election = await Election.create({});
    res.json({ success: true, election });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/admin/election/toggle
router.put('/election/toggle', async (req, res) => {
  try {
    let election = await Election.findOne();
    if (!election) election = await Election.create({});

    election.isActive = !election.isActive;
    if (election.isActive) {
      election.startedAt = new Date();
      election.endedAt = undefined;
    } else {
      election.endedAt = new Date();
    }

    await election.save();
    res.json({
      success: true,
      message: election.isActive ? '🗳️ Election shuru ho gaya!' : '🔒 Election band ho gaya!',
      election
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/admin/election/update
router.put('/election/update', async (req, res) => {
  try {
    let election = await Election.findOne();
    if (!election) election = await Election.create({});
    Object.assign(election, req.body);
    await election.save();
    res.json({ success: true, election });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/admin/election/reset
router.put('/election/reset', async (req, res) => {
  try {
    // Reset all votes
    await User.updateMany({ role: 'user' }, { hasVoted: false, votedFor: null });
    await Candidate.updateMany({}, { voteCount: 0 });
    let election = await Election.findOne();
    if (election) {
      election.isActive = false;
      election.startedAt = undefined;
      election.endedAt = undefined;
      await election.save();
    }
    res.json({ success: true, message: 'Election reset ho gaya! Sabhi votes saaf ho gaye.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const approvedUsers = await User.countDocuments({ role: 'user', verificationStatus: 'approved' });
    const pendingUsers = await User.countDocuments({ role: 'user', verificationStatus: 'pending' });
    const rejectedUsers = await User.countDocuments({ role: 'user', verificationStatus: 'rejected' });
    const votedUsers = await User.countDocuments({ role: 'user', hasVoted: true });
    const candidates = await Candidate.find();
    const totalVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0);
    const election = await Election.findOne();

    res.json({
      success: true,
      stats: {
        totalUsers,
        approvedUsers,
        pendingUsers,
        rejectedUsers,
        votedUsers,
        totalVotes,
        turnout: approvedUsers > 0 ? ((votedUsers / approvedUsers) * 100).toFixed(1) : 0,
        electionActive: election?.isActive || false
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
