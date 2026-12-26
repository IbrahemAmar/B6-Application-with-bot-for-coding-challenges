// One-time conversion of accounts whose password is still stored as plain text.
//   npm run hash-passwords -- --dry-run   only counts them
//   npm run hash-passwords                converts them
// Safe to run again: accounts that are already hashed are skipped.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const { isHashed, hashPassword } = require('../passwords');

const dryRun = process.argv.includes('--dry-run');

const run = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set');
  await mongoose.connect(process.env.MONGO_URI);

  const users = await User.find({}, 'password').lean();
  const plainText = users.filter(user => !isHashed(user.password));
  console.log(`${users.length} accounts, ${plainText.length} with a plain-text password`);
  if (dryRun) return;

  let converted = 0;
  for (const user of plainText) {
    const password = await hashPassword(user.password);
    // Matching on the old value too means a change made since we read it is never overwritten.
    const result = await User.updateOne({ _id: user._id, password: user.password }, { password });
    converted += result.modifiedCount;
  }
  console.log(`${converted} converted`);
};

run()
  .catch(error => {
    console.error('Failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
