import { useState, useEffect, useCallback } from 'react';
import type { Journey } from '../types';
import { getJourneys, saveJourney, deleteJourney, getJourney } from '../lib/storage';
import { initializeSampleData } from '../lib/sampleData';
import { deletePhotosByJourney } from '../lib/photoDB';
import { generateId } from '../lib/utils';

export type NewJourneyInput = Omit<Journey, 'id' | 'createdAt' | 'updatedAt' | 'memories'> &
  Partial<Pick<Journey, 'id' | 'memories' | 'createdAt' | 'updatedAt'>>;

export function useJourneys() {
  const [journeys, setJourneys] = useState<Journey[]>(() => {
    initializeSampleData();
    return getJourneys();
  });

  useEffect(() => {
    initializeSampleData();
    setJourneys(getJourneys());

    const handleSync = () => {
      setJourneys(getJourneys());
    };
    window.addEventListener('trailtales-journeys-change', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('trailtales-journeys-change', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const addJourney = useCallback((input: NewJourneyInput): Journey => {
    const now = new Date().toISOString();
    const newJourney: Journey = {
      id: input.id ?? generateId(),
      title: input.title,
      destination: input.destination,
      description: input.description,
      coverPhotoId: input.coverPhotoId,
      startDate: input.startDate,
      endDate: input.endDate,
      memories: input.memories ?? [],
      createdAt: input.createdAt ?? now,
      updatedAt: input.updatedAt ?? now,
    };

    saveJourney(newJourney);
    setJourneys(getJourneys());
    return newJourney;
  }, []);

  function updateJourney(journey: Journey): Journey;
  function updateJourney(id: string, updates: Partial<Journey>): Journey | undefined;
  function updateJourney(
    journeyOrId: Journey | string,
    updates?: Partial<Journey>
  ): Journey | undefined {
    const now = new Date().toISOString();

    if (typeof journeyOrId === 'string') {
      const existing = getJourney(journeyOrId);
      if (!existing) return undefined;

      const updated: Journey = {
        ...existing,
        ...updates,
        id: existing.id,
        updatedAt: now,
      };
      saveJourney(updated);
      setJourneys(getJourneys());
      return updated;
    }

    const updated: Journey = {
      ...journeyOrId,
      updatedAt: now,
    };
    saveJourney(updated);
    setJourneys(getJourneys());
    return updated;
  }

  const stableUpdateJourney = useCallback(updateJourney, []);

  const removeJourney = useCallback(async (id: string): Promise<void> => {
    deleteJourney(id);
    setJourneys(getJourneys());
    try {
      await deletePhotosByJourney(id);
    } catch (err) {
      console.error('Failed to delete journey photos from IndexedDB:', err);
    }
  }, []);

  const getJourneyById = useCallback(
    (id: string): Journey | undefined => {
      return journeys.find((j) => j.id === id) ?? getJourney(id);
    },
    [journeys]
  );

  return {
    journeys,
    addJourney,
    updateJourney: stableUpdateJourney,
    removeJourney,
    getJourneyById,
  };
}

export default useJourneys;
