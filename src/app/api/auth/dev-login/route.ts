import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as jose from 'jose';
import { db } from '@/db';
import { authIdentities, users } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST() {
  try {
    // Para modo desarrollo: tomamos el primer usuario y le aseguramos una identidad
    let [firstUser] = await db.select().from(users).limit(1);
    if (!firstUser) {
      // Si la DB está vacía, creamos un usuario de prueba (muy útil al limpiar el entorno local)
      const insertedUser = await db.insert(users).values({
        id: '00000000-0000-0000-0000-000000000001',
        email: 'dev@salaguionistas.local'
      }).returning();
      firstUser = insertedUser[0];
    }

    let [identity] = await db.select().from(authIdentities).where(eq(authIdentities.userId, firstUser.id)).limit(1);
    
    if (!identity) {
      const inserted = await db.insert(authIdentities).values({
        userId: firstUser.id,
        provider: process.env.JWT_ISSUER || 'urn:sala-guionistas:issuer',
        providerId: 'dev-subject-123'
      }).returning();
      identity = inserted[0];
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-for-test');
    
    const alg = 'HS256';
    const jwt = await new jose.SignJWT({
      name: 'Desarrollador',
      email: 'dev@salaguionistas.local'
    })
      .setProtectedHeader({ alg })
      .setIssuedAt()
      .setIssuer(process.env.JWT_ISSUER || 'urn:sala-guionistas:issuer')
      .setAudience(process.env.JWT_AUDIENCE || 'urn:sala-guionistas:audience')
      .setSubject(identity.providerId)
      .setExpirationTime('30d')
      .sign(secret);

    // Set cookie
    const cookiesList = await cookies();
    cookiesList.set({
      name: 'session_token',
      value: jwt,
      httpOnly: true,
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
      sameSite: 'lax',
    });

    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error('Dev login failed', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
