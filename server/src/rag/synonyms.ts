export const SYN: Record<string,string[]> = {
  tech:['stack','technology','typescript','javascript','next','express','tailwind','framework','language','tool','tools'],
  stack:['tech','technology','typescript','next','express','tailwind'],
  project:['app','build','assignment','take-home','takehome'],
  submission:['submit','repo','readme','video','deliver','deliverable','what to submit'],
  submit:['submission','repo','readme'],
  deadline:['due','48','hours','time'],
  language:['typescript','stack','tech'],
  frontend:['next','tailwind','react'],
  backend:['express','node','server'],
  cost:['price','fee','charge','payment'],
  notice:['notice period','termination'],
  salary:['pay','compensation','wage'],
  leave:['vacation','holiday','pto'],
  work:['job','role','responsibility'],
};
export function expandSyn(tokens:string[]){ const out=new Set(tokens); tokens.forEach(t=>{ (SYN[t]||[]).forEach(s=>s.split(' ').forEach(w=>out.add(w))); }); return [...out]; }
