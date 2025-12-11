/**
 * Client-side authentication helpers
 * These functions work in the browser
 */

const COOKIE_NAME = 'auth-token';

/**
 * Client-side function to set cookie (for login)
 */
export function setAuthTokenClient(token: string) {
  if (typeof document === 'undefined') return;
  
  const maxAge = 60 * 60 * 24; // 24 hours
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  document.cookie = `${COOKIE_NAME}=${token}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
}

/**
 * Client-side function to get cookie
 */
export function getAuthTokenClient(): string | null {
  if (typeof document === 'undefined') return null;
  
  const name = COOKIE_NAME + '=';
  const decodedCookie = decodeURIComponent(document.cookie);
  const ca = decodedCookie.split(';');
  
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') {
      c = c.substring(1);
    }
    if (c.indexOf(name) === 0) {
      return c.substring(name.length, c.length);
    }
  }
  return null;
}

/**
 * Client-side function to remove cookie
 */
export function removeAuthTokenClient() {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

