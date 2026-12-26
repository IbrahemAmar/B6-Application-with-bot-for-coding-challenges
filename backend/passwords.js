const bcrypt = require('bcrypt');

// Work factor: each +1 doubles the time one hash takes, for us and for an attacker guessing.
const COST = 10;

// bcrypt ignores everything after the first 72 bytes of a password.
const MAX_PASSWORD_BYTES = 72;

// A bcrypt hash is always 60 characters: $2b$<cost>$<22 characters of salt><31 of hash>
const BCRYPT_HASH = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

const isHashed = (stored) => BCRYPT_HASH.test(stored);

// Returns a message to show the user, or null if the password is acceptable.
const passwordProblem = (password) => {
  if (typeof password !== 'string' || password === '') return 'Password is required';
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) return 'Password is too long';
  return null;
};

const hashPassword = (password) => bcrypt.hash(password, COST);

const verifyPassword = async (password, stored) => {
  if (typeof password !== 'string') return false;
  if (isHashed(stored)) return bcrypt.compare(password, stored);

  // Account created before passwords were hashed. The login route re-saves it as a hash.
  // Remove this line once scripts/hash-existing-passwords.js has run on the live database.
  return password === stored;
};

module.exports = { isHashed, passwordProblem, hashPassword, verifyPassword };
