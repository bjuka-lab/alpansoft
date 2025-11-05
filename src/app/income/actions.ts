
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { getAuthenticatedUser } from '@/app/auth/actions';

import type { Document } from '@/lib/data';

// Ensure Firebase Admin is initialized for Firestore/Storage access
// Note: Auth is handled by the centralized getAuthenticatedUser function
if (!getApps().length) {
  initializeApp({
    projectId: 'studio-4894116963-2dc5e',
    storageBucket: 'studio-4894116963-2dc5e.appspot.com',
  });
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
      errors: { _form: ['Authentication failed.'] },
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
    return {
      message: 'Validation failed. Please check your inputs.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { invoice, ...incomeData } = validatedFields.data;
  let invoiceDocumentId: string | undefined = undefined;
  
  const firestore = getFirestore();
  const storage = getStorage().bucket('studio-4894116963-2dc5e.appspot.com');

  const incomesRef = firestore.collection('users').doc(userId).collection('incomes');
  const newIncomeRef = incomesRef.doc();
  const newIncomeId = newIncomeRef.id;

  try {
    if (invoice && invoice.size > 0) {
      const filePath = `invoices/income/${userId}/${newIncomeId}/${invoice.name}`;
      const file = storage.file(filePath);
      const fileBuffer = Buffer.from(await invoice.arrayBuffer());

      await file.save(fileBuffer, {
        metadata: { contentType: invoice.type },
      });
      const [invoiceUrl] = await file.getSignedUrl({
        action: 'read',
        expires: '03-09-2491',
      });
      
      const documentsRef = firestore.collection('users').doc(userId).collection('incomes').doc(newIncomeId).collection('documents');
      const newDocRef = documentsRef.doc();
      invoiceDocumentId = newDocRef.id;

      const newDocument: Document = {
        id: invoiceDocumentId,
        fileName: invoice.name,
        fileType: invoice.type,
        fileSize: invoice.size,
        storageLocation: invoiceUrl,
        userId: userId,
      };

      await newDocRef.set(newDocument);
    }

    const newIncome: Income = {
      id: newIncomeId,
      ...incomeData,
      ...(invoiceDocumentId && { invoiceDocumentId }),
      userId: userId,
    };

    await newIncomeRef.set(newIncome);

    revalidatePath('/income');
    return {
      message: `Successfully recorded income of ${newIncome.amount}.`,
      errors: null,
    };
  } catch (error) {
    console.error('Failed to add income:', error);
    return {
      message: 'Failed to add income. Please try again.',
      errors: { _form: ['An unexpected error occurred.'] },
    };
  }
}
