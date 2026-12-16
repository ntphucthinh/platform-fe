import { Country } from "country-state-city";
import {
  LocationStatus,
  VIETNAM_DEFAULT_CENTER,
  VIETNAM_DEFAULT_ZOOM,
} from "@/constants/travelMap";
import { findCountryByCode } from "@/hooks/common/useGlobalGeo";
import type { ITravelItinerary } from "@/types/pages/itineraries/itinerary";
import type {
  ILocation,
  ILocationFilterState,
  ILocationFormData,
  ILocationPayload,
  ILocationWithDetails,
  ITravelMapSummary,
} from "@/types/pages/travel-map/travelMap";
import type {
  ITravelMemory,
  ITravelMemoryDay,
} from "@/types/pages/travel-memories/travelMemory";
import { getPublicImageUrl } from "@/utils/homestayUtils";
import { countTotalPhotos } from "@/utils/travelMemoryUtils";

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

  // Map memories list
  const memories: ITravelMemory[] = Array.isArray(raw.memories)
    ? raw.memories.map((mem) => {
        const rawCover = mem.coverImage || mem.coverImagePath || "";
        const coverImage = rawCover ? getPublicImageUrl(rawCover) : "";
        const rawPhotoCount =
          typeof mem.photoCount === "number"
            ? mem.photoCount
            : typeof mem.totalPhotos === "number"
            ? mem.totalPhotos
            : 0;

        const days: ITravelMemoryDay[] =
          Array.isArray(mem.days) && mem.days.length > 0
            ? mem.days
            : rawPhotoCount > 0
            ? [
                {
                  date: mem.startDate || "",
                  photos: Array.from({ length: rawPhotoCount }, (_, idx) => ({
                    id: idx + 1,
                  })),
                },
              ]
            : [];

        return {
          id: mem.id,
          locationId: mem.locationId ?? raw.id,
          locationName: mem.locationName ?? locName,
          location: mem.location,
          title: mem.title || "",
          destination: mem.destination || locName,
          countryCode: mem.countryCode || raw.countryCode,
          startDate: mem.startDate || "",
          endDate: mem.endDate || "",
          description: mem.description ?? null,
          coverImagePath: mem.coverImagePath || undefined,
          coverImage,
          photoCount: rawPhotoCount || countTotalPhotos(days),
          totalPhotos: rawPhotoCount || countTotalPhotos(days),
          days,
        };
      })
    : [];

  // Map itineraries list
  const itineraries: ITravelItinerary[] = Array.isArray(raw.itineraries)
    ? raw.itineraries.map((it) => {
        const title = it.title || it.itineraryName || "";
        const rawCover = it.coverImage || it.coverImagePath || "";
        const coverImage = rawCover ? getPublicImageUrl(rawCover) : "";
        const duration =
          it.duration ||
          (typeof it.durationDays === "number"
            ? `${it.durationDays} ngày`
            : "");

        return {
          id: it.id,
          locationId: it.locationId ?? raw.id,
          locationName: it.locationName ?? locName,
          title,
          destination: it.destination || locName,
          duration,
          durationDays: it.durationDays,
          durationNights: it.durationNights,
          description: it.description || "",
          coverImagePath: it.coverImagePath ?? null,
          coverImage,
          themes: it.themes || [],
          days: it.days || [],
          featuredImages: it.featuredImages || [],
          travelTips: it.travelTips || [],
        };
      })
    : [];

  const visitCount =
    typeof raw.visitCount === "number" && raw.visitCount > 0
      ? raw.visitCount
      : memories.length;

  const itineraryCount =
    typeof raw.itineraryCount === "number" && raw.itineraryCount > 0
      ? raw.itineraryCount
      : itineraries.length;

  const latestVisitDate =
    raw.latestVisitDate ||
    (memories.length > 0
      ? memories[0].endDate || memories[0].startDate || null
      : null);

  const totalPhotos =
    typeof raw.totalPhotos === "number"
      ? raw.totalPhotos
      : memories.reduce(
          (sum, m) =>
            sum +
            (typeof m.photoCount === "number"
              ? m.photoCount
              : countTotalPhotos(m.days)),
          0,
        );

  return {
    id: raw.id, // Strictly number, not converted to string
    countryCode: raw.countryCode,
    countryName: raw.countryName,
    locationName: locName,
    name: locName,
    address: raw.countryName ? `${locName}, ${raw.countryName}` : locName,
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

/**
 * Extracts clean relative storage path from any URL or path string.
 * Strips Cloudinary origin/folder prefix, local absolute leading slashes, etc.
 * Example:
 *  - "https://res.cloudinary.com/aapohgop/image/upload/dev/travel_location/550e...png" -> "travel_location/550e...png"
 *  - "travel_location/550e...png" -> "travel_location/550e...png"
 *  - "/images/locations/tokyo.jpg" -> "images/locations/tokyo.jpg"
 */
export function extractRelativeImagePath(
  pathOrUrl?: string | null,
): string | undefined {
  if (!pathOrUrl || !pathOrUrl.trim()) return undefined;
  const trimmed = pathOrUrl.trim();

  // If local base64 or blob, not a remote path
  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return undefined;
  }

  // 1. Cloudinary upload URL pattern
  // Matches: https://res.cloudinary.com/<cloudName>/image/upload/(transforms/)?(v\d+/)?(env/)?(actual_path)
  const cloudinaryUploadIndex = trimmed.indexOf("/image/upload/");
  if (cloudinaryUploadIndex !== -1) {
    const afterUpload = trimmed.substring(
      cloudinaryUploadIndex + "/image/upload/".length,
    );
    // Strip transforms (e.g. c_scale,w_500/), version (e.g. v1234567890/), and env prefix (dev/|prod/|production/|staging/|stg/|test/)
    const pathWithoutEnv = afterUpload
      .replace(/^(?:[a-z]_[^/]+\/)+/i, "") // e.g. w_500,f_auto/
      .replace(/^v\d+\//, "") // e.g. v1689234123/
      .replace(/^(?:dev|prod|production|staging|stg|test)\//i, ""); // e.g. dev/ or stg/

    return pathWithoutEnv.replace(/^\/+/, "");
  }

  // 2. Generic HTTP URL with known resource folders
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const url = new URL(trimmed);
      const match = url.pathname.match(
        /\/(travel_location\/.+|homestays\/.+|images\/.+)/i,
      );
      if (match && match[1]) {
        return match[1];
      }
    } catch {
      // ignore
    }
  }

  // 3. Relative path (strip leading slash)
  return trimmed.replace(/^\/+/, "");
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

  let rawPath: string | undefined = undefined;

  if (uploadedImagePath) {
    rawPath = uploadedImagePath;
  } else if (formData.imagePath !== undefined && formData.imagePath !== null) {
    rawPath = formData.imagePath.trim() ? formData.imagePath.trim() : undefined;
  } else if (
    formData.coverImage &&
    !formData.coverImage.startsWith("data:") &&
    !formData.coverImage.startsWith("blob:")
  ) {
    rawPath = formData.coverImage.trim();
  }

  const imagePath = extractRelativeImagePath(rawPath);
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
