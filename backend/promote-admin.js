const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const User = require('./models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = 'admin@example.com';
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`User not found: ${email}`);
      process.exit(1);
    }
    user.role = 'admin';
    await user.save();
    console.log(`Promoted ${email} to admin.`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
