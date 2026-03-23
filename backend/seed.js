require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Candidate = require('./models/Candidate');
const Election = require('./models/Election');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/gaonvote';

const seed = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await Candidate.deleteMany({});
  await Election.deleteMany({});

  // Create Admin
  const admin = await User.create({
    name: 'Admin Sahab',
    mobile: '9999999999',
    village: 'Rampur',
    password: 'admin123',
    role: 'admin',
    isVerified: true,
    verificationStatus: 'approved'
  });
  console.log('✅ Admin created:', admin.mobile);

  // Create Sample Candidates
  const candidates = await Candidate.insertMany([
    {
      name: 'Ramesh Kumar Yadav',
      party: 'Janta Dal',
      symbol: '🌾',
      description: 'Kisan ka beta, kisan ke liye',
      color: '#16a34a',
      voteCount: 0
    },
    {
      name: 'Sunita Devi Singh',
      party: 'Lok Seva Party',
      symbol: '🌺',
      description: 'Mahilaon ki awaaz, gaon ki shaan',
      color: '#dc2626',
      voteCount: 0
    },
    {
      name: 'Mohan Lal Patel',
      party: 'Vikas Morcha',
      symbol: '⚡',
      description: 'Bijli, sadak, paani - hamara wada',
      color: '#2563eb',
      voteCount: 0
    }
  ]);
  console.log(`✅ ${candidates.length} candidates created`);

  // Create Election settings
  await Election.create({
    title: 'Gram Panchayat Pradhan Election 2025',
    village: 'Rampur & Surrounding Villages',
    isActive: false
  });
  console.log('✅ Election settings created');

  console.log('\n🎉 Seed complete!');
  console.log('📱 Admin Login: mobile=9999999999, password=admin123');
  process.exit(0);
};

seed().catch(err => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
