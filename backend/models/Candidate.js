const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Candidate naam zaroori hai'],
    trim: true
  },
  party: {
    type: String,
    required: [true, 'Party naam zaroori hai'],
    trim: true
  },
  symbol: {
    type: String,
    default: '🏵️'
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  voteCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  color: {
    type: String,
    default: '#f59e0b'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Candidate', candidateSchema);
