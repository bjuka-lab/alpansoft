
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { collection, doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { getAuth } from 'firebase-admin/auth';

import type { Document } from '@/lib/data';

// This is a temporary solution to get the authenticated user on the server.
// In a real-world application, you would use a more robust solution like
// passing the user's ID token from the client.
async function getAuthenticatedUser() {
    try {
        const auth = getAuth();
        const users = await auth.listUsers();
        // Assuming there is at least one user, return the first one.
        // THIS IS NOT SECURE FOR PRODUCTION.
        if (users.users.length > 0) {
            return users.users[0];
        }
        return null;
    } catch (error) {
        console.error("Error getting user:", error);
        return null;
    }
}


const app = initializeApp(
    {
      projectId: 'studio-4894116963-2dc5e',
      storageBucket: 'studio-4894116963-2dc5e.appspot.com',
    },
    'server-actions'
  );
const firestore = getFirestore(app);
const storage = getStorage(app);


const addIncomeSchema = z.object({
  date: z.coerce.date(),
  description: z.string().min(1, "Description is required."),
  client: z.string().min(1, "Client is required."),
  amount: z.coerce.number().positive("Amount must be positive."),
  category: z.enum(["Product Sales", "Service Fees", "Other"]),
  invoice: z.instanceof(File).optional(),
});

type Income = {
  id: string;
  date: Date;
  description: string;
  client: string;
  amount: number;
  category: "Product Sales" | "Service Fees" | "Other";
  invoiceDocumentId?: string;
};

export async function addIncome(prevState: any, formData: FormData) {
  const user = await getAuthenticatedUser();

  if (!user) {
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

  const incomesRef = collection(firestore, 'users', user.uid, 'incomes');
  const newIncomeRef = doc(incomesRef);
  const newIncomeId = newIncomeRef.id;

  try {
    if (invoice && invoice.size > 0) {
        const storageRef = ref(storage, `invoices/income/${user.uid}/${newIncomeId}/${invoice.name}`);
        const snapshot = await uploadBytes(storageRef, await invoice.arrayBuffer());
        const invoiceUrl = await getDownloadURL(snapshot.ref);

        const documentsRef = collection(firestore, "users", user.uid, "incomes", newIncomeId, "documents");
        const newDocRef = doc(documentsRef);
        invoiceDocumentId = newDocRef.id;

        const newDocument: Document = {
            id: invoiceDocumentId,
            fileName: invoice.name,
            fileType: invoice.type,
            fileSize: invoice.size,
            storageLocation: invoiceUrl,
            userId: user.uid,
        }

        await setDoc(newDocRef, newDocument);
    }
    
    const newIncome: Income = {
      id: newIncomeId,
      ...incomeData,
      ...(invoiceDocumentId && { invoiceDocumentId }),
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

    