const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Candidate = require('../models/Candidate');
const Election = require('../models/Election');
const { protect } = require('../middleware/auth');

// @GET /api/vote/candidates (public - results dekh sakta hai koi bhi)
router.get('/candidates', async (req, res) => {
  try {
    const candidates = await Candidate.find({ isActive: true }).sort({ voteCount: -1 });
    const totalVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0);

    const candidatesWithPercent = candidates.map(c => ({
      ...c._doc,
      percentage: totalVotes > 0 ? ((c.voteCount / totalVotes) * 100).toFixed(1) : 0
    }));

    res.json({ success: true, candidates: candidatesWithPercent, totalVotes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/vote/election-status
router.get('/election-status', async (req, res) => {
  try {
    const election = await Election.findOne();
    res.json({ success: true, election: election || { isActive: false } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/vote/cast (protected)
router.post('/cast', protect, async (req, res) => {
  try {
    const { candidateId } = req.body;
    const userId = req.user._id;

    // Check election active hai ya nahi
    const election = await Election.findOne();
    if (!election || !election.isActive) {
      return res.status(400).json({ success: false, message: 'Election abhi active nahi hai' });
    }

    // Check user verified hai
    const user = await User.findById(userId);
    if (!user.isVerified) {
      return res.status(403).json({ success: false, message: 'Aapka account abhi verify nahi hua hai. Admin se sampark karein.' });
    }

    // Check pehle vote kiya ya nahi
    if (user.hasVoted) {
      return res.status(400).json({ success: false, message: 'Aap pehle hi vote de chuke hain!' });
    }

    // Check candidate exists
    const candidate = await Candidate.findById(candidateId);
    if (!candidate || !candidate.isActive) {
      return res.status(404).json({ success: false, message: 'Candidate nahi mila' });
    }

    // Vote cast karo (atomic update)
    await Candidate.findByIdAndUpdate(candidateId, { $inc: { voteCount: 1 } });
    user.hasVoted = true;
    user.votedFor = candidateId;
    await user.save();

    res.json({
      success: true,
      message: `✅ Aapka vote ${candidate.name} ko diya gaya! Dhanyawad 🙏`,
      candidate: { name: candidate.name, party: candidate.party }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
