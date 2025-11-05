
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { collection, doc, setDoc } from 'firebase/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { getAuth } from 'firebase-admin/auth';
import { cookies } from 'next/headers';

import type { Document } from '@/lib/data';

// Initialize Firebase Admin SDK
if (!getApps().length) {
  initializeApp({
    projectId: 'studio-4894116963-2dc5e',
    storageBucket: 'studio-4894116963-2dc5e.appspot.com',
  });
}

const firestore = getFirestore();
const storage = getStorage().bucket('studio-4894116963-2dc5e.appspot.com');

/**
 * Securely gets the authenticated user from the session cookie.
 * @returns The user's UID or null if not authenticated.
 */
async function getAuthenticatedUser() {
  try {
    const sessionCookie = cookies().get('session')?.value;
    if (!sessionCookie) {
      return null;
    }
    const decodedToken = await getAuth().verifySessionCookie(sessionCookie, true);
    return decodedToken.uid;
  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
}

const addIncomeSchema = z.object({
  date: z.coerce.date(),
  description: z.string().min(1, 'Description is required.'),
  client: z.string().min(1, 'Client is required.'),
  amount: z.coerce.number().positive('Amount must be positive.'),
  category: z.enum(['Product Sales', 'Service Fees', 'Other']),
  invoice: z.instanceof(File).optional(),
});

type Income = {
  id: string;
  date: Date;
  description: string;
  client: string;
  amount: number;
  category: 'Product Sales' | 'Service Fees' | 'Other';
  invoiceDocumentId?: string;
  userId: string;
};

export async function addIncome(prevState: any, formData: FormData) {
  const userId = await getAuthenticatedUser();

  if (!userId) {
    return {
      message: 'You must be logged in to add income.',
      errors: true,
    };
  }

  const validatedFields = addIncomeSchema.safeParse({
    date: formData.get('date'),
    description: formData.get('description'),
    client: formData.get('client'),
    amount: formData.get('amount'),
    category: formData.get('category'),
    invoice: formData.get('invoice'),
  });

  if (!validatedFields.success) {
    console.error(validatedFields.error);
    return {
      message: 'Validation failed. Please check your inputs.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { invoice, ...incomeData } = validatedFields.data;
  let invoiceDocumentId: string | undefined = undefined;

  const incomesRef = collection(firestore, 'users', userId, 'incomes');
  const newIncomeRef = doc(incomesRef);
  const newIncomeId = newIncomeRef.id;

  try {
    if (invoice && invoice.size > 0) {
      const filePath = `invoices/income/${userId}/${newIncomeId}/${invoice.name}`;
      const file = storage.file(filePath);

      const fileBuffer = Buffer.from(await invoice.arrayBuffer());

      await file.save(fileBuffer, {
        metadata: {
          contentType: invoice.type,
        },
      });
      const invoiceUrl = await file.getSignedUrl({
        action: 'read',
        expires: '03-09-2491', // Far-future expiration date
      }).then(urls => urls[0]);
      
      const documentsRef = collection(firestore, 'users', userId, 'incomes', newIncomeId, 'documents');
      const newDocRef = doc(documentsRef);
      invoiceDocumentId = newDocRef.id;

      const newDocument: Document = {
        id: invoiceDocumentId,
        fileName: invoice.name,
        fileType: invoice.type,
        fileSize: invoice.size,
        storageLocation: invoiceUrl,
        userId: userId, // Ensure userId is stored in the document
      };

      await setDoc(newDocRef, newDocument);
    }

    const newIncome: Income = {
      id: newIncomeId,
      ...incomeData,
      ...(invoiceDocumentId && { invoiceDocumentId }),
      userId: userId,
    };

    await setDoc(newIncomeRef, newIncome);

    revalidatePath('/income');
    return {
      message: `Successfully recorded income of ${newIncome.amount}.`,
      errors: null,
    };
  } catch (error) {
    console.error('Failed to add income:', error);
    return {
      message: 'Failed to add income. Please try again.',
      errors: true,
    };
  }
}
