import type { NextFunction, Request, Response } from 'express';
import { getUser, isAdminEmail, isAllowed } from './usersRepo';

// Who is asking. `x-user-email` is set by accessGate.ts from a verified Firebase ID token; anything
// the browser sends in that header is discarded first.

export function emailOf(req: Request): string | null {
  const h = req.header('x-user-email');
  return h ? h.toLowerCase() : null;
}

/** A signed-in, allowed user. */
export function requireUser(req: Request, res: Response, next: NextFunction) {
  const email = emailOf(req);
  if (!email) return res.status(401).json({ error: 'no user' });
  if (!isAllowed(email)) return res.status(403).json({ error: 'not allowed' });
  next();
}

/** An admin: one of the bootstrap admins, or a user given the admin role. */
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const email = emailOf(req);
  if (!email) return res.status(401).json({ error: 'no user' });
  if (!isAllowed(email)) return res.status(403).json({ error: 'not allowed' });
  if (isAdminEmail(email)) return next();
  const u = await getUser(email);
  if (u?.role === 'admin') return next();
  return res.status(403).json({ error: 'admin only' });
}
