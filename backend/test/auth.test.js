process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters';

const test = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');
const { createToken, readToken, requireLogin } = require('../auth');

const user = { _id: '507f1f77bcf86cd799439011' };

test('a token gives back the id of the user it was made for', () => {
  assert.strictEqual(readToken(createToken(user)), user._id);
});

test('a token changed to name another user is refused', () => {
  const [header, , signature] = createToken(user).split('.');
  const payload = Buffer.from(JSON.stringify({ sub: '507f1f77bcf86cd799439022' })).toString('base64url');
  assert.strictEqual(readToken(`${header}.${payload}.${signature}`), null);
});

test('missing, expired, unsigned and foreign tokens are refused', () => {
  const { JWT_SECRET } = process.env;
  assert.strictEqual(readToken(undefined), null);
  assert.strictEqual(readToken(jwt.sign({}, JWT_SECRET, { subject: user._id, expiresIn: -1 })), null);
  assert.strictEqual(readToken(jwt.sign({}, '', { subject: user._id, algorithm: 'none' })), null);
  assert.strictEqual(readToken(jwt.sign({}, 'x'.repeat(40), { subject: user._id })), null);
});

test('a request without a token gets 401 and never reaches the route', async () => {
  let status;
  const res = { status(code) { status = code; return this; }, json() {} };
  await requireLogin({ headers: {} }, res, () => assert.fail('route was reached'));
  assert.strictEqual(status, 401);
});
