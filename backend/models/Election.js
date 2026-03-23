const mongoose = require('mongoose');

const electionSchema = new mongoose.Schema({
  title: {
    type: String,
    default: 'Gram Panchayat Election 2025'
  },
  isActive: {
    type: Boolean,
    default: false
  },
  startedAt: Date,
  endedAt: Date,
  village: {
    type: String,
    default: 'Sabhi Gaon'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Election', electionSchema);
