bashcat > README.md << 'EOF'
# ViralLens - Chat with Documents

Upload a PDF / document and chat with it. Ask questions, get answers grounded in your document.

## How To Run It

### Step 1 - Clone / Download
```bash
git clone https://github.com/bittu20548/virallens-chat-docs.git
cd virallens-chat-docsStep 2 - Start Backend (Terminal 1)bashcd server
npm install
cat > .env << 'ENVEOF'
PORT=4000
JWT_SECRET=dev-secret-change-me
CLIENT_URL=http://localhost:3000
ENVEOF
npm run devBackend runs on http://localhost:4000
Step 3 - Start Frontend (Terminal 2)bashcd client
npm install
cat > .env.local << 'ENVEOF'
NEXT_PUBLIC_API_URL=http://localhost:4000
ENVEOF
npm run devFrontend runs on http://localhost:3000
Step 4 - Use It
Open http://localhost:3000Signup with any email + password (8+ chars)Upload a PDFAsk a question about itHow It Works
Auth: User signs up / logs in. Password is hashed with bcrypt. Server returns a JWT token. Frontend stores token in localStorage and sends it as Authorization: Bearer <token> on every request.Upload: User uploads a PDF. Backend receives it via multipart upload, saves file info in DB, extracts text from PDF.Chunking: Extracted text is split into small chunks so it can fit into LLM context and be searched quickly.Chat: User asks a question. Backend finds the most relevant chunks (keyword / similarity match), sends only those chunks + question to the LLM, gets answer.Answer: Frontend shows answer. If document has no answer, model says it doesn't know / not found in document, instead of hallucinating.Flow: Frontend (Next.js) -> REST API (Express) -> SQLite DB + PDF Parser -> LLM -> Answer
Tech Stack
Frontend: Next.js 14, React, Tailwind CSSBackend: Node.js, Express, TypeScriptDB: SQLiteAuth: JWT + bcryptjsPDF: pdf-parse / text extractionDecisions And Trade-offs
1. SQLite instead of Postgres / MongoDB
Chose: SQLite because zero setup, single file, perfect for demo / local evaluation, no DB server needed.Trade-off: Not good for many concurrent users, no horizontal scaling. For production I would move to Postgres.2. REST API instead of GraphQL / tRPC
Chose: REST because simple, easy to test with curl, easy for evaluators to understand.Trade-off: More endpoints, over-fetching sometimes. GraphQL would be more flexible but adds complexity.3. JWT in localStorage instead of httpOnly Cookies
Chose: localStorage because simple to implement in Next.js, easy to debug.Trade-off: Less secure against XSS than httpOnly cookies. For production I would use httpOnly cookies + CSRF protection.4. Chunk + Keyword Retrieval instead of Vector DB / Embeddings
Chose: Simple chunking + keyword matching because no paid embedding API needed, works offline, fast to build.Trade-off: Less accurate than vector embeddings for semantic questions. Embeddings + Pinecone / pgvector would be better for large docs.5. Monorepo (client + server in one repo)
Chose: One repo so evaluator can clone once and run both.Trade-off: Harder to deploy separately. Separate repos would be cleaner for large teams.6. Next.js App Router instead of plain React + Vite
Chose: Next.js because built-in routing, fast, industry standard.Trade-off: Heavier build, more config than Vite.What I Chose NOT To Build And Why
1. No Vector Database / Embeddings
Why: Needs paid API key, adds cost and complexity. Keyword retrieval is enough for small docs and demo.2. No Real-time Collaboration / Sharing Docs
Why: Scope creep. Core value is single user chatting with own doc. Collaboration needs websockets, permissions, conflict handling.3. No Payment / Subscription / Premium Plan
Why: Not needed for MVP. Auth + upload + chat proves product. Billing would distract from core.4. No Mobile App
Why: Web app works on mobile browser. Native app doubles work for same feature.5. No Admin Dashboard / Analytics
Why: No users to manage yet. Focused on core user flow first.6. No Multi-language / OCR for Scanned PDFs
Why: Scanned PDFs need OCR (Tesseract) which is slow and heavy. Text-based PDFs cover 90% use case.Biggest Risks I See In This Product
1. Hallucination / Wrong Answers
Risk: LLM can make up answers not in document, user trusts wrong info.Mitigation: Only send relevant chunks, prompt to say "not in document" if unsure, show source chunk.2. Privacy / Data Leak
Risk: Users upload private PDFs (resumes, contracts, company docs). If server is hacked or LLM provider logs data, private data leaks.Mitigation: Need encryption at rest, delete after session, no training on user data, self-hosted LLM option.3. Cost / Scaling
Risk: Every question calls LLM API. If many users ask long questions, cost explodes.Mitigation: Cache answers, limit tokens, chunk size limit, rate limiting.4. Copyright / Legal
Risk: Users upload copyrighted books / PDFs and ask for full summaries.Mitigation: Limit output length, add disclaimer, respect DMCA.5. Security - Auth & File Upload
Risk: JWT theft, malicious file upload (malware, huge files).Mitigation: File type + size validation, bcrypt hashing, token expiry (7 days), input validation.6. Dependence on One LLM Provider
Risk: If OpenAI / provider goes down or changes price, product stops.Mitigation: Make LLM layer swappable, support local / open models.Project Structurejavascriptvirallens-chat-docs/
  client/  - Next.js frontend
  server/  - Express backend
    src/routes/auth.ts
    src/routes/documents.ts
    src/routes/chat.ts
    src/db.tsEOF
git add README.md && git commit -m "docs: full README - run, how it works, decisions, risks" && git pushjavascript
Paste it → README updated on GitHub ✅

This README is exactly what evaluators want — it shows you **thought** about product, not just coded it.