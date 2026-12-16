export type ItineraryActivityType =
  | "Ăn uống"
  | "Tham quan"
  | "Thiên nhiên"
  | "Cà phê"
  | "Mua sắm"
  | "Nghỉ ngơi"
  | "Khác";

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
  time: string;
  startTime?: string;
  title: string;
  type?: ItineraryActivityType;
  category?: string;
  activityCategory?: string | null;
  duration: string;
  durationMinutes?: number;
  location: string;
  mapUrl?: string;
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
  itineraryName?: string;
  title: string;
  destination?: string;
  duration: string;
  durationDays?: number;
  durationNights?: number;
  daysCount: number;
  activityCount: number;
  updatedAt?: string;
  description: string;
  coverImagePath?: string | null;
  coverImage: string;
  hasDetailPreview?: boolean;
}

export interface ITravelItinerary {
  id: number;
  locationId?: number | null;
  locationName?: string | null;
  itineraryName?: string;
  title: string;
  destination?: string;
  duration: string;
  durationDays?: number;
  durationNights?: number;
  description: string;
  coverImagePath?: string | null;
  coverImage: string;
  suitableFor?: string;
  themes: string[];
  themeObjects?: IItineraryTheme[];
  days: IItineraryDay[];
  featuredImages: IItineraryGalleryImage[];
  travelTips: string[];
  activityCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ICreateItineraryInput {
  title: string;
  destination?: string;
  locationId?: number | null;
  durationDays?: number;
  durationNights?: number;
  duration?: string;
  description: string;
  coverImage: string;
  coverImagePath?: string | null;
  coverImageFile?: File | null;
  suitableFor?: string;
  themes: string[];
  themeIds?: number[];
  days: IItineraryDay[];
  featuredImages?: IItineraryGalleryImage[];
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
  type: ItineraryActivityType | null;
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
  activityCategory?: string | null;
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
