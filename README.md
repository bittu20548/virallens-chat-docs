# ViralLens — Chat With Your Documents
Run: cp .env.example .env && npm install && npm run dev
Frontend http://localhost:3000 Backend http://localhost:4000
Decisions / trade-offs / not built / risks: see docs/DECISIONS.md
Not built: sharing, OCR for scanned PDFs, workspaces, streaming — see DECISIONS.md for why.
Biggest risk: PDF table extraction on unseen layouts + hallucination — mitigated by extractive fallback + confidence threshold + "Not in documents".
