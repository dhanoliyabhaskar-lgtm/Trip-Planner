import type { NextFunction, Request, Response } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { verifySessionToken, type SessionPayload } from './security.ts';

export const SESSION_COOKIE_NAME = 'voya3d_session';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    sessionId: string;
  };
}

export function attachAuth(db: DatabaseSync) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    if (!token) {
      return next();
    }

    const payload: SessionPayload | null = verifySessionToken(token);
    if (!payload) {
      return next();
    }

    const sessionRow = db
      .prepare(
        `SELECT id, user_id, revoked_at, expires_at FROM sessions WHERE id = ? AND user_id = ?`
      )
      .get(payload.sid, payload.uid) as
      | { id: string; user_id: string; revoked_at: string | null; expires_at: string }
      | undefined;

    if (!sessionRow || sessionRow.revoked_at !== null) {
      return next();
    }
    if (new Date(sessionRow.expires_at).getTime() <= Date.now()) {
      return next();
    }

    req.user = {
      id: payload.uid,
      email: payload.email,
      name: payload.name,
      sessionId: payload.sid,
    };
    next();
  };
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({
      error: 'Authentication required. Please sign in to continue.',
      code: 'UNAUTHORIZED',
    });
    return;
  }
  next();
}
