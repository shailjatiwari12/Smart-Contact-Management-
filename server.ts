import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'scm-data.json');
const SPRING_ROOT = path.resolve(__dirname, 'spring-boot-scm');
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  phoneNumber: string;
  about: string;
  createdAt: string;
}

interface StoredContact {
  id: string;
  userId: string;
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
  description: string;
  favourite: boolean;
  createdAt: string;
  updatedAt: string;
}

interface DataStore {
  users: StoredUser[];
  contacts: StoredContact[];
}

interface SessionEntry {
  userId: string;
  expiresAt: number;
}

interface AuthRequest extends Request {
  user?: StoredUser;
  authToken?: string;
}

const sessions = new Map<string, SessionEntry>();

function ensureStore(): DataStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial: DataStore = { users: [], contacts: [] };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DataStore>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
    };
  } catch {
    const fallback: DataStore = { users: [], contacts: [] };
    fs.writeFileSync(DATA_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function saveStore(store: DataStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DATA_FILE);
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

function sanitizeUser(user: StoredUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phoneNumber: user.phoneNumber,
    about: user.about,
    createdAt: user.createdAt,
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 150;
}

function isValidPhone(phone: string): boolean {
  return /^[+0-9()\-\s]{7,25}$/.test(phone);
}

function createSession(userId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { userId, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const entry = sessions.get(token);
  if (!entry || entry.expiresAt < Date.now()) {
    if (entry) {
      sessions.delete(token);
    }
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  const store = ensureStore();
  const user = store.users.find((u) => u.id === entry.userId);
  if (!user) {
    sessions.delete(token);
    res.status(401).json({ error: 'Account not found. Please sign in again.' });
    return;
  }
  entry.expiresAt = Date.now() + SESSION_TTL_MS;
  req.user = user;
  req.authToken = token;
  next();
}

function collectSpringFiles(dir: string, relativeBase = ''): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const rel = relativeBase ? `${relativeBase}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSpringFiles(full, rel));
    } else if (entry.isFile()) {
      results.push(rel);
    }
  }
  return results.sort((a, b) => a.localeCompare(b));
}

function resolveSafeSpringPath(relPath: string): string | null {
  if (!relPath || typeof relPath !== 'string' || relPath.includes('\0')) {
    return null;
  }
  const normalized = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const resolved = path.resolve(SPRING_ROOT, normalized);
  if (!resolved.startsWith(SPRING_ROOT + path.sep)) {
    return null;
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    return null;
  }
  return resolved;
}

const app = express();
app.use(express.json({ limit: '1mb' }));

// Security headers suitable for iframe preview
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ================= Auth Routes =================

app.post('/api/auth/register', (req: Request, res: Response) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const phoneNumber = typeof req.body?.phoneNumber === 'string' ? req.body.phoneNumber.trim() : '';
  const about = typeof req.body?.about === 'string' ? req.body.about.trim() : '';

  if (name.length < 2 || name.length > 100) {
    res.status(400).json({ error: 'Full name must be between 2 and 100 characters.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (password.length < 8 || password.length > 100) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }
  if (phoneNumber && !isValidPhone(phoneNumber)) {
    res.status(400).json({ error: 'Phone number must be 7 to 25 valid characters.' });
    return;
  }
  if (about.length > 500) {
    res.status(400).json({ error: 'About text cannot exceed 500 characters.' });
    return;
  }

  const store = ensureStore();
  if (store.users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email address already exists.' });
    return;
  }

  const { salt, hash } = hashPassword(password);
  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordSalt: salt,
    passwordHash: hash,
    phoneNumber,
    about,
    createdAt: new Date().toISOString(),
  };

  store.users.push(newUser);
  saveStore(store);

  const token = createSession(newUser.id);
  res.status(201).json({
    token,
    user: sanitizeUser(newUser),
  });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const store = ensureStore();
  const user = store.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email address or password.' });
    return;
  }

  const token = createSession(user.id);
  res.json({
    token,
    user: sanitizeUser(user),
  });
});

app.post('/api/auth/logout', requireAuth, (req: AuthRequest, res: Response) => {
  if (req.authToken) {
    sessions.delete(req.authToken);
  }
  res.json({ message: 'Signed out successfully.' });
});

app.get('/api/auth/me', requireAuth, (req: AuthRequest, res: Response) => {
  res.json({ user: sanitizeUser(req.user!) });
});

app.put('/api/auth/profile', requireAuth, (req: AuthRequest, res: Response) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const phoneNumber = typeof req.body?.phoneNumber === 'string' ? req.body.phoneNumber.trim() : '';
  const about = typeof req.body?.about === 'string' ? req.body.about.trim() : '';

  if (name.length < 2 || name.length > 100) {
    res.status(400).json({ error: 'Full name must be between 2 and 100 characters.' });
    return;
  }
  if (phoneNumber && !isValidPhone(phoneNumber)) {
    res.status(400).json({ error: 'Phone number must be 7 to 25 valid characters.' });
    return;
  }
  if (about.length > 500) {
    res.status(400).json({ error: 'About text cannot exceed 500 characters.' });
    return;
  }

  const store = ensureStore();
  const idx = store.users.findIndex((u) => u.id === req.user!.id);
  if (idx === -1) {
    res.status(404).json({ error: 'User account not found.' });
    return;
  }
  store.users[idx] = {
    ...store.users[idx],
    name,
    phoneNumber,
    about,
  };
  saveStore(store);

  res.json({ user: sanitizeUser(store.users[idx]) });
});

// ================= Contact Routes (Strictly User-Scoped) =================

app.get('/api/contacts/stats', requireAuth, (req: AuthRequest, res: Response) => {
  const store = ensureStore();
  const mine = store.contacts.filter((c) => c.userId === req.user!.id);
  const totalContacts = mine.length;
  const favouriteContacts = mine.filter((c) => c.favourite).length;
  const withAddress = mine.filter((c) => c.address && c.address.trim().length > 0).length;
  const recentContacts = [...mine]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  res.json({
    totalContacts,
    favouriteContacts,
    withAddress,
    recentContacts,
  });
});

app.get('/api/contacts', requireAuth, (req: AuthRequest, res: Response) => {
  const query = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const field = typeof req.query.field === 'string' ? req.query.field.toLowerCase() : 'all';
  const favouriteOnly = req.query.favourite === 'true';
  const sortBy = typeof req.query.sort === 'string' ? req.query.sort : 'name_asc';

  const store = ensureStore();
  let list = store.contacts.filter((c) => c.userId === req.user!.id);

  if (favouriteOnly) {
    list = list.filter((c) => c.favourite);
  }

  if (query) {
    list = list.filter((c) => {
      if (field === 'name') return c.name.toLowerCase().includes(query);
      if (field === 'email') return c.email.toLowerCase().includes(query);
      return c.name.toLowerCase().includes(query) || c.email.toLowerCase().includes(query);
    });
  }

  list.sort((a, b) => {
    switch (sortBy) {
      case 'name_desc':
        return b.name.localeCompare(a.name);
      case 'email_asc':
        return a.email.localeCompare(b.email);
      case 'newest':
        return b.createdAt.localeCompare(a.createdAt);
      case 'updated':
        return b.updatedAt.localeCompare(a.updatedAt);
      default:
        return a.name.localeCompare(b.name);
    }
  });

  res.json({ contacts: list, total: list.length });
});

app.get('/api/contacts/:id', requireAuth, (req: AuthRequest, res: Response) => {
  const store = ensureStore();
  const contact = store.contacts.find((c) => c.id === req.params.id && c.userId === req.user!.id);
  if (!contact) {
    res.status(404).json({ error: 'Contact not found.' });
    return;
  }
  res.json({ contact });
});

app.post('/api/contacts', requireAuth, (req: AuthRequest, res: Response) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phoneNumber = typeof req.body?.phoneNumber === 'string' ? req.body.phoneNumber.trim() : '';
  const address = typeof req.body?.address === 'string' ? req.body.address.trim() : '';
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
  const favourite = Boolean(req.body?.favourite);

  if (name.length < 2 || name.length > 120) {
    res.status(400).json({ error: 'Contact name must be between 2 and 120 characters.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (!isValidPhone(phoneNumber)) {
    res.status(400).json({ error: 'Please enter a valid phone number (7–25 characters).' });
    return;
  }
  if (address.length > 255) {
    res.status(400).json({ error: 'Address cannot exceed 255 characters.' });
    return;
  }
  if (description.length > 1000) {
    res.status(400).json({ error: 'Description cannot exceed 1000 characters.' });
    return;
  }

  const now = new Date().toISOString();
  const newContact: StoredContact = {
    id: crypto.randomUUID(),
    userId: req.user!.id,
    name,
    email,
    phoneNumber,
    address,
    description,
    favourite,
    createdAt: now,
    updatedAt: now,
  };

  const store = ensureStore();
  store.contacts.push(newContact);
  saveStore(store);

  res.status(201).json({ contact: newContact });
});

app.put('/api/contacts/:id', requireAuth, (req: AuthRequest, res: Response) => {
  const store = ensureStore();
  const idx = store.contacts.findIndex((c) => c.id === req.params.id && c.userId === req.user!.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Contact not found.' });
    return;
  }

  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phoneNumber = typeof req.body?.phoneNumber === 'string' ? req.body.phoneNumber.trim() : '';
  const address = typeof req.body?.address === 'string' ? req.body.address.trim() : '';
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
  const favourite =
    typeof req.body?.favourite === 'boolean' ? req.body.favourite : store.contacts[idx].favourite;

  if (name.length < 2 || name.length > 120) {
    res.status(400).json({ error: 'Contact name must be between 2 and 120 characters.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (!isValidPhone(phoneNumber)) {
    res.status(400).json({ error: 'Please enter a valid phone number (7–25 characters).' });
    return;
  }
  if (address.length > 255) {
    res.status(400).json({ error: 'Address cannot exceed 255 characters.' });
    return;
  }
  if (description.length > 1000) {
    res.status(400).json({ error: 'Description cannot exceed 1000 characters.' });
    return;
  }

  const updated: StoredContact = {
    ...store.contacts[idx],
    name,
    email,
    phoneNumber,
    address,
    description,
    favourite,
    updatedAt: new Date().toISOString(),
  };

  store.contacts[idx] = updated;
  saveStore(store);

  res.json({ contact: updated });
});

app.patch('/api/contacts/:id/favourite', requireAuth, (req: AuthRequest, res: Response) => {
  const store = ensureStore();
  const idx = store.contacts.findIndex((c) => c.id === req.params.id && c.userId === req.user!.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Contact not found.' });
    return;
  }
  const updated: StoredContact = {
    ...store.contacts[idx],
    favourite: !store.contacts[idx].favourite,
    updatedAt: new Date().toISOString(),
  };
  store.contacts[idx] = updated;
  saveStore(store);
  res.json({ contact: updated });
});

app.delete('/api/contacts/:id', requireAuth, (req: AuthRequest, res: Response) => {
  const store = ensureStore();
  const idx = store.contacts.findIndex((c) => c.id === req.params.id && c.userId === req.user!.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Contact not found.' });
    return;
  }
  store.contacts.splice(idx, 1);
  saveStore(store);
  res.json({ message: 'Contact deleted.' });
});

// ================= Spring Boot Source Explorer Routes =================

app.get('/api/project/files', (_req: Request, res: Response) => {
  const files = collectSpringFiles(SPRING_ROOT);
  res.json({ files });
});

app.get('/api/project/file', (req: Request, res: Response) => {
  const requested = typeof req.query.path === 'string' ? req.query.path : '';
  const safePath = resolveSafeSpringPath(requested);
  if (!safePath) {
    res.status(404).json({ error: 'Project file not found.' });
    return;
  }
  const content = fs.readFileSync(safePath, 'utf-8');
  res.json({ path: requested, content });
});

app.get('/api/project/download', async (_req: Request, res: Response) => {
  try {
    const files = collectSpringFiles(SPRING_ROOT);
    const zip = new JSZip();
    const rootFolder = zip.folder('smart-contact-manager');
    for (const rel of files) {
      const safePath = resolveSafeSpringPath(rel);
      if (safePath && rootFolder) {
        rootFolder.file(rel, fs.readFileSync(safePath));
      }
    }
    const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="smart-contact-manager-spring-boot.zip"');
    res.send(buffer);
  } catch {
    res.status(500).json({ error: 'Could not generate project archive.' });
  }
});

// ================= Vite Dev / Production Static Serving =================

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartContact running on http://localhost:${PORT}`);
  });
}

startServer();
