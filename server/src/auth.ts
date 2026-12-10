import jwt from 'jsonwebtoken'; import { Request, Response, NextFunction } from 'express';
export interface AuthedReq extends Request { userId?: string }
export function requireAuth(req: AuthedReq, res: Response, next: NextFunction) {
  const h = req.headers.authorization; if (!h?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  try { const p = jwt.verify(h.slice(7), process.env.JWT_SECRET || 'dev-secret') as any; req.userId = p.sub; next(); }
  catch { return res.status(401).json({ error: 'Invalid token' }); }
}
