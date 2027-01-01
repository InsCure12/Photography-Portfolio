import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession, samePassword, validSession } from './session.mjs';
import { fromPath, photoKey, toPath } from './uploadPath.mjs';

test('photo details survive the storage path', () => {
  const path = toPath('balinese-ceremony', 1600, 2400, 'ADP01234-Edit.JPG');
  assert.equal(path, 'photos/balinese-ceremony/1600x2400/ADP01234-Edit.jpg');
  assert.deepEqual(fromPath(path, 'u'), { src: 'u', slug: 'balinese-ceremony', width: 1600, height: 2400, name: 'ADP01234-Edit' });
});

test('bad upload details are refused or cleaned', () => {
  assert.equal(toPath('../x', 10, 10, 'b.jpg'), null);
  assert.equal(toPath('events', 0, 10, 'b.jpg'), null);
  assert.equal(toPath('events', 10, 5000, 'b.jpg'), null);
  assert.equal(toPath('events', NaN, 10, 'b.jpg'), null);
  assert.equal(toPath('events', 10, 10, '???.jpg'), null);
  assert.equal(toPath('events', 10, 10, '../../b?#.jpg'), 'photos/events/10x10/b.jpg');
  assert.equal(fromPath('other/1x1/b.jpg', 'u'), null);
});

test('the same photo is recognised by its file name', () => {
  assert.equal(photoKey('adp01102.JPG'), photoKey('ADP01102.webp'));
  assert.notEqual(photoKey('wedding-1.jpg'), photoKey('wedding-2.jpg'));
});

test('sessions expire and cannot be forged', () => {
  const session = createSession('correct password', 1000);
  assert.ok(validSession(session, 'correct password', 2000));
  assert.ok(!validSession(session, 'new password', 2000));
  assert.ok(!validSession(session, 'correct password', 1000 + 31 * 24 * 60 * 60 * 1000));
  assert.ok(!validSession(`9999999999999.${session.split('.')[1]}`, 'correct password', 2000));
  assert.ok(!validSession(undefined, 'correct password'));
  assert.ok(samePassword('a', 'a') && !samePassword('a', 'b'));
});
