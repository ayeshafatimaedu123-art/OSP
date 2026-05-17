const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const User = require('./models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const admins = await User.find({ role: 'admin' }).select('name email role').lean();
    const users = await User.find({ role: 'user' }).select('name email role').limit(20).lean();
    console.log('admins:', admins);
    console.log('users sample:', users);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
