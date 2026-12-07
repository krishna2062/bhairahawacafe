import { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { DecodedIdToken } from 'firebase-admin/auth';
import { db } from '../db/index.ts';
import { admins, users } from '../db/schema.ts';
import { adminAuth } from '../lib/firebase-admin.ts';

export const DEFAULT_OWNER_EMAIL = 'krishnabhandari0818@gmail.com';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  adminRecord?: {
    id: number;
    email: string;
    name: string | null;
    role: string;
  };
}

export async function getOrCreateUser(uid: string, email: string, name?: string) {
  const normalizedEmail = email.toLowerCase();
  const isOwner = normalizedEmail === DEFAULT_OWNER_EMAIL;

  try {
    const existingAdmins = await db
      .select()
      .from(admins)
      .where(eq(admins.email, normalizedEmail));

    const role = isOwner || existingAdmins.length > 0 ? 'admin' : 'user';

    const result = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        name: name || null,
        role,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          name: name || null,
          role,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database error syncing user:', error);
    throw new Error('Failed to verify account record.', { cause: error });
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    if (decodedToken.email) {
      await getOrCreateUser(decodedToken.uid, decodedToken.email, decodedToken.name);
    }
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user?.email) {
    return res.status(403).json({ error: 'Forbidden: Verified email required' });
  }

  const email = req.user.email.toLowerCase();

  try {
    const matchedAdmins = await db
      .select()
      .from(admins)
      .where(eq(admins.email, email));

    if (matchedAdmins.length > 0) {
      req.adminRecord = matchedAdmins[0];
      return next();
    }

    if (email === DEFAULT_OWNER_EMAIL) {
      const inserted = await db
        .insert(admins)
        .values({
          email,
          name: req.user.name || 'Restaurant Owner',
          role: 'owner',
        })
        .onConflictDoUpdate({
          target: admins.email,
          set: { name: req.user.name || 'Restaurant Owner' },
        })
        .returning();
      req.adminRecord = inserted[0];
      return next();
    }

    return res.status(403).json({
      error: 'Forbidden: This Google account does not have admin access.',
    });
  } catch (error) {
    console.error('Admin verification failed:', error);
    return res.status(500).json({ error: 'Unable to verify administrator privileges.' });
  }
};
