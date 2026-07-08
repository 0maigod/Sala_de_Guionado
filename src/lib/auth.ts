import { cookies, headers } from 'next/headers';
import * as jose from 'jose';
import { db } from '@/db';
import { authIdentities } from '@/db/schema/auth';
import { projectMembers } from '@/db/schema/core';
import { and, eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';

export type AuthenticatedUser = {
  id: string;
  name: string | null;
  email: string | null;
  avatarUrl: string | null;
};

/**
 * Extracts and verifies the JWT token from headers (Bearer) or cookies (session_token).
 * Distinguishes missing/invalid auth (401).
 * Returns the resolved User object.
 */
export async function requireAuthenticatedUser(): Promise<AuthenticatedUser> {
  const headersList = await headers();
  const cookiesList = await cookies();

  let token = '';

  const authHeader = headersList.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else {
    // Check if there is a cookie for Server Components
    const cookieToken = cookiesList.get('session_token');
    if (cookieToken) {
      token = cookieToken.value;
    }
  }

  if (!token) {
    console.warn('No authentication token found.');
    // Throws a controlled NEXT error that can be caught by error.tsx or redirected
    redirect('/login');
  }

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-for-test');
    
    const { payload } = await jose.jwtVerify(token, secret, {
      issuer: process.env.JWT_ISSUER || 'urn:sala-guionistas:issuer',
      audience: process.env.JWT_AUDIENCE || 'urn:sala-guionistas:audience',
      algorithms: ['HS256', 'RS256']
    });

    const issuer = payload.iss!;
    const subject = payload.sub!;

    // Resolve user from authIdentities
    const [identity] = await db.select({
      id: authIdentities.userId,
    }).from(authIdentities)
      .where(and(eq(authIdentities.provider, issuer), eq(authIdentities.providerId, subject)))
      .limit(1);

    if (!identity) {
      console.warn('Token valid but no matching authIdentity found.');
      redirect('/login');
    }

    // In a complete implementation we would query the Users table for name/avatar.
    // Assuming simple mock for now since `users` might not have these fields, 
    // or we fetch them from the `users` table.
    return {
      id: identity.id,
      name: payload.name as string || 'Usuario',
      email: payload.email as string || null,
      avatarUrl: payload.picture as string || null,
    };
  } catch (e) {
    console.error('JWT Verification failed:', e);
    redirect('/login');
  }
}

/**
 * Validates that the authenticated user is a member of the requested project.
 * Throws a 403 or 404 (via redirect or not-found) if unauthorized.
 */
export async function requireProjectMembership(projectId: string, userId: string) {
  const [membership] = await db.select()
    .from(projectMembers)
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)))
    .limit(1);

  if (!membership) {
    console.warn(`User ${userId} attempted to access project ${projectId} without membership.`);
    // Next.js standard way to handle 404/403 in Server Components is redirect or notFound.
    redirect('/projects'); // Or '/403' if it exists.
  }

  return membership;
}
