import { useState, useEffect, useCallback } from 'react';
import type { Photo } from '../types';
import {
  getAllPhotos,
  getPhotosByJourney,
  deletePhoto,
  fileToPhoto,
} from '../lib/photoDB';

export function usePhotos(journeyId?: string) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = journeyId
        ? await getPhotosByJourney(journeyId)
        : await getAllPhotos();
      setPhotos(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load photos.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [journeyId]);

  useEffect(() => {
    void loadPhotos();
  }, [loadPhotos]);

  const addPhoto = useCallback(
    async (file: File, targetJourneyId: string, memoryId?: string): Promise<Photo> => {
      setLoading(true);
      setError(null);
      try {
        const photo = await fileToPhoto(file, targetJourneyId, memoryId);
        setPhotos((prev) => [...prev, photo]);
        return photo;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to save photo.';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const removePhoto = useCallback(async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await deletePhoto(id);
      setPhotos((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete photo.';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getPhotoUrl = useCallback(
    (id: string, useThumbnail = false): string | undefined => {
      const photo = photos.find((p) => p.id === id);
      if (!photo) return undefined;
      return useThumbnail ? photo.thumbnailUrl || photo.dataUrl : photo.dataUrl;
    },
    [photos]
  );

  return {
    photos,
    loading,
    error,
    addPhoto,
    removePhoto,
    getPhotoUrl,
    refreshPhotos: loadPhotos,
  };
}

export default usePhotos;
