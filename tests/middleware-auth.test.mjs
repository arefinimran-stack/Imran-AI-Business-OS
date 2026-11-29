import test from 'node:test';
import assert from 'node:assert/strict';
import { hasValidSession } from '../lib/auth/session.mjs';

test('signed-out response is rejected', async () => {
  assert.equal(await hasValidSession(async () => ({ data: { claims: null }, error: null })), false);
});

test('valid session with a subject is accepted', async () => {
  assert.equal(await hasValidSession(async () => ({ data: { claims: { sub: 'user-123' } }, error: null })), true);
});

test('expired-session auth error is rejected', async () => {
  assert.equal(await hasValidSession(async () => ({ data: { claims: { sub: 'user-123' } }, error: { name: 'AuthSessionMissingError' } })), false);
});

test('null getClaims data is rejected without throwing', async () => {
  assert.equal(await hasValidSession(async () => ({ data: null, error: null })), false);
});

test('thrown getClaims exception is rejected without escaping', async () => {
  assert.equal(await hasValidSession(async () => { throw new Error('temporary auth failure'); }), false);
});
