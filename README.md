Copy-paste this one command:bashcat > README.md << 'EOF'
# ViralLens - Chat with Documents

Upload a PDF / document and chat with it. Ask questions, get answers from your document.

## Live Demo (No Install Needed)
- **App:** https://gentle-gingersnap-830227.netlify.app/
- **Backend:** https://virallens-chat-docs-1.onrender.com/health
- **Demo Login:** `ray123@gmail.com` / `Demo1234!`

## Features
- Signup / Login (JWT Auth)
- Upload PDF / Documents
- Chat with your document (AI Q&A)
- Secure backend with JWT + bcrypt

## Tech Stack
- Frontend: Next.js 14, React, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- DB: SQLite
- Auth: JWT + bcrypt
- Deploy: Netlify (frontend) + Render (backend)

## How To Start Locally

### Step 1 - Clone
```bash
git clone https://github.com/bittu20548/virallens-chat-docs.git
cd virallens-chat-docsStep 2 - Start Backend (Terminal 1)backend server
npm install
cat > .env << 'ENVEOF'
PORT=4000
JWT_SECRET=dev-secret-change-me
CLIENT_URL=http://localhost:3000
ENVEOF
npm run devBackend will start on http://localhost:4000
Step 3 - Start Frontend (Terminal 2)bashcd client
npm install
cat > .env.local << 'ENVEOF'
NEXT_PUBLIC_API_URL=http://localhost:4000
ENVEOF
npm run devFrontend will start on http://localhost:3000
Step 4 - Use App
Open http://localhost:3000Signup with any email + password (8+ chars)Upload a PDFAsk a question about itHow To Start Live (Without Installing)
Open https://gentle-gingersnap-830227.netlify.app/Login with ray123@gmail.com / Demo1234!Upload PDF and chat
EOF
git add README.md && git commit -m "docs: update README how to start" && git pushjavascript
Done — now README clearly says **How To Start** ✅