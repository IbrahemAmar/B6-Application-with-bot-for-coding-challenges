const jwt = require('jsonwebtoken');
const User = require('./models/User');

const SECRET = process.env.JWT_SECRET;
if (!SECRET || SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to a random string of at least 32 characters');
}

const TOKEN_LIFETIME = '7d';

// The token says which user it belongs to, and is signed so it can't be changed or made up.
const createToken = (user) =>
  jwt.sign({}, SECRET, { algorithm: 'HS256', subject: String(user._id), expiresIn: TOKEN_LIFETIME });

// Returns the user's id, or null if the token is missing, expired, or not signed by us.
const readToken = (token) => {
  try {
    return jwt.verify(token, SECRET, { algorithms: ['HS256'] }).sub;
  } catch {
    return null;
  }
};

// Runs before a route. Routes use req.user from here, never an email sent in the request.
const requireLogin = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  const userId = scheme === 'Bearer' ? readToken(token) : null;
  const user = userId && await User.findById(userId);
  if (!user) return res.status(401).json({ message: 'Please sign in again', error: 'Please sign in again' });

  req.user = user;
  next();
};

module.exports = { createToken, readToken, requireLogin };
