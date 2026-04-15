// services/mediaService.ts
import axios from 'axios';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const CLOUD_NAME = 'dufnijsoi';       
const UPLOAD_PRESET = 'josslife_unsigned';

export type UploadState = 'idle' | 'uploading' | 'success' | 'error';

export interface UploadProgress {
  state: UploadState;
  progress: number;
  downloadURL?: string;
  error?: string;
}

const uploadProductImage = (
  uri: string,
  productId: string,
  onProgress: (progress: UploadProgress) => void
): void => {
  onProgress({ state: 'uploading', progress: 20 });

  const formData = new FormData();
  formData.append('file', {
    uri,
    type: 'image/jpeg',
    name: `product_${Date.now()}.jpg`,
  } as any);
  formData.append('upload_preset', UPLOAD_PRESET);

  axios.post(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        const percent = Math.round((e.loaded * 80) / (e.total ?? 1));
        onProgress({ state: 'uploading', progress: 20 + percent });
      },
    }
  )
    .then((response) => {
      const downloadURL: string = response.data.secure_url;

      if (productId.startsWith('temp_')) {
        onProgress({ state: 'success', progress: 100, downloadURL });
        return;
      }

      const productRef = doc(db, 'products', productId);
      updateDoc(productRef, { image: downloadURL })
        .then(() => onProgress({ state: 'success', progress: 100, downloadURL }))
        .catch((err) => onProgress({ state: 'error', progress: 0, error: err.message }));
    })
    .catch((err) => {
      onProgress({ state: 'error', progress: 0, error: err.message });
    });
};

const deleteProductImage = async (productId: string): Promise<void> => {
  try {
    const productRef = doc(db, 'products', productId);
    await updateDoc(productRef, { image: '' });
  } catch (error) {
    console.log('No se pudo limpiar imagen:', error);
  }
};

export const mediaService = {
  uploadProductImage,
  deleteProductImage,
};