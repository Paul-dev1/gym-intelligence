import { maxPhotoDataLength } from './types';

const maxFileSize = 12 * 1024 * 1024;

/** Render a bounded JPEG without original metadata, location data or filename. */
export async function makePrivatePhoto(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > maxFileSize) {
    throw new Error('Bitte ein JPG, PNG oder WebP mit höchstens 12 MB auswählen.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Das Bild konnte nicht geöffnet werden.'));
      img.src = objectUrl;
    });
    const scale = Math.min(1, 960 / Math.max(img.naturalHeight, img.naturalWidth));
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx || !img.naturalWidth || !img.naturalHeight) throw new Error('Das Bild konnte nicht verarbeitet werden.');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    ctx.fillStyle = '#17171b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.78, 0.6, 0.45, 0.3]) {
      const result = canvas.toDataURL('image/jpeg', quality);
      if (result.startsWith('data:image/jpeg;base64,') && result.length <= maxPhotoDataLength) return result;
    }
    throw new Error('Das Bild ist zu groß. Bitte ein kleineres Bild auswählen.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
