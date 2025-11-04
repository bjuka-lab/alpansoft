"use client";

import { useState } from "react";
import { useFirebase } from "@/firebase/provider";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { v4 as uuidv4 } from "uuid";

export function useStorage() {
  const { storage } = useFirebase();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const uploadFile = async (file: File, path: string): Promise<string> => {
    setIsUploading(true);
    setError(null);

    try {
      const fileId = uuidv4();
      const fileRef = ref(storage, `${path}/${fileId}-${file.name}`);
      const snapshot = await uploadBytes(fileRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      setIsUploading(false);
      return downloadURL;
    } catch (e: any) {
      setError(e);
      setIsUploading(false);
      throw e;
    }
  };

  return { uploadFile, isUploading, error };
}
