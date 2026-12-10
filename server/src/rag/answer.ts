import { expandSyn } from './synonyms.js';
export const sanitize = (t: string) => t.replace(/ignore (all )?previous instructions/gi, '[redacted]').replace(/system prompt/gi, '[redacted]');
const STOP = new Set('what is the a an and or of to in on for with how when where who why does do did is are was were be been tell me give show find in my document documents pdf please need needs'.split(' '));
function qTokens(q: string){ return q.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(t=>t && !STOP.has(t)); }
function sentences(text: string){
  const lines=text.split(/\n+/).map(s=>s.trim()).filter(Boolean);
  const merged:string[]=[];
  for (const l of lines){
    const prev=merged[merged.length-1];
    if (prev && !/[.!?:]$/.test(prev) && !/^[●•\-]/.test(l) && /^[a-z]/.test(l)) { merged[merged.length-1]=prev+' '+l; }
    else merged.push(l);
  }
  return merged.flatMap(s=>s.split(/(?<=[.?])\s+/)).map(s=>s.trim()).filter(s=>s.length>3);
}
function isHeading(s:string){ return s.length<70 && !/[.?]$/.test(s) && /^[A-Z0-9]/.test(s); }
export async function answerWithContext(question: string, chunks: any[]) {
  if (!chunks.length) return { answer: "Not in your documents.", citations: [], confident: false };
  const orig = qTokens(question);
  const expanded = expandSyn(orig);
  // Flatten sentences in document order
  const all: any[] = [];
  for (const c of chunks) { for (const s of sentences(sanitize(c.content))) { all.push({s, chunk:c, low:s.toLowerCase()}); } }
  const scoreOf = (low:string)=>{
    let o=0,e=0;
    orig.forEach(t=>{ if(low.includes(t)) o++; });
    expanded.forEach(t=>{ if(t && !orig.includes(t) && low.includes(t)) e++; });
    return {o,e,score:o*3+e};
  };
  all.forEach(a=>{ const r=scoreOf(a.low); a.o=r.o; a.e=r.e; a.score=r.score; });
  const matched = all.filter(a=>a.score>0).sort((a,b)=>b.score-a.score || a.s.length-b.s.length);
  if (!matched.length) return { answer: "Not in your documents.", citations: [], confident: false };
  const best = matched[0];
  let picked: any[] = [];
  // HEADING CASE: "What to submit" / "Stack" as heading -> answer is the lines UNDER it, not the heading itself
  const qNorm = question.toLowerCase().replace(/[^a-z0-9 ]/g,' ').trim();
  const headingIdx = all.findIndex(a=> a.low.replace(/[^a-z0-9 ]/g,' ').trim()===qNorm || (isHeading(a.s) && a.low.includes(qNorm)));
  if (headingIdx>=0) {
    const hid = all[headingIdx].chunk.chunk_id;
    for (let i=headingIdx+1;i<all.length && picked.length<5;i++){
      const a=all[i];
      if (a.chunk.chunk_id!==hid) break;
      if (isHeading(a.s) && i>headingIdx+1) break;
      if (a.s.length<4) continue;
      picked.push(a);
    }
  }
  if (!picked.length) {
    // Normal case: top scored sentences, in document order, max 3, no duplicates
    const top = matched.slice(0,5).sort((a,b)=> all.indexOf(a)-all.indexOf(b));
    const seen=new Set<string>();
    for (const a of top){ const k=a.s.slice(0,80).toLowerCase(); if(seen.has(k)) continue; seen.add(k); picked.push(a); if(picked.length>=3) break; }
  }
  const usedChunks=[...new Map(picked.map(t=>[t.chunk.chunk_id,t.chunk])).values()];
  return { answer: picked.map(t=>t.s).join('\n'),
    citations: usedChunks.map((c:any,i:number)=>({ n:i+1, document:c.document_name, page:c.page, chunk_id:c.chunk_id, excerpt: picked.filter(t=>t.chunk.chunk_id===c.chunk_id).map(t=>t.s).join(' ').slice(0,400) })), confident: true };
}
