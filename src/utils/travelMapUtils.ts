import { Country } from "country-state-city";
import {
  LocationStatus,
  VIETNAM_DEFAULT_CENTER,
  VIETNAM_DEFAULT_ZOOM,
} from "@/constants/travelMap";
import { findCountryByCode } from "@/hooks/common/useGlobalGeo";
import type {
  ILocation,
  ILocationFilterState,
  ILocationFormData,
  ILocationPayload,
  ILocationWithDetails,
  ITravelMapSummary,
} from "@/types/pages/travel-map/travelMap";
import { getPublicImageUrl } from "@/utils/homestayUtils";

/**
 * Dynamically generates Google Maps URL from latitude and longitude.
 */
export const getGoogleMapsUrl = (
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): string | null => {
  if (
    latitude === null ||
    latitude === undefined ||
    longitude === null ||
    longitude === undefined ||
    isNaN(Number(latitude)) ||
    isNaN(Number(longitude))
  ) {
    return null;
  }

  return `https://www.google.com/maps?q=${latitude},${longitude}`;
};

/**
 * Maps/normalizes a travel location to frontend ILocationWithDetails.
 * Ensures id is preserved strictly as a number.
 * Maps associated memories and itineraries returned by detail API.
 */
export function mapApiLocationToItem(raw: ILocation): ILocationWithDetails {
  const status: LocationStatus =
    raw.status === LocationStatus.Wishlist ||
    raw.status?.toLowerCase() === LocationStatus.Wishlist
      ? LocationStatus.Wishlist
      : LocationStatus.Visited;
  const locName = raw.locationName || "";
  const dynamicMapUrl = getGoogleMapsUrl(raw.latitude, raw.longitude);

  const memories = (raw.memories || []).map((memory) => ({
    ...memory,
    coverImage: getPublicImageUrl(memory.coverImagePath),
  }));
  const itineraries = raw.itineraries || [];

  const visitCount = raw.visitCount ?? memories.length;
  const itineraryCount = raw.itineraryCount ?? itineraries.length;
  const latestVisitDate =
    memories.length > 0 ? memories[0].endDate || memories[0].startDate : null;
  const totalPhotos = memories.reduce(
    (sum, memory) => sum + memory.photoCount,
    0,
  );

  return {
    id: raw.id, // Strictly number, not converted to string
    countryCode: raw.countryCode,
    countryName: raw.countryName,
    locationName: locName,
    latitude: raw.latitude ?? null,
    longitude: raw.longitude ?? null,
    coverImage: getPublicImageUrl(raw.imagePath),
    imagePath: raw.imagePath || undefined,
    status,
    description: raw.description || "",
    notes: raw.notes || "",
    googleMapsUrl: raw.googleMapsUrl || dynamicMapUrl || "",
    visitCount,
    itineraryCount,
    latestVisitDate,
    totalPhotos,
    memories,
    itineraries,
  };
}

/**
 * Filters locations by search query, status, and year.
 */
export function filterLocations(
  locations: ILocationWithDetails[],
  filters: ILocationFilterState,
): ILocationWithDetails[] {
  return locations.filter((loc) => {
    // 1. Status filter
    if (filters.status && loc.status !== filters.status) {
      return false;
    }

    // 2. Country Code filter
    if (
      filters.countryCode &&
      loc.countryCode?.toUpperCase() !== filters.countryCode.toUpperCase()
    ) {
      return false;
    }

    return true;
  });
}

/**
 * Lấy tọa độ tâm và mức zoom phù hợp cho quốc gia
 */
export function getCountryCenterAndZoom(iso2?: string | null): {
  center: [number, number];
  zoom: number;
} {
  if (!iso2) {
    return { center: VIETNAM_DEFAULT_CENTER, zoom: VIETNAM_DEFAULT_ZOOM };
  }

  const code = iso2.toUpperCase();
  if (code === "VN") {
    return { center: VIETNAM_DEFAULT_CENTER, zoom: VIETNAM_DEFAULT_ZOOM };
  }

  const countryData = Country.getCountryByCode(code);
  if (countryData?.latitude && countryData?.longitude) {
    const lat = Number(countryData.latitude);
    const lng = Number(countryData.longitude);

    if (!isNaN(lat) && !isNaN(lng)) {
      const microCountries = new Set([
        "SG",
        "HK",
        "MO",
        "VA",
        "MC",
        "MT",
        "BH",
        "LU",
        "AD",
        "LI",
        "SM",
      ]);
      const megaCountries = new Set(["RU", "CA", "US", "CN", "AU", "BR"]);

      let zoom = 6;
      if (microCountries.has(code)) {
        zoom = 11;
      } else if (megaCountries.has(code)) {
        zoom = 4;
      }

      return { center: [lat, lng], zoom };
    }
  }

  return { center: VIETNAM_DEFAULT_CENTER, zoom: VIETNAM_DEFAULT_ZOOM };
}

