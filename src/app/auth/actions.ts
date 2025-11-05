
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getAuth } from 'firebase-admin/auth';
import { cookies } from 'next/headers';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import type { User } from 'firebase/auth';

// --- Centralized Firebase Admin Initialization ---
let adminApp: App;
if (!getApps().length) {
  adminApp = initializeApp({
    projectId: 'studio-4894116963-2dc5e',
  });
} else {
  adminApp = getApps()[0];
}
// ------------------------------------------------

/**
 * Securely gets the authenticated user's UID from the session cookie.
 * This is the single source of truth for server-side user identification.
 * @returns The user's UID or null if not authenticated.
 */
export async function getAuthenticatedUser() {
  try {
    const sessionCookie = cookies().get('session')?.value;
    if (!sessionCookie) return null;
    const decodedToken = await getAuth(adminApp).verifySessionCookie(sessionCookie, true);
    return decodedToken.uid;
  } catch (error) {
    // Session cookie is invalid or expired.
    return null;
  }
}

/**
 * Creates a session cookie for the given user ID token.
 * This is called from the client after a successful Firebase client-side login.
 */
export async function createSessionCookie(idToken: string) {
  try {
    const decodedIdToken = await getAuth(adminApp).verifyIdToken(idToken);
    
    // 5-day session
    const expiresIn = 60 * 60 * 24 * 5 * 1000; 
    const sessionCookie = await getAuth(adminApp).createSessionCookie(idToken, { expiresIn });

    cookies().set('session', sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: expiresIn,
      path: '/',
    });
    
    return { success: true };
  } catch (error) {
    console.error('Session cookie creation failed:', error);
    return { success: false, message: 'Failed to create session.' };
  }
}

/**
 * Signs the user out by clearing the session cookie.
 */
export async function signOut() {
  cookies().set('session', '', { expires: new Date(0) });
  redirect('/login');
}
