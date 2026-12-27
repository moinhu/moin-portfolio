const express = require('express');
const cors = require('cors');
const path = require('node:path');
const fs = require('node:fs/promises');
const { randomUUID } = require('node:crypto');

function validateContact(body) {
  const fields = { name: 100, email: 254, subject: 150, message: 3000 };
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const result = {};
  for (const [key, limit] of Object.entries(fields)) {
    if (typeof body[key] !== 'string') return null;
    const value = body[key].trim();
    if (!value || value.length > limit || (key !== 'message' && /[\r\n]/.test(value))) return null;
    result[key] = value;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email)) return null;
  return result;
}

async function createStore(env = process.env) {
  if (env.MONGO_URI) {
    const mongoose = require('mongoose');
    const connection = await mongoose.createConnection(env.MONGO_URI, { serverSelectionTimeoutMS: 8000 }).asPromise();
    const Contact = connection.model('PortfolioMessage', new mongoose.Schema({
      id: { type: String, required: true, unique: true },
      name: String, email: String, subject: String, message: String, createdAt: Date
    }, { versionKey: false, bufferCommands: false }));
    return {
      name: 'mongodb',
      save: entry => Contact.create(entry),
      ready: () => connection.readyState === 1,
      close: () => connection.close()
    };
  }
  if (env.NODE_ENV === 'production' && !env.DATA_DIR) {
    throw new Error('Set MONGO_URI or DATA_DIR pointing to a persistent disk in production.');
  }
  const dir = path.resolve(env.DATA_DIR || path.join(__dirname, 'data'));
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  const file = path.join(dir, 'messages.jsonl');
  await fs.appendFile(file, '', { mode: 0o600 });
  return {
    name: 'file',
    save: entry => fs.appendFile(file, JSON.stringify(entry) + '\n', { mode: 0o600 }),
    ready: () => true,
    close: async () => {}
  };
}

function createNotifier(env = process.env) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO } = env;
  if (![SMTP_HOST, SMTP_USER, SMTP_PASS, CONTACT_TO].some(Boolean)) return null;
  if (![SMTP_HOST, SMTP_USER, SMTP_PASS, CONTACT_TO].every(Boolean)) {
    throw new Error('Set all SMTP_HOST, SMTP_USER, SMTP_PASS and CONTACT_TO values, or omit email configuration.');
  }
  const port = Number(SMTP_PORT || 587);
  const transporter = require('nodemailer').createTransport({
    host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 7000, greetingTimeout: 7000, socketTimeout: 10000
  });
  return entry => transporter.sendMail({
    from: SMTP_USER, to: CONTACT_TO, replyTo: entry.email,
    subject: 'Portfolio inquiry: ' + entry.subject,
    text: 'From: ' + entry.name + ' (' + entry.email + ')\n\n' + entry.message
  });
}

function createApp({ store, notify = null, env = process.env, now = Date.now }) {
  const app = express();
  app.disable('x-powered-by');
  if (env.TRUST_PROXY === '1') app.set('trust proxy', 1);
  const allowed = new Set((env.FRONTEND_URL || 'http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173').split(',').map(s => s.trim()).filter(Boolean));
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    if (req.headers.origin && !allowed.has(req.headers.origin)) return res.status(403).json({ error: 'Origin not allowed.' });
    next();
  });
  app.use('/api', cors({ origin: (origin, cb) => cb(null, !origin || allowed.has(origin)), methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type'] }));
  app.use('/api', express.json({ limit: '16kb' }));
  app.get('/api/health', (req, res) => {
    const ready = store.ready();
    res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'unavailable' });
  });

  const attempts = new Map();
  const interval = 15 * 60 * 1000;
  async function contact(req, res) {
    const time = now();
    for (const [key, value] of attempts) if (value.until <= time) attempts.delete(key);
    const ip = req.ip;
    const attempt = attempts.get(ip) || { count: 0, until: time + interval };
    if (attempt.count >= 5 || (attempts.size >= 10000 && !attempts.has(ip))) {
      res.set('Retry-After', String(Math.max(1, Math.ceil((attempt.until - time) / 1000))));
      return res.status(429).json({ error: 'Too many messages. Please try again later.' });
    }
    attempt.count++;
    attempts.set(ip, attempt);
    if (!req.is('application/json')) return res.status(415).json({ error: 'Send JSON.' });
    if (req.body?.website) return res.status(400).json({ error: 'Invalid submission.' });
    const data = validateContact(req.body);
    if (!data) return res.status(400).json({ error: 'Enter a valid name, email, subject and message.' });
    if (!store.ready()) return res.status(503).json({ error: 'Contact service unavailable. Try again later.' });
    const entry = { ...data, id: randomUUID(), createdAt: new Date(time).toISOString() };
    try {
      await store.save(entry);
    } catch {
      console.error('Contact persistence failed.');
      return res.status(503).json({ error: 'Message could not be saved. Please try again.' });
    }
    if (notify) Promise.resolve().then(() => notify(entry)).catch(() => console.error('Email notification failed; message is already saved.'));
    return res.status(201).json({ success: true, message: 'Message received. Thank you!' });
  }
  app.post('/api/contact', contact);
  // Compatibility with the previous frontend's endpoint.
  app.post('/api/projects/contact', (req, res) => {
    if (req.body && !req.body.subject) req.body.subject = 'Portfolio inquiry';
    return contact(req, res);
  });
  app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint not found.' }));
  app.get('/', (req, res) => res.json({ service: 'Moin portfolio API', health: '/api/health' }));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Message is too large.' });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
    console.error('Unexpected API error.');
    return res.status(500).json({ error: 'Server error.' });
  });
  return app;
}

module.exports = { createApp, createStore, createNotifier, validateContact };
