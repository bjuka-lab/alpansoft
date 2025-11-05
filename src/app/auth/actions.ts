
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getAuth } from 'firebase-admin/auth';
import { cookies } from 'next/headers';
import { initializeApp, getApps } from 'firebase-admin/app';
import type { User } from 'firebase/auth';

// Ensure Firebase Admin is initialized
if (!getApps().length) {
  initializeApp({
    projectId: 'studio-4894116963-2dc5e',
  });
}

/**
 * Creates a session cookie for the given user ID token.
 * This is called from the client after a successful Firebase client-side login.
 */
export async function createSessionCookie(idToken: string) {
  try {
    const decodedIdToken = await getAuth().verifyIdToken(idToken);
    
    // 5-day session
    const expiresIn = 60 * 60 * 24 * 5 * 1000; 
    const sessionCookie = await getAuth().createSessionCookie(idToken, { expiresIn });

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
