require('dotenv').config();
const mongoose = require('mongoose');
const connectDatabase = require('../src/config/db');
const User = require('../src/models/User');

async function main() {
  const [username, email, password] = process.argv.slice(2);
  if (!username || !email || !password) throw new Error('Usage: npm run create-admin -- <username> <email> <password>');
  if (password.length < 8) throw new Error('Password must be at least 8 characters');
  await connectDatabase();
  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    existing.role = 'admin';
    await existing.save();
    console.log(`Promoted ${existing.email} to administrator`);
  } else {
    await User.create({ username, email, password, role: 'admin' });
    console.log(`Created administrator ${email.toLowerCase().trim()}`);
  }
}

main()
  .catch((error) => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
