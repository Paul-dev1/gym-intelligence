export type PhotoAngle = 'front' | 'back' | 'side';

export type BodyMeasurement = {
  id: string;
  takenAt: number;
  values: Record<string, number>;
  notes: string;
  photos?: Partial<Record<PhotoAngle, string>>;
};

export type BodyCategory = { id: string; label: string; unit: string };

export const photoAngles = { front: 'Vorne', back: 'Hinten', side: 'Seitlich' } as const;

export const standardCategories: BodyCategory[] = [
  { id: 'weight', label: 'Körpergewicht', unit: 'kg' },
  { id: 'height', label: 'Körpergröße', unit: 'cm' },
  { id: 'body-fat', label: 'Körperfettanteil', unit: '%' },
  { id: 'muscle-mass', label: 'Muskelmasse', unit: 'kg' },
  ...([
    ['chest', 'Brustumfang'], ['shoulders', 'Schulterumfang'], ['waist', 'Taillenumfang'],
    ['abdomen', 'Bauchumfang'], ['hips', 'Hüftumfang'], ['neck', 'Halsumfang'],
    ['upper-arm-left', 'Oberarm links'], ['upper-arm-right', 'Oberarm rechts'],
    ['forearm-left', 'Unterarm links'], ['forearm-right', 'Unterarm rechts'],
    ['thigh-left', 'Oberschenkel links'], ['thigh-right', 'Oberschenkel rechts'],
    ['calf-left', 'Wade links'], ['calf-right', 'Wade rechts'],
  ] as const).map(([id, label]) => ({ id, label, unit: 'cm' })),
];

export const maxPhotoDataLength = 400_000;
export const maxNotesLength = 2000;
export const maxCategoryLabel = 48;
export const maxCategoryUnit = 20;
const idPattern = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,80}$/;
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const validId = (v: unknown): v is string => typeof v === 'string' && idPattern.test(v) && !['constructor','prototype'].includes(v);
export const validValue = (n: unknown, key: string): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0 && n <= (key === 'body-fat' ? 100 : 1_000_000_000);
const validPhoto = (v: unknown) => typeof v === 'string' && v.length <= maxPhotoDataLength
  && /^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(v);

export function isBodyMeasurement(v: unknown): v is BodyMeasurement {
  return record(v) && validId(v.id) && typeof v.takenAt === 'number' && Number.isSafeInteger(v.takenAt)
    && v.takenAt >= -2_208_988_800_000 && v.takenAt < 253_402_300_800_000
    && typeof v.notes === 'string' && v.notes.length <= maxNotesLength
    && record(v.values) && Object.entries(v.values).every(([key, n]) => validId(key) && validValue(n, key))
    && (v.photos === undefined || (record(v.photos) && Object.entries(v.photos).every(([key, photo]) => Object.hasOwn(photoAngles, key) && validPhoto(photo))));
}

export function isBodyCategory(v: unknown): v is BodyCategory {
  return record(v) && validId(v.id) && !standardCategories.some(c => c.id === v.id)
    && typeof v.label === 'string' && !!v.label.trim() && v.label.length <= maxCategoryLabel
    && typeof v.unit === 'string' && !!v.unit.trim() && v.unit.length <= maxCategoryUnit;
}
