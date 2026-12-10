import { all } from '../db.js'; import { tokenize } from './chunk.js';
function lev(a:string,b:string){ const m=a.length,n=b.length; const d=Array.from({length:m+1},(_,i)=>[i]); for(let j=1;j<=n;j++) d[0][j]=j; for(let i=1;i<=m;i++) for(let j=1;j<=n;j++) d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return d[m][n]; }
function fuzzyExpand(qt:string[], vocab:Set<string>){ const out=new Set(qt); for(const q of qt) for(const v of vocab){ if(v.startsWith(q.slice(0,4)) && lev(q,v)<=2) out.add(v); } return [...out]; }
export async function retrieve(userId: string, query: string, limit = 8) {
  const rows = await all<any>(`SELECT c.id,c.document_id,c.page,c.content,c.tf_json,d.original_name FROM chunks c JOIN documents d ON d.id=c.document_id WHERE c.user_id=? AND d.status='active'`, [userId]);
  const vocab = new Set<string>(); rows.forEach(r=>Object.keys(JSON.parse(r.tf_json||'{}')).forEach(t=>vocab.add(t)));
  const qTokens = fuzzyExpand(tokenize(query), vocab); const qSet = new Set(qTokens);
  const N = Math.max(1, rows.length); const df: Record<string, number> = {};
  rows.forEach(r => { new Set(Object.keys(JSON.parse(r.tf_json||'{}'))).forEach(t => df[t] = (df[t] || 0) + 1); });
  const scored = rows.map(r => {
    const tf = JSON.parse(r.tf_json||'{}'); let dot = 0, norm = 0;
    qTokens.forEach(t => { const idf = Math.log((N + 1) / ((df[t] || 0) + 1)) + 1; dot += (tf[t] || 0) * idf; });
    Object.values(tf).forEach((v: any) => norm += v * v); norm = Math.sqrt(norm) || 1;
    const overlap = Object.keys(tf).filter(t => qSet.has(t)).length;
    return { chunk_id: r.id, document_id: r.document_id, document_name: r.original_name, page: r.page, content: r.content, score: dot / norm + overlap * 0.15 };
  });
  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
export const isConfident = (c: any[]) => c.length > 0 && c[0].score >= 0.05;
