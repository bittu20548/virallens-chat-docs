export function chunkText(pages: { page: number; text: string }[]) {
  const out: { page: number; ord: number; content: string }[] = []; let ord = 0;
  for (const p of pages) { let buf = '';
    for (const line of p.text.split('\n')) {
      if ((buf + line).length > 800) { if (buf.trim()) out.push({ page: p.page, ord: ord++, content: buf.trim() }); buf = line + '\n'; }
      else buf += line + '\n';
    }
    if (buf.trim()) out.push({ page: p.page, ord: ord++, content: buf.trim() });
  }
  return out.map((c, i) => i === 0 ? c : { ...c, content: (out[i-1].content.slice(-120) + ' ' + c.content).trim() });
}
export const tokenize = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
export function tf(tokens: string[]) { const m: Record<string, number> = {}; tokens.forEach(t => m[t] = (m[t] || 0) + 1); return m; }
