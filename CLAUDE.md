# AI setup
- Never invent a citation. Every factual claim must map to a retrieved chunk id.
- Every DB query MUST filter by user_id. If it lacks it, stop and fix.
- Deletion must be a transaction: document + chunks + file + FTS, or nothing.
- Main prompts: TF-IDF retrieval, strict grounded answering, delete-path review.
- One place AI was wrong: AI suggested a global vector index keyed only by chunk_id.
  Caught by: test where user B queried user A's text — it leaked.
  Fix: composite key (user_id, document_id, chunk_id) everywhere + isolation test.
