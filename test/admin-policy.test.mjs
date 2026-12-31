import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isAllowedAdmin, isRecentSignIn, matchesOrigin } from '../app/lib/adminPolicy.mjs';

const user = { uid: 'approved', email_verified: true, firebase: { sign_in_provider: 'google.com' } };

test('access requires an approved UID, verified email and Google sign-in', () => {
  assert.equal(isAllowedAdmin(user, 'other, approved '), true);
  for (const list of [undefined, '', 'other', 'approved-extra']) assert.equal(isAllowedAdmin(user, list), false);
  assert.equal(isAllowedAdmin({ ...user, email_verified: false }, 'approved'), false);
  assert.equal(isAllowedAdmin({ ...user, firebase: { sign_in_provider: 'password' } }, 'approved'), false);
  assert.equal(isAllowedAdmin(null, 'approved'), false);
});

test('recent sign-in rejects stale, missing and future auth times', () => {
  assert.equal(isRecentSignIn(700, 1000), true);
  for (const time of [699, 1001, undefined, '999']) assert.equal(isRecentSignIn(time, 1000), false);
});

test('state-changing requests require the exact configured origin', () => {
  const origin = 'https://winleap.example';
  const request = (value) => new Request(origin, value ? { headers: { Origin: value } } : undefined);
  assert.equal(matchesOrigin(request(origin), origin), true);
  for (const value of [undefined, 'http://winleap.example', 'https://winleap.example:3000', 'https://preview.winleap.example']) {
    assert.equal(matchesOrigin(request(value), origin), false);
  }
});
