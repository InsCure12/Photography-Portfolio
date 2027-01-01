import assert from 'node:assert/strict';
import test from 'node:test';
import { fromPath, toPath } from './photos.ts';
import { createSession, samePassword, validSession } from './session.ts';

test('photo details survive the storage path', () => {
  const path = toPath('weddings', 1334, 2000, 'Rina & Budi', 'ADP01234.JPG');
  assert.equal(path, 'photos/weddings/1334x2000/Rina & Budi/ADP01234.jpg');
  const photo = fromPath(path, 'https://x/y.jpg');
  assert.deepEqual([photo.title, photo.category, photo.width, photo.height, photo.file], ['Rina & Budi', 'weddings', 1334, 2000, 'ADP01234.jpg']);
});

test('bad upload details are refused or cleaned', () => {
  assert.equal(toPath('other', 10, 10, 'a', 'b.jpg'), null);
  assert.equal(toPath('events', 0, 10, 'a', 'b.jpg'), null);
  assert.equal(toPath('events', 10, 5000, 'a', 'b.jpg'), null);
  assert.equal(toPath('events', 10, 10, '', 'b.jpg'), 'photos/events/10x10/Events/b.jpg');
  assert.equal(toPath('events', 10, 10, '../../x?#%', '../b.jpg'), 'photos/events/10x10/.x/.b.jpg');
  assert.equal(fromPath('photos/other/1x1/a/b.jpg', ''), null);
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
