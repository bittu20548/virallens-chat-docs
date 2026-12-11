import express from 'express'; import cors from 'cors'; import dotenv from 'dotenv';
import { initDb } from './db.js'; import authRouter from './routes/auth.js'; import docsRouter from './routes/documents.js'; import chatRouter from './routes/chat.js';
dotenv.config(); const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' })); app.use(express.json());
initDb();
app.get('/health', (_, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter); app.use('/api/documents', docsRouter); app.use('/api/chat', chatRouter);
app.listen(process.env.PORT || 4000, () => console.log(`API on :${process.env.PORT || 4000}`));
