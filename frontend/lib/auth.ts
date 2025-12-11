import { cookies } from 'next/headers';

const COOKIE_NAME = 'auth-token';

/**
 * Server-side: Sets the JWT token in an httpOnly cookie
 */
export async function setAuthToken(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 24 hours
    path: '/',
  });
}

/**
 * Server-side: Gets the JWT token from cookies
 */
export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME);
  return token?.value || null;
}

/**
 * Server-side: Removes the auth token cookie
 */
export async function removeAuthToken() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

