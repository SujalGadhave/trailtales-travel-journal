import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Photo } from '../types';
import { getReferencedPhotoIds, removePhotoReferences } from './storage';

interface TrailTalesDB extends DBSchema {
  photos: {
    key: string;
    value: Photo;
    indexes: {
      'by-journey': string;
      'by-memory': string;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<TrailTalesDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<TrailTalesDB>('trailtales-photos', 1, {
      upgrade(db) {
        const store = db.createObjectStore('photos', { keyPath: 'id' });
        store.createIndex('by-journey', 'journeyId');
        store.createIndex('by-memory', 'memoryId');
      },
    });
  }
  return dbPromise;
}

export async function savePhoto(photo: Photo): Promise<void> {
  const db = await getDB();
  await db.put('photos', photo);
}

export async function getPhoto(id: string): Promise<Photo | undefined> {
  const db = await getDB();
  return db.get('photos', id);
}

export async function getPhotosByJourney(journeyId: string): Promise<Photo[]> {
  const db = await getDB();
  return db.getAllFromIndex('photos', 'by-journey', journeyId);
}

export async function getPhotosByMemory(memoryId: string): Promise<Photo[]> {
  const db = await getDB();
  return db.getAllFromIndex('photos', 'by-memory', memoryId);
}

export async function getAllPhotos(): Promise<Photo[]> {
  const db = await getDB();
  return db.getAll('photos');
}

export async function deletePhoto(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('photos', id);
}

export async function deletePhotoAndReferences(id: string): Promise<void> {
  await deletePhoto(id);
  removePhotoReferences(id);
}

export async function deletePhotosAndReferences(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDB();
  const tx = db.transaction('photos', 'readwrite');
  for (const id of ids) {
    tx.store.delete(id);
  }
  await tx.done;
  removePhotoReferences(ids);
}

export function findDuplicatePhotoIds(photos: Photo[]): string[] {
  const referenced = getReferencedPhotoIds();
  const groups = new Map<string, Photo[]>();

  for (const photo of photos) {
    if (photo.journeyId === 'profile') continue;
    const key = photo.dataUrl;
    const list = groups.get(key);
    if (list) {
      list.push(photo);
    } else {
      groups.set(key, [photo]);
    }
  }

  const duplicateIds: string[] = [];
  for (const group of groups.values()) {
    if (group.length <= 1) continue;
    // Prefer keeping a photo referenced by a journey or memory
    const sorted = [...group].sort((a, b) => {
      const aRef = referenced.has(a.id) ? 1 : 0;
      const bRef = referenced.has(b.id) ? 1 : 0;
      return bRef - aRef;
    });
    for (let i = 1; i < sorted.length; i += 1) {
      duplicateIds.push(sorted[i].id);
    }
  }

  return duplicateIds;
}

export async function removeDuplicatePhotos(): Promise<string[]> {
  const all = await getAllPhotos();
  const duplicateIds = findDuplicatePhotoIds(all);
  if (duplicateIds.length > 0) {
    await deletePhotosAndReferences(duplicateIds);
  }
  return duplicateIds;
}

export async function deletePhotosByJourney(journeyId: string): Promise<void> {
  const db = await getDB();
  const photos = await db.getAllFromIndex('photos', 'by-journey', journeyId);
  const tx = db.transaction('photos', 'readwrite');
  for (const photo of photos) {
    tx.store.delete(photo.id);
  }
  await tx.done;
}

export async function deletePhotosByMemory(memoryId: string): Promise<void> {
  const db = await getDB();
  const photos = await db.getAllFromIndex('photos', 'by-memory', memoryId);
  const tx = db.transaction('photos', 'readwrite');
  for (const photo of photos) {
    tx.store.delete(photo.id);
  }
  await tx.done;
}

export function generatePhotoId(): string {
  return `photo_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export async function fileToPhoto(
  file: File,
  journeyId: string,
  memoryId?: string,
  metadata?: {
    caption?: string;
    location?: string;
    tags?: string[];
  },
): Promise<Photo> {
  const id = generatePhotoId();

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  // Generate thumbnail
  const thumbnailUrl = await generateThumbnail(dataUrl, 400);

  const photo: Photo = {
    id,
    dataUrl,
    thumbnailUrl,
    caption: metadata?.caption ?? '',
    location: metadata?.location ?? '',
    tags: metadata?.tags ?? [],
    memoryId,
    journeyId,
  };

  await savePhoto(photo);
  return photo;
}

function generateThumbnail(dataUrl: string, maxSize: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;
      if (width > height) {
        if (width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        }
      } else {
        if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

