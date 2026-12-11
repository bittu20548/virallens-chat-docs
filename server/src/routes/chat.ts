import { Router } from 'express'; import { randomUUID } from 'crypto'; import { requireAuth, AuthedReq } from '../auth.js'; import { run, all } from '../db.js'; import { retrieve } from '../rag/retrieve.js'; import { answerWithContext } from '../rag/answer.js';
const r = Router(); r.use(requireAuth);
r.post('/', async (req: AuthedReq, res) => { const { question, conversation_id } = req.body || {}; if (!question?.trim()) return res.status(400).json({ error: 'Question required' });
  let convId = conversation_id; if (!convId) { convId = randomUUID(); await run(`INSERT INTO conversations(id,user_id,title,created_at) VALUES(?,?,?,?)`, [convId, req.userId, question.slice(0, 60), new Date().toISOString()]); }
  const chunks = await retrieve(req.userId!, question, 8); const a = await answerWithContext(question, chunks);
  await run(`INSERT INTO messages(id,conversation_id,user_id,role,content,citations_json,created_at) VALUES(?,?,?,?,?,?,?)`, [randomUUID(), convId, req.userId, 'user', question, '[]', new Date().toISOString()]);
  await run(`INSERT INTO messages(id,conversation_id,user_id,role,content,citations_json,created_at) VALUES(?,?,?,?,?,?,?)`, [randomUUID(), convId, req.userId, 'assistant', a.answer, JSON.stringify(a.citations), new Date().toISOString()]);
  res.json({ conversation_id: convId, answer: a.answer, citations: a.citations, confident: a.confident });
});
r.get('/:convId', async (req: AuthedReq, res) => { res.json({ messages: await all(`SELECT * FROM messages WHERE conversation_id=? AND user_id=? ORDER BY created_at`, [req.params.convId, req.userId]) }); });
export default r;
