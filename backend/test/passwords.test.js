const test = require('node:test');
const assert = require('node:assert');
const { isHashed, passwordProblem, hashPassword, verifyPassword } = require('../passwords');

test('a hash does not contain the password and is recognised as a hash', async () => {
  const hash = await hashPassword('cat123');
  assert.ok(!hash.includes('cat123'));
  assert.ok(isHashed(hash));
  assert.ok(!isHashed('cat123'));
});

test('the same password gives a different hash each time', async () => {
  assert.notStrictEqual(await hashPassword('cat123'), await hashPassword('cat123'));
});

test('only the right password matches a hash', async () => {
  const hash = await hashPassword('cat123');
  assert.strictEqual(await verifyPassword('cat123', hash), true);
  assert.strictEqual(await verifyPassword('cat124', hash), false);
  assert.strictEqual(await verifyPassword(undefined, hash), false);
});

test('a stolen hash cannot be used as the password', async () => {
  const hash = await hashPassword('cat123');
  assert.strictEqual(await verifyPassword(hash, hash), false);
});

test('an old plain-text account can still log in', async () => {
  assert.strictEqual(await verifyPassword('cat123', 'cat123'), true);
  assert.strictEqual(await verifyPassword('cat124', 'cat123'), false);
});

test('empty, missing and over-long passwords are rejected at signup', () => {
  assert.strictEqual(passwordProblem('cat123'), null);
  assert.ok(passwordProblem(''));
  assert.ok(passwordProblem(undefined));
  assert.ok(passwordProblem('a'.repeat(73)));
});
