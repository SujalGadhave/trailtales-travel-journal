import type { Journey, Photo } from '../types';
import { getJourneys, saveJourneys } from './storage';
import { savePhoto } from './photoDB';
import { generateId } from './utils';

const DEMO_JOURNEY_ID = 'demo_northeast_memories';
const DEMO_COVER_PHOTO_ID = 'demo_photo_northeast_cover';
const DEMO_PHOTOS_SEEDED_KEY = 'trailtales-demo-photos-seeded';

const DEMO_MEMORY_IDS = {
  kamakhya: 'demo_mem_kamakhya',
  umananda: 'demo_mem_umananda',
  zoo: 'demo_mem_assam_zoo',
  kaziranga: 'demo_mem_kaziranga',
};

const DEMO_PHOTO_IDS = {
  cover: DEMO_COVER_PHOTO_ID,
  kamakhya: 'demo_photo_kamakhya',
  umananda: 'demo_photo_umananda',
  zoo: 'demo_photo_assam_zoo',
  kaziranga: 'demo_photo_kaziranga',
};

export function getSampleJourney(): Journey {
  return {
    id: DEMO_JOURNEY_ID,
    title: 'My Northeast Memories',
    destination: 'Northeast India',
    description:
      'A beautiful journey through the enchanting landscapes of Northeast India — from ancient temples echoing with history to wildlife sanctuaries teeming with life. Every moment was a discovery, every place a new chapter.',
    coverPhotoId: DEMO_COVER_PHOTO_ID,
    startDate: '',
    endDate: '',
    memories: [
      {
        id: DEMO_MEMORY_IDS.kamakhya,
        journeyId: DEMO_JOURNEY_ID,
        title: 'Blessings at Kamakhya Temple',
        description:
          'Perched atop Nilachal Hill, the Kamakhya Temple offered a breathtaking view of Guwahati below. The air was thick with incense and devotion. The ancient architecture and the spiritual energy of this place left a lasting impression.',
        location: 'Kamakhya Temple, Guwahati',
        dayLabel: 'Day 1',
        lat: 26.1664,
        lng: 91.7058,
        photoIds: [DEMO_PHOTO_IDS.kamakhya],
        tags: ['temple', 'spiritual', 'heritage'],
        createdAt: new Date().toISOString(),
      },
      {
        id: DEMO_MEMORY_IDS.umananda,
        journeyId: DEMO_JOURNEY_ID,
        title: 'The Peacock Island',
        description:
          'A short boat ride on the Brahmaputra took us to Umananda Temple on Peacock Island — the smallest inhabited river island. The golden-hued temple, surrounded by lush greenery and playful monkeys, felt like a hidden sanctuary.',
        location: 'Umananda Temple, Guwahati',
        dayLabel: 'Day 1',
        lat: 26.1888,
        lng: 91.7389,
        photoIds: [DEMO_PHOTO_IDS.umananda],
        tags: ['island', 'temple', 'boat ride'],
        createdAt: new Date().toISOString(),
      },
      {
        id: DEMO_MEMORY_IDS.zoo,
        journeyId: DEMO_JOURNEY_ID,
        title: 'Wildlife Wonders',
        description:
          "The Assam State Zoo was a window into the region's incredible biodiversity. From one-horned rhinos to colourful hornbills, every enclosure told a story of conservation and coexistence.",
        location: 'Assam State Zoo, Guwahati',
        dayLabel: 'Day 2',
        lat: 26.1753,
        lng: 91.752,
        photoIds: [DEMO_PHOTO_IDS.zoo],
        tags: ['wildlife', 'nature', 'conservation'],
        createdAt: new Date().toISOString(),
      },
      {
        id: DEMO_MEMORY_IDS.kaziranga,
        journeyId: DEMO_JOURNEY_ID,
        title: 'Rhinos in the Wild',
        description:
          "Kaziranga was nothing short of magical. Riding through the tall elephant grass on a jeep safari, we spotted the majestic one-horned rhinoceros in its natural habitat. The park's vast wetlands and grasslands stretched endlessly under the open sky.",
        location: 'Kaziranga National Park',
        dayLabel: 'Day 3',
        lat: 26.5775,
        lng: 93.1711,
        photoIds: [DEMO_PHOTO_IDS.kaziranga],
        tags: ['wildlife', 'safari', 'national park', 'rhino'],
        createdAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function getSamplePhotos(): Photo[] {
  return [
    {
      id: DEMO_PHOTO_IDS.cover,
      dataUrl: './demo/hero-northeast.jpg',
      thumbnailUrl: './demo/hero-northeast.jpg',
      caption: 'Morning mist drifting over emerald hills in Northeast India',
      location: 'Northeast India',
      tags: ['sunrise', 'hills', 'tea gardens'],
      journeyId: DEMO_JOURNEY_ID,
    },
    {
      id: DEMO_PHOTO_IDS.kamakhya,
      dataUrl: './demo/kamakhya-temple.jpg',
      thumbnailUrl: './demo/kamakhya-temple.jpg',
      caption: 'Sacred stone domes of Kamakhya Temple above Guwahati at dawn',
      location: 'Kamakhya Temple, Guwahati',
      tags: ['temple', 'spiritual', 'heritage'],
      memoryId: DEMO_MEMORY_IDS.kamakhya,
      journeyId: DEMO_JOURNEY_ID,
    },
    {
      id: DEMO_PHOTO_IDS.umananda,
      dataUrl: './demo/umananda-temple.jpg',
      thumbnailUrl: './demo/umananda-temple.jpg',
      caption: 'Crossing the Brahmaputra toward Peacock Island',
      location: 'Umananda Temple, Guwahati',
      tags: ['island', 'temple', 'boat ride'],
      memoryId: DEMO_MEMORY_IDS.umananda,
      journeyId: DEMO_JOURNEY_ID,
    },
    {
      id: DEMO_PHOTO_IDS.zoo,
      dataUrl: './demo/assam-zoo.jpg',
      thumbnailUrl: './demo/assam-zoo.jpg',
      caption: 'Quiet bamboo-lined sanctuary trails at Assam State Zoo',
      location: 'Assam State Zoo, Guwahati',
      tags: ['wildlife', 'nature', 'conservation'],
      memoryId: DEMO_MEMORY_IDS.zoo,
      journeyId: DEMO_JOURNEY_ID,
    },
    {
      id: DEMO_PHOTO_IDS.kaziranga,
      dataUrl: './demo/kaziranga-rhino.jpg',
      thumbnailUrl: './demo/kaziranga-rhino.jpg',
      caption: 'One-horned rhinoceros amidst golden elephant grass in Kaziranga',
      location: 'Kaziranga National Park',
      tags: ['wildlife', 'safari', 'rhino'],
      memoryId: DEMO_MEMORY_IDS.kaziranga,
      journeyId: DEMO_JOURNEY_ID,
    },
  ];
}

export function initializeSampleData(): void {
  const key = 'trailtales-journeys';
  const existing = localStorage.getItem(key);
  if (!existing || existing === '[]') {
    const sample = getSampleJourney();
    localStorage.setItem(key, JSON.stringify([sample]));
  }
}

export async function seedDemoPhotos(): Promise<void> {
  if (localStorage.getItem(DEMO_PHOTOS_SEEDED_KEY) === '1') {
    return;
  }

  try {
    const journeys = getJourneys();
    const demoJourneyIndex = journeys.findIndex((j) => j.id === DEMO_JOURNEY_ID);
    const photos = getSamplePhotos();

    // If an older session created demo_northeast_memories without demo photos, upgrade it non-destructively
    if (demoJourneyIndex >= 0) {
      const demo = journeys[demoJourneyIndex];
      let changed = false;

      if (!demo.coverPhotoId) {
        demo.coverPhotoId = DEMO_COVER_PHOTO_ID;
        changed = true;
      }

      const photoByLocation: Record<string, string> = {
        'Kamakhya Temple, Guwahati': DEMO_PHOTO_IDS.kamakhya,
        'Umananda Temple, Guwahati': DEMO_PHOTO_IDS.umananda,
        'Assam State Zoo, Guwahati': DEMO_PHOTO_IDS.zoo,
        'Kaziranga National Park': DEMO_PHOTO_IDS.kaziranga,
      };

      const updatedMemories = demo.memories.map((m) => {
        if (m.photoIds.length === 0 && photoByLocation[m.location]) {
          changed = true;
          const matchingPhoto = photos.find((p) => p.id === photoByLocation[m.location]);
          if (matchingPhoto) {
            matchingPhoto.memoryId = m.id;
          }
          return { ...m, photoIds: [photoByLocation[m.location]] };
        }
        return m;
      });

      if (changed) {
        journeys[demoJourneyIndex] = { ...demo, memories: updatedMemories };
        saveJourneys(journeys);
      }

      await Promise.all(photos.map((photo) => savePhoto(photo)));
    }

    localStorage.setItem(DEMO_PHOTOS_SEEDED_KEY, '1');
  } catch (err) {
    console.warn('Unable to seed demo photos into IndexedDB:', err);
  }
}

export function createEmptyMemoryId(): string {
  return generateId();
}
