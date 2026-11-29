import type { Journey, TravellerProfile } from '../types';

const JOURNEYS_KEY = 'trailtales-journeys';
const PROFILE_KEY = 'trailtales-profile';
const THEME_KEY = 'trailtales-theme';

// Journeys
export function getJourneys(): Journey[] {
  try {
    const data = localStorage.getItem(JOURNEYS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveJourneys(journeys: Journey[]): void {
  localStorage.setItem(JOURNEYS_KEY, JSON.stringify(journeys));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('trailtales-journeys-change'));
  }
}

export function getJourney(id: string): Journey | undefined {
  return getJourneys().find((j) => j.id === id);
}

export function saveJourney(journey: Journey): void {
  const journeys = getJourneys();
  const index = journeys.findIndex((j) => j.id === journey.id);
  if (index >= 0) {
    journeys[index] = journey;
  } else {
    journeys.push(journey);
  }
  saveJourneys(journeys);
}

export function deleteJourney(id: string): void {
  saveJourneys(getJourneys().filter((j) => j.id !== id));
}

export function getReferencedPhotoIds(): Set<string> {
  const referenced = new Set<string>();
  for (const journey of getJourneys()) {
    if (journey.coverPhotoId) {
      referenced.add(journey.coverPhotoId);
    }
    for (const memory of journey.memories) {
      for (const photoId of memory.photoIds) {
        referenced.add(photoId);
      }
    }
  }
  return referenced;
}

export function removePhotoReferences(photoIds: string | string[]): void {
  const idSet = new Set(Array.isArray(photoIds) ? photoIds : [photoIds]);
  if (idSet.size === 0) return;

  const journeys = getJourneys();
  let changed = false;
  const now = new Date().toISOString();

  const updated = journeys.map((journey) => {
    let journeyChanged = false;
    let nextCoverPhotoId = journey.coverPhotoId;

    if (nextCoverPhotoId && idSet.has(nextCoverPhotoId)) {
      nextCoverPhotoId = undefined;
      journeyChanged = true;
    }

    const nextMemories = journey.memories.map((memory) => {
      const filteredPhotoIds = memory.photoIds.filter((pid) => !idSet.has(pid));
      if (filteredPhotoIds.length !== memory.photoIds.length) {
        journeyChanged = true;
        return { ...memory, photoIds: filteredPhotoIds };
      }
      return memory;
    });

    if (!journeyChanged) return journey;
    changed = true;
    return {
      ...journey,
      coverPhotoId: nextCoverPhotoId,
      memories: nextMemories,
      updatedAt: now,
    };
  });

  if (changed) {
    saveJourneys(updated);
  }
}

// Profile
export function getProfile(): TravellerProfile {
  try {
    const data = localStorage.getItem(PROFILE_KEY);
    if (data) return JSON.parse(data);
  } catch {
    // fall through
  }
  return defaultProfile();
}

export function saveProfile(profile: TravellerProfile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function defaultProfile(): TravellerProfile {
  return {
    name: 'SUJAL',
    introduction:
      'A passionate traveller who believes every road taken leads to a new story. From misty mountains to bustling cities, I chase experiences that make life richer.',
    philosophy:
      'Travel is not about collecting places — it\'s about collecting moments. Every conversation with a stranger, every sunrise from a hilltop, every meal shared with new friends becomes a part of who I am.',
    favouriteExperiences: [
      'Watching the sunrise over tea gardens in Assam',
      'Spotting rhinos at Kaziranga National Park',
      'Exploring ancient temples in the Northeast',
      'Tasting local cuisines across India',
    ],
  };
}

// Theme
export function getTheme(): 'light' | 'dark' {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  localStorage.setItem(THEME_KEY, theme);
}

