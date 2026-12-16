export type HomestayStatus = "Active" | "Maintenance" | "Inactive";

export const PriceUnit = {
  PerRoomPerNight: "night_per_room",
  PerHousePerNight: "night_per_house",
} as const;

export type PriceUnit = (typeof PriceUnit)[keyof typeof PriceUnit];

/**
 * HomestayRoomImage — image metadata associated with a room in homestay_images table.
 */
export interface HomestayRoomImage {
  id: number;
  roomId: number;
  homestayId?: number | null;
  imagePath: string;
  sortOrder: number;
  isCover: boolean;
  createdAt?: string;
  url?: string;
  mediaType?: "image" | "video";
}

/**
 * HomestayRoom — room type belonging to a homestay in homestay_rooms table.
 */
export interface HomestayRoom {
  id: number;
  homestayId: number;
  name: string;
  description: string | null;
  priceAmount: number | null;
  priceUnit: PriceUnit | null;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  /** Resolved public URLs of images for rendering, ordered by sort_order */
  images: string[];
  /** Detailed image records with metadata */
  imageRecords: HomestayRoomImage[];
}

export interface IHomestayItem {
  id: number;
  name: string;
  address: string;
  description: string | null;
  /** Flexible representative price string, e.g. "450.000đ / đêm / phòng" */
  price: string | null;
  /** Google Maps URL, nullable */
  googleMapsUrl: string | null;
  /** Room types belonging to this homestay */
  rooms: HomestayRoom[];
  /** Aggregated or representative images */
  images: string[];
  /** Raw database image records with raw storage path or URL */
  imageRecords?: HomestayRoomImage[];
  mainImage?: string;
  status?: HomestayStatus;
  featured?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IRoomFormImageItem {
  id: string;
  imageId?: number;
  /** Preview URL (blob: URL for newly picked local file, or public URL) */
  url: string;
  /** Raw File object if selected from disk */
  file?: File;
  /** Flag indicating local objectUrl */
  isObjectUrl?: boolean;
  /** Raw storage path or persistent URL if existing */
  imagePath?: string;
  sortOrder: number;
  isCover: boolean;
  mediaType?: "image" | "video";
}

export interface IHomestayRoomFormData {
  id?: number;
  name: string;
  description?: string | null;
  priceAmount?: number | null;
  priceUnit?: PriceUnit | null;
  sortOrder: number;
  images: string[];
  imageItems?: IRoomFormImageItem[];
}

export interface IHomestayFormData {
  name: string;
  address: string;
  description?: string | null;
  googleMapsUrl?: string | null;
  rooms: IHomestayRoomFormData[];
}

export interface IHomestayMutationImagePayload {
  id?: number;
  imagePath: string;
  sortOrder: number;
  isCover: boolean;
}

export interface IHomestayMutationRoomPayload {
  id?: number;
  name: string;
  description: string | null;
  priceAmount: number | null;
  priceUnit: PriceUnit | null;
  sortOrder: number;
  images: IHomestayMutationImagePayload[];
}

export interface IHomestayMutationPayload {
  name: string;
  address: string;
  description: string | null;
  googleMapsUrl: string | null;
  rooms: IHomestayMutationRoomPayload[];
}

export interface DbHomestayImage {
  id: number;
  roomId?: number;
  homestayId?: number | null;
  imagePath: string;
  sortOrder?: number;
  isCover?: boolean;
  createdAt?: string;
  updatedAt?: string;
  url?: string;
  mediaType?: "image" | "video";
}

export interface DbHomestayRoom {
  id: number;
  name: string;
  description?: string | null;
  homestayId?: number;
  priceAmount?: number | null;
  priceUnit?: string | null;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
  images?: DbHomestayImage[];
  homestayImages?: DbHomestayImage[];
}

export interface DbHomestay {
  id: number;
  name: string;
  address: string;
  location?: string;
  description?: string | null;
  googleMapsUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
  rooms?: DbHomestayRoom[];
  homestayRooms?: DbHomestayRoom[];
  images?: DbHomestayImage[];
  homestayImages?: DbHomestayImage[];
}
