import { Router } from 'express'; import multer from 'multer'; import fs from 'fs'; import path from 'path'; import { randomUUID } from 'crypto';
import { requireAuth, AuthedReq } from '../auth.js'; import { run, all, get } from '../db.js'; import { chunkText, tf, tokenize } from '../rag/chunk.js';
const uploadDir = process.env.UPLOAD_DIR || './data/uploads'; fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir, limits: { fileSize: 25 * 1024 * 1024 } });
const r = Router(); r.use(requireAuth);
r.get('/', async (req: AuthedReq, res) => { res.json({ documents: await all(`SELECT id,original_name,version,status,page_count,created_at FROM documents WHERE user_id=? AND status!='deleted' ORDER BY created_at DESC`, [req.userId]) }); });
r.post('/upload', upload.single('file'), async (req: AuthedReq, res) => {
  const f = (req as any).file; if (!f) return res.status(400).json({ error: 'No file' });
  try {
    const buf = fs.readFileSync(f.path); let pages = [{ page: 1, text: '' }]; const name = f.originalname.toLowerCase();
    if (name.endsWith('.pdf')) { const pdf: any = await import('pdf-parse'); pages = [{ page: 1, text: (await (pdf as any).default(buf)).text }]; }
    else if (name.endsWith('.docx')) { const m = await import('mammoth'); pages = [{ page: 1, text: (await m.extractRawText({ buffer: buf })).value }]; }
    else pages = [{ page: 1, text: buf.toString('utf-8') }];
    if (!pages.map(p => p.text).join('').trim()) { fs.unlinkSync(f.path); return res.status(400).json({ error: 'No extractable text — scanned PDF? Upload a text PDF or .txt/.md/.docx' }); }
    const id = randomUUID(); const existing = await get<any>(`SELECT version FROM documents WHERE user_id=? AND original_name=? AND status='active' ORDER BY version DESC LIMIT 1`, [req.userId, f.originalname]);
    const version = (existing?.version || 0) + 1;
    await run(`UPDATE documents SET status='superseded' WHERE user_id=? AND original_name=? AND status='active'`, [req.userId, f.originalname]);
    await run(`INSERT INTO documents(id,user_id,filename,original_name,version,status,page_count,created_at) VALUES(?,?,?,?,?,'active',?,?)`, [id, req.userId, f.filename, f.originalname, version, pages.length, new Date().toISOString()]);
    const chunks = chunkText(pages);
    for (const c of chunks) await run(`INSERT INTO chunks(id,document_id,user_id,page,ord,content,tf_json) VALUES(?,?,?,?,?,?,?)`, [randomUUID(), id, req.userId, c.page, c.ord, c.content, JSON.stringify(tf(tokenize(c.content)))]);
    res.json({ document: { id, original_name: f.originalname, version, status: 'active', chunks: chunks.length } });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});
r.delete('/:id', async (req: AuthedReq, res) => { // HARD DELETE
  const doc = await get<any>(`SELECT * FROM documents WHERE id=? AND user_id=?`, [req.params.id, req.userId]); if (!doc) return res.status(404).json({ error: 'Not found' });
  await run('BEGIN'); try { await run(`DELETE FROM chunks WHERE document_id=? AND user_id=?`, [doc.id, req.userId]); await run(`DELETE FROM documents WHERE id=?`, [doc.id]); const fp = path.join(uploadDir, doc.filename); if (fs.existsSync(fp)) fs.unlinkSync(fp); await run('COMMIT'); }
  catch { await run('ROLLBACK'); return res.status(500).json({ error: 'Delete failed' }); }
  res.json({ ok: true, deleted: doc.id });
});
r.get('/:id/chunks', async (req: AuthedReq, res) => { res.json({ chunks: await all(`SELECT id,page,ord,content FROM chunks WHERE document_id=? AND user_id=? ORDER BY ord`, [req.params.id, req.userId]) }); });
export default r;
