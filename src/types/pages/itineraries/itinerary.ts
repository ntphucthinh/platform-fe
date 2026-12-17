import type { ItineraryActivityCategory } from "@/constants/itinerary";

export type ItineraryDayEditableField =
  | "title"
  | "summary"
  | "date"
  | "dayTipsText"
  | "coverImage";

export interface IItineraryTheme {
  id: number;
  name: string;
}

export interface IItineraryActivity {
  id: number;
  startTime: string;
  title: string;
  activityCategory?: ItineraryActivityCategory | null;
  durationMinutes?: number | null;
  location: string;
  googleMapsUrl?: string | null;
  description: string;
  image: string;
  imagePath?: string | null;
  imageFile?: File | null;
  notes?: string;
}

export interface IItineraryDay {
  id?: number;
  dayNumber: number;
  title: string;
  subtitle?: string;
  date?: string;
  summary?: string;
  description?: string;
  imagePath?: string | null;
  imageFile?: File | null;
  coverImage?: string;
  activities: IItineraryActivity[];
  dayTips?: string[];
  dayTipsText?: string;
}

export interface IItineraryGalleryImage {
  id: number;
  title?: string;
  url: string;
  imagePath?: string;
  caption?: string;
}

export interface IItineraryListItem {
  id: number;
  locationId?: number | null;
  locationName?: string | null;
  itineraryName: string;
  duration: string;
  durationDays?: number;
  durationNights?: number;
  activityCount: number;
  updatedAt?: string;
  description: string;
  coverImagePath?: string | null;
  coverImage: string;
}

export interface ITravelItinerary {
  id: number;
  locationId?: number | null;
  locationName?: string | null;
  itineraryName: string;
  duration: string;
  durationDays?: number;
  durationNights?: number;
  description: string;
  coverImagePath?: string | null;
  coverImage: string;
  suitableFor?: string;
  themes: IItineraryTheme[];
  days: IItineraryDay[];
  featuredImages: IItineraryGalleryImage[];
  travelTips: string[];
  activityCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ICreateItineraryInput {
  title: string;
  locationId?: number | null;
  description: string;
  coverImagePath?: string | null;
  coverImageFile?: File | null;
  suitableFor?: string;
  themeIds?: number[];
  days: IItineraryDay[];
  travelTips?: string[];
}

export interface IItineraryFormData {
  title: string;
  destination?: string | null;
  locationId?: number | null;
  durationDays: number;
  durationNights: number;
  suitableFor?: string;
  description?: string;
  coverImage: string;
  coverImageFile?: File | null;
  coverImagePath?: string | null;
  themes: string[];
  travelTipsText: string;
  days: IItineraryDay[];
}

export interface ActivityModalState {
  open: boolean;
  dayIndex: number;
  activityIndex: number | null;
  time: string;
  title: string;
  activityCategory: ItineraryActivityCategory | null;
  duration: string;
  location: string;
  mapUrl: string;
  description: string;
  notes: string;
  image: string;
  imageFile?: File | null;
  imagePath?: string | null;
}

// ---------------------------------------------------------------------------
// API Request Payloads (POST /itineraries & PUT /itineraries/{itineraryID})
// ---------------------------------------------------------------------------

export interface IItineraryMutationActivityPayload {
  id?: number | null;
  startTime: string;
  title: string;
  activityCategory?: ItineraryActivityCategory | null;
  durationMinutes?: number | null;
  location?: string | null;
  googleMapsUrl?: string | null;
  description?: string | null;
  notes?: string | null;
  imagePath?: string | null;
}

export interface IItineraryMutationDayPayload {
  id?: number | null;
  dayNumber: number;
  title: string;
  subtitle?: string | null;
  summary?: string | null;
  imagePath?: string | null;
  dayTips?: string[];
  activities?: IItineraryMutationActivityPayload[];
}

export interface IItineraryMutationPayload {
  itineraryName: string;
  locationId?: number | null;
  suitableFor?: string | null;
  description?: string | null;
  coverImagePath?: string | null;
  travelTips?: string[];
  themeIds?: number[];
  days?: IItineraryMutationDayPayload[];
}
