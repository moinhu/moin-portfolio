const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createApp, createStore, validateContact } = require('../app');

const good = { name: 'Test Recruiter', email: 'test@example.com', subject: 'Interview', message: 'Hello Moin! This is an automated test.' };
async function fixture(t, options = {}) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-test-'));
  const store = options.store || await createStore({ DATA_DIR: dir });
  const server = createApp({ store, env: { FRONTEND_URL: 'https://example.com' }, ...options }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port;
  t.after(async () => { await new Promise(resolve => server.close(resolve)); await store.close(); await fs.rm(dir, { recursive: true, force: true }); });
  const post = (body, endpoint = '/api/contact', origin = 'https://example.com') => fetch(url + endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body) });
  return { url, post, dir };
}
test('valid contact is written to private storage and acknowledged', async t => {
  const { url, post, dir } = await fixture(t);
  assert.equal((await fetch(url + '/api/health')).status, 200);
  const response = await post(good);
  assert.equal(response.status, 201);
  assert.equal((await response.json()).success, true);
  const saved = JSON.parse(await fs.readFile(path.join(dir, 'messages.jsonl'), 'utf8'));
  assert.equal(saved.email, good.email);
  assert.ok(saved.id && saved.createdAt);
  assert.equal((await fetch(url + '/api/contact')).status, 404);
});
test('rejects malformed, honeypot and unauthorized origins', async t => {
  const { post, url, dir } = await fixture(t);
  assert.equal((await post({ ...good, email: 'bad' })).status, 400);
  assert.equal((await post({ ...good, website: 'spam' })).status, 400);
  assert.equal((await post(good, '/api/contact', 'https://evil.example')).status, 403);
  assert.equal((await fetch(url + '/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' })).status, 400);
  assert.equal(await fs.readFile(path.join(dir, 'messages.jsonl'), 'utf8'), '');
});
test('contact endpoint limits repeated submissions', async t => {
  const { post } = await fixture(t);
  for (let i = 0; i < 5; i++) assert.equal((await post(good)).status, 201);
  assert.equal((await post(good)).status, 429);
});
test('legacy route still accepts older payloads', async t => {
  const { post, dir } = await fixture(t);
  const response = await post({ name: good.name, email: good.email, message: good.message }, '/api/projects/contact');
  assert.equal(response.status, 201);
  assert.equal(JSON.parse(await fs.readFile(path.join(dir, 'messages.jsonl'), 'utf8')).subject, 'Portfolio inquiry');
});
test('persistence failure is not reported as success', async t => {
  const { post } = await fixture(t, { store: { ready: () => true, save: async () => { throw Error('test'); }, close: async () => {} } });
  assert.equal((await post(good)).status, 503);
});
test('notification failure does not discard already saved messages', async t => {
  const { post, dir } = await fixture(t, { notify: async () => { throw Error('test'); } });
  assert.equal((await post(good)).status, 201);
  assert.ok((await fs.readFile(path.join(dir, 'messages.jsonl'), 'utf8')).includes(good.message));
});
test('validation trims input and rejects type confusion or header injection', () => {
  assert.equal(validateContact({ ...good, name: ' Test ' }).name, 'Test');
  assert.equal(validateContact({ ...good, name: ['Test'] }), null);
  assert.equal(validateContact({ ...good, subject: 'bad\nheader' }), null);
  assert.equal(validateContact({ ...good, message: 'a'.repeat(3001) }), null);
});
test('production requires durable storage configuration', async () => {
  await assert.rejects(() => createStore({ NODE_ENV: 'production' }), /persistent disk/);
});
