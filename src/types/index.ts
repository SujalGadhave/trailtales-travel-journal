export interface Journey {
  id: string;
  title: string;
  destination: string;
  description: string;
  coverPhotoId?: string;
  startDate?: string;
  endDate?: string;
  memories: Memory[];
  createdAt: string;
  updatedAt: string;
}

export interface Memory {
  id: string;
  journeyId: string;
  title: string;
  description: string;
  location: string;
  dayLabel: string;
  lat?: number;
  lng?: number;
  photoIds: string[];
  tags: string[];
  createdAt: string;
}

export interface Photo {
  id: string;
  dataUrl: string;
  thumbnailUrl: string;
  caption: string;
  location: string;
  tags: string[];
  memoryId?: string;
  journeyId: string;
  width?: number;
  height?: number;
}

export interface TravellerProfile {
  name: string;
  introduction: string;
  philosophy: string;
  favouriteExperiences: string[];
  profilePhotoId?: string;
}

