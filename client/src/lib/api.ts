const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
export const token = () => localStorage.getItem('token') || '';
export async function api(path: string, opts: any = {}) { const r = await fetch(API + path, { ...opts, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}`, ...(opts.headers || {}) } }); if (!r.ok) throw new Error((await r.json()).error || 'Request failed'); return r.json(); }
export async function uploadFile(f: File) { const fd = new FormData(); fd.append('file', f); const r = await fetch(API + '/api/documents/upload', { method: 'POST', headers: { Authorization: `Bearer ${token()}` }, body: fd }); if (!r.ok) throw new Error((await r.json()).error || 'Upload failed'); return r.json(); }
