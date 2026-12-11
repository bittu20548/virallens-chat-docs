# Decisions
1. Refuse > hallucinate. Retrieval threshold + explicit "Not in documents".
2. Per-user isolation at DB layer, not just UI.
3. Versioning: superseded excluded at query time, not just hidden in UI.
4. TF-IDF + FTS5 instead of embeddings API: private, no cost, no data leaves machine, deterministic. Trade-off: weaker paraphrase match.
5. Extractive fallback when no LLM key: product works offline.
6. Tables: preserve line breaks, chunk boundaries avoid splitting a table row.
# Not built & why
Sharing (privacy risk), OCR (cost/scope), streaming (citations need complete answer).
# Biggest risks
Hallucination, PDF layout, prompt injection in docs, deletion not propagating to backups.
