import express from 'express'; import cors from 'cors'; import dotenv from 'dotenv';
import { initDb } from './db.js'; import authRouter from './routes/auth.js'; import docsRouter from './routes/documents.js'; import chatRouter from './routes/chat.js';
dotenv.config(); const app = express();
const allowedOrigins = ['http://localhost:3000', 'https://gentle-gingersnap-830227.netlify.app', 'https://majestic-hummingbird-408566.netlify.app'];
app.use(cors({ origin: (origin, cb) => { if (!origin || allowedOrigins.includes(origin)) cb(null, true); else cb(null, true); }, credentials: true })); app.use(express.json());
initDb();
app.get('/health', (_, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter); app.use('/api/documents', docsRouter); app.use('/api/chat', chatRouter);
app.listen(process.env.PORT || 4000, () => console.log(`API on :${process.env.PORT || 4000}`));