/**
 * Calculates travel map summary statistics from current locations.
 */
export function getTravelMapSummary(
  locations: ILocationWithDetails[],
): ITravelMapSummary {
  const totalLocations = locations.length;
  const visitedLocations = locations.filter(
    (loc) => loc.status === LocationStatus.Visited,
  ).length;
  const wishlistLocations = locations.filter(
    (loc) => loc.status === LocationStatus.Wishlist,
  ).length;
  const completedTripsCount = locations.reduce(
    (acc, loc) => acc + (loc.visitCount || 0),
    0,
  );

  return {
    totalLocations,
    visitedLocations,
    wishlistLocations,
    completedTripsCount,
  };
}

/**
 * Extracts available visit years from locations.
 */
export function getAvailableVisitYears(
  locations: ILocationWithDetails[],
): number[] {
  const yearsSet = new Set<number>();
  for (const loc of locations) {
    if (loc.latestVisitDate) {
      const y = new Date(loc.latestVisitDate).getFullYear();
      if (!isNaN(y)) yearsSet.add(y);
    }
  }
  return Array.from(yearsSet).sort((a, b) => b - a);
}

/** Extracts the storage path accepted by the travel location API. */
export function extractTravelLocationImagePath(
  pathOrUrl?: string | null,
): string | undefined {
  if (!pathOrUrl || !pathOrUrl.trim()) return undefined;
  const trimmed = pathOrUrl.trim();
  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) return undefined;

  let path = trimmed;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      path = new URL(trimmed).pathname;
    } catch {
      return undefined;
    }
  }

  const match = path.match(/(?:^|\/)travel_location\/([^?#]+)/);
  if (!match) return undefined;

  const relativePath = match[1];
  if (
    relativePath.includes("\\") ||
    relativePath
      .split("/")
      .some((segment) => !segment || segment === "." || segment === "..")
  ) {
    return undefined;
  }

  return `travel_location/${relativePath}`;
}

/**
 * Builds the API payload for creating or updating a travel location.
 * Uses countryCode, countryName, and locationName.
 * Automatically derives dynamic Google Maps URL from latitude and longitude.
 * Always guarantees imagePath is a relative storage path (never full URL).
 */
export function buildTravelLocationPayload(
  formData: ILocationFormData,
  uploadedImagePath?: string,
): ILocationPayload {
  const countryCode = (formData.countryCode || "VN").toUpperCase();

  // Auto-fill countryName from countryCode
  const targetCountry = findCountryByCode(countryCode);
  const countryName = targetCountry?.name || formData.countryName || "";
  const locationName = (formData.locationName || "").trim();

  const lat =
    formData.latitude !== "" &&
    formData.latitude !== null &&
    formData.latitude !== undefined &&
    !isNaN(Number(formData.latitude))
      ? Number(formData.latitude)
      : null;

  const lng =
    formData.longitude !== "" &&
    formData.longitude !== null &&
    formData.longitude !== undefined &&
    !isNaN(Number(formData.longitude))
      ? Number(formData.longitude)
      : null;

  const status: LocationStatus =
    formData.status === LocationStatus.Wishlist ||
    formData.status?.toLowerCase() === LocationStatus.Wishlist
      ? LocationStatus.Wishlist
      : LocationStatus.Visited;

  const imagePath = extractTravelLocationImagePath(
    uploadedImagePath || formData.imagePath,
  );
  const dynamicGoogleMapsUrl = getGoogleMapsUrl(lat, lng);
  const googleMapsUrl =
    formData.googleMapsUrl?.trim() || dynamicGoogleMapsUrl || undefined;

  return {
    countryCode,
    countryName,
    locationName,
    latitude: lat,
    longitude: lng,
    imagePath: imagePath || undefined,
    status,
    description: formData.description?.trim() || undefined,
    notes: formData.notes?.trim() || undefined,
    googleMapsUrl,
  };
}
