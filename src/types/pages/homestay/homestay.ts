export enum PriceUnit {
  PerRoomPerNight = "night_per_room",
  PerHousePerNight = "night_per_house",
}

/**
 * HomestayRoomImage — image metadata associated with a room in homestay_images table.
 */
export interface HomestayRoomImage {
  id: number;
  roomId: number;
  imagePath: string;
  sortOrder: number;
  isCover: boolean;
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
  imageRecords: HomestayRoomImage[];
}

export interface IHomestayItem {
  id: number;
  name: string;
  address: string;
  description: string | null;
  googleMapsUrl: string | null;
  rooms: HomestayRoom[];
}

export interface IRoomFormImageItem {
  id: string;
  imageId?: number;
  /** Preview URL (blob: URL for newly picked local file, or public URL) */
  url: string;
  /** Raw File object if selected from disk */
  file?: File;
  /** Raw storage path or persistent URL if existing */
  imagePath?: string;
  sortOrder: number;
  isCover: boolean;
}

export interface IHomestayRoomFormData {
  id?: number;
  name: string;
  description?: string | null;
  priceAmount?: number | null;
  priceUnit?: PriceUnit | null;
  sortOrder: number;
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

export interface IHomestayApiRoom {
  id: number;
  homestayId: number;
  name: string;
  description?: string | null;
  priceAmount?: number | null;
  priceUnit?: PriceUnit | null;
  sortOrder: number;
  homestayImages: HomestayRoomImage[];
}

export interface IHomestayApiItem {
  id: number;
  name: string;
  address: string;
  description?: string | null;
  googleMapsUrl?: string | null;
  homestayRooms: IHomestayApiRoom[];
}
