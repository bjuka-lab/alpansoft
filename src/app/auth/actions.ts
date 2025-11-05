
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getAuth } from 'firebase-admin/auth';
import { cookies } from 'next/headers';
import { initializeApp, getApps } from 'firebase-admin/app';

// Ensure Firebase Admin is initialized
if (!getApps().length) {
  initializeApp({
    projectId: 'studio-4894116963-2dc5e',
  });
}

export async function signInWithEmail(prevState: any, formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { message: 'Please provide both email and password.', error: true };
  }

  // This is a placeholder for actual sign-in logic.
  // In a real app, you'd use a custom auth system or a secure way
  // to validate credentials and create a session token.
  // For this demo, we'll simulate a custom token flow.
  try {
    const auth = getAuth();
    // In a real app, you would verify password and then get the user
    // For this example, we'll just find the user by email
    const user = await auth.getUserByEmail(email);
    const customToken = await auth.createCustomToken(user.uid);

    // Set cookie
    cookies().set('session', customToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 5, // 5 days
      path: '/',
    });

    revalidatePath('/', 'layout');
    redirect('/');
  } catch (error: any) {
    console.error('Sign-in error:', error.code);
    let message = 'An unexpected error occurred.';
    if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        message = 'Invalid email or password.';
    }
    return { message, error: true };
  }
}

export async function signUpWithEmail(prevState: any, formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { message: 'Please provide both email and password.', error: true };
  }
  if (password.length < 6) {
    return { message: 'Password must be at least 6 characters long.', error: true };
  }

  try {
    const auth = getAuth();
    await auth.createUser({
      email,
      password,
    });
    
    // After successful signup, redirect to login with a success message
    redirect('/login?message=Account created successfully. Please sign in.');

  } catch (error: any) {
    console.error('Sign-up error:', error.code);
    let message = 'An unexpected error occurred.';
     if (error.code === 'auth/email-already-exists') {
        message = 'This email is already in use.';
    }
    return { message, error: true };
  }
}

export async function signOut() {
  cookies().set('session', '', { expires: new Date(0) });
  redirect('/login');
}
