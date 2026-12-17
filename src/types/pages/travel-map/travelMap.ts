import type { LocationStatus } from "@/constants/travelMap";
import type { IGlobalCountry } from "@/hooks/common/useGlobalGeo";

export interface ILocationStatusCounts {
  visited: number;
  wishlist: number;
}

export interface ITravelLocationListApiResponse {
  data: ILocation[];
  statusCounts?: ILocationStatusCounts;
  total?: number;
}

export interface ILocationMemorySummary {
  id: number;
  title: string;
  coverImagePath: string;
  coverImage?: string;
  startDate: string;
  endDate: string;
  photoCount: number;
}

export interface ILocationItinerarySummary {
  id: number;
  title: string;
  duration: string;
}

export interface ILocation {
  id: number;
  countryCode: string;
  countryName: string;
  locationName: string;
  latitude: number | null;
  longitude: number | null;
  imagePath?: string | null;
  status: LocationStatus;
  description?: string | null;
  notes?: string | null;
  googleMapsUrl?: string | null;
  visitCount?: number;
  itineraryCount?: number;
  memories?: ILocationMemorySummary[];
  itineraries?: ILocationItinerarySummary[];
}

export interface ILocationPayload {
  countryCode: string;
  countryName: string;
  locationName: string;
  latitude: number | null;
  longitude: number | null;
  imagePath?: string;
  status: LocationStatus;
  description?: string;
  notes?: string;
  googleMapsUrl?: string;
}

export interface ILocationFormData {
  countryCode?: string;
  countryName?: string;
  locationName: string;
  latitude: number | "" | null;
  longitude: number | "" | null;
  coverImage: string;
  imageFile?: File | null;
  imagePath?: string;
  status: LocationStatus | null;
  description?: string;
  notes?: string;
  googleMapsUrl?: string;
}

export interface ILocationFilterState {
  status?: LocationStatus;
  countryCode?: string;
}

export interface ITravelMapSummary {
  totalLocations: number;
  visitedLocations: number;
  wishlistLocations: number;
  completedTripsCount: number;
}

export interface ILocationWithDetails extends ILocation {
  coverImage: string;
  visitCount: number;
  itineraryCount: number;
  latestVisitDate: string | null;
  totalPhotos: number;
  memories: ILocationMemorySummary[];
  itineraries: ILocationItinerarySummary[];
}

export interface ITravelLeafletMapOptions {
  locations: ILocationWithDetails[];
  selectedLocationId: number | null;
  onSelectLocation: (id: number) => void;
  panelOpen: boolean;
  selectedCountryCode?: string | null;
}

export interface ILocationMapPickerOptions {
  country: IGlobalCountry | null;
  latitude: number | "" | null;
  longitude: number | "" | null;
  onLocationSelect: (lat: number, lng: number) => void;
  onLocationWarning?: (msg: string | null) => void;
  existingLocations?: ILocation[];
  currentLocationId?: number;
  initialCoordinates?: { lat: number; lng: number } | null;
}

export interface ILocationDetailPanelOptions {
  location: ILocationWithDetails | null;
  open: boolean;
  onClose: () => void;
  isMobile?: boolean;
}

export interface ITravelMapListOptions {
  locations: ILocationWithDetails[];
  filters?: ILocationFilterState;
}

export type CountryGeometry =
  | {
      type: "Polygon";
      coordinates: [number, number][][];
    }
  | {
      type: "MultiPolygon";
      coordinates: [number, number][][][];
    };
