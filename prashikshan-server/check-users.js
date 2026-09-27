require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const User = require('./src/models/User');
  const users = await User.find({ role: { $in: ['company_hr', 'recruiter'] } }).select('email role company');
  console.log(JSON.stringify(users, null, 2));
  process.exit(0);
});