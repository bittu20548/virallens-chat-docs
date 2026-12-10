import { Router } from 'express'; import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken'; import { randomUUID } from 'crypto'; import { run, get } from '../db.js';
const r = Router();
r.post('/signup', async (req, res) => { const { email, password } = req.body || {}; if (!email || !password || password.length < 8) return res.status(400).json({ error: 'Email + password (8+ chars) required' });
  const hash = await bcrypt.hash(password, 10); const id = randomUUID();
  try { await run(`INSERT INTO users(id,email,password_hash,created_at) VALUES(?,?,?,?)`, [id, email.toLowerCase(), hash, new Date().toISOString()]); }
  catch { return res.status(409).json({ error: 'Email already exists' }); }
  res.json({ token: jwt.sign({ sub: id }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' }), user: { id, email } }); });
r.post('/login', async (req, res) => { const { email, password } = req.body || {}; const u = await get<any>(`SELECT * FROM users WHERE email=?`, [email?.toLowerCase()]); if (!u) return res.status(401).json({ error: 'Invalid credentials' });
  if (!(await bcrypt.compare(password, u.password_hash))) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ token: jwt.sign({ sub: u.id }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' }), user: { id: u.id, email: u.email } }); });
export default r;
