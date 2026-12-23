import { isGoogleMapsShortUrl } from "@/utils/googleMapsUtils";
import { DEFAULT_NO_IMAGE } from "@/constants/homestay";
import { getPublicImageUrl } from "@/utils/homestayUtils";
import type {
  IItineraryActivity,
  IItineraryListItem,
  ITravelItinerary,
} from "@/types/pages/itineraries/itinerary";


/**
 * Trích xuất / parse số phút từ chuỗi thời lượng hoặc số (phục vụ đổ lại vào input dạng số).
 * Ví dụ:
 * - "60" -> "60"
 * - "1 giờ" -> "60"
 * - "1 giờ 10 phút" -> "70"
 * - "1.5 giờ" hoặc "1,5 giờ" -> "90"
 * - "45 phút" -> "45"
 */
export function parseDurationToMinutes(
  durationStr: string | number | undefined,
): string {
  if (durationStr === undefined || durationStr === null || durationStr === "") {
    return "";
  }
  if (typeof durationStr === "number") {
    return durationStr > 0 ? String(durationStr) : "";
  }

  const str = String(durationStr).trim().toLowerCase();
  if (/^\d+$/.test(str)) {
    return str;
  }

  // Trường hợp khoảng thời gian dạng "1–1,5 giờ" hoặc "1-2 giờ"
  const rangeMatch = str.match(
    /(\d+(?:[.,]\d+)?)\s*[-–]\s*(\d+(?:[.,]\d+)?)\s*(?:giờ|h)/,
  );
  if (rangeMatch) {
    const h2 = parseFloat(rangeMatch[2].replace(",", "."));
    if (!isNaN(h2)) {
      return String(Math.round(h2 * 60));
    }
  }

  // Trường hợp dạng "X giờ Y phút" hoặc "X giờ"
  const hourMinMatch = str.match(
    /(\d+(?:[.,]\d+)?)\s*(?:giờ|h)(?:\s*(\d+)\s*(?:phút|p)?)?/,
  );
  if (hourMinMatch) {
    const hours = parseFloat(hourMinMatch[1].replace(",", "."));
    const mins = hourMinMatch[2] ? parseInt(hourMinMatch[2], 10) : 0;
    if (!isNaN(hours)) {
      return String(Math.round(hours * 60 + mins));
    }
  }

  // Trường hợp dạng "Y phút"
  const minMatch = str.match(/(\d+)\s*(?:phút|p)/);
  if (minMatch) {
    return minMatch[1];
  }

  const digits = str.replace(/\D/g, "");
  return digits || "";
}

/**
 * Maps raw backend item from GET /itineraries to frontend IItineraryListItem.
 * Converts backend fields into image URLs used by the UI.
 */
export function mapApiItineraryListItem(
  raw: IItineraryListItem | Record<string, unknown>,
): IItineraryListItem {
  const id = Number(raw.id || 0);
  const itineraryName = (raw.itineraryName as string) || "";
  const locationName = (raw.locationName as string) || "";
  const locationId =
    raw.locationId !== undefined && raw.locationId !== null
      ? Number(raw.locationId)
      : null;

  const durationDays = Number(raw.durationDays || 0);
  const durationNights = Number(raw.durationNights || 0);
  const duration =
    (raw.duration as string) ||
    (durationDays > 0 ? `${durationDays} ngày ${durationNights} đêm` : "");

  const activityCount = Number(raw.activityCount || 0);
  const description = (raw.description as string) || "";
  const coverImagePath = (raw.coverImagePath as string) || null;
  const coverImage = coverImagePath
    ? getPublicImageUrl(coverImagePath)
    : ((raw.coverImage as string) || DEFAULT_NO_IMAGE);

  const updatedAt = (raw.updatedAt as string) || "";

  return {
    id,
    locationId,
    locationName,
    itineraryName,
    duration,
    durationDays,
    durationNights,
    activityCount,
    updatedAt,
    description,
    coverImagePath,
    coverImage,
  };
}

/**
 * Maps raw backend detail from GET /itineraries/{itineraryID} to frontend ITravelItinerary.
 * Handles nested themes, featuredImages, days, and activities.
 */
export function mapApiItineraryDetail(
  raw: ITravelItinerary | Record<string, unknown>,
): ITravelItinerary {
  const id = Number(raw.id || 0);
  const itineraryName = (raw.itineraryName as string) || "";
  const locationName = (raw.locationName as string) || null;
  const locationId =
    raw.locationId !== undefined && raw.locationId !== null
      ? Number(raw.locationId)
      : null;

  const rawDays = Array.isArray(raw.days) ? raw.days : [];
  const durationDays = Number(raw.durationDays || rawDays.length || 1);
  const durationNights =
    raw.durationNights !== undefined && raw.durationNights !== null
      ? Number(raw.durationNights)
      : Math.max(0, durationDays - 1);

  const duration =
    (raw.duration as string) || `${durationDays} ngày ${durationNights} đêm`;
  const suitableFor = (raw.suitableFor as string) || "Cặp đôi, nhóm bạn, gia đình";
  const description = (raw.description as string) || "";
  const coverImagePath = (raw.coverImagePath as string) || null;
  const coverImage = coverImagePath
    ? getPublicImageUrl(coverImagePath)
    : ((raw.coverImage as string) || DEFAULT_NO_IMAGE);

  const travelTips = typeof raw.travelTips === "string" ? raw.travelTips : "";

  const rawThemes = Array.isArray(raw.themes) ? raw.themes : [];
  const themes = rawThemes
    .filter((theme: unknown): theme is { id: number; name: string } =>
      Boolean(theme && typeof theme === "object" && "id" in theme && "name" in theme),
    )
    .map((theme) => ({ id: Number(theme.id), name: String(theme.name) }));

  const rawImages = Array.isArray(raw.featuredImages) ? raw.featuredImages : [];
  const featuredImages = rawImages.map((img: unknown, idx: number) => {
    const item = (img && typeof img === "object" ? img : {}) as Record<string, unknown>;
    const imgId = Number(item.id || idx + 1);
    const imgPath = (item.imagePath as string) || null;
    const url = imgPath
      ? getPublicImageUrl(imgPath)
      : ((item.url as string) || DEFAULT_NO_IMAGE);

    return {
      id: imgId,
      imagePath: imgPath || undefined,
      title: (item.title as string) || `Ảnh ${idx + 1}`,
      url,
      caption: (item.caption as string) || "",
    };
  });

  const days = rawDays.map((d: unknown, dayIdx: number) => {
    const day = (d && typeof d === "object" ? d : {}) as Record<string, unknown>;
    const dayNum = Number(day.dayNumber || dayIdx + 1);
    const dayId =
      day.id !== undefined && day.id !== null ? Number(day.id) : dayNum;
    const dayImagePath = (day.imagePath as string) || null;
    const dayTips = typeof day.dayTips === "string" ? day.dayTips : "";

    const rawActivities = Array.isArray(day.activities) ? day.activities : [];
    const activities = rawActivities.map((a: unknown, actIdx: number) => {
      const act = (a && typeof a === "object" ? a : {}) as Record<string, unknown>;
      const actId =
        act.id !== undefined && act.id !== null ? Number(act.id) : actIdx + 1;
      const startTime =
        typeof act.startTime === "string" && act.startTime.trim()
          ? act.startTime
          : null;
      const actTitle = (act.title as string) || "";

      const location = (act.location as string) || "";
      const googleMapsUrl = (act.googleMapsUrl as string) || "";
      const actDesc = (act.description as string) || "";
      const actImagePath = (act.imagePath as string) || null;
      const actImage = actImagePath
        ? getPublicImageUrl(actImagePath)
        : ((act.image as string) || DEFAULT_NO_IMAGE);

      return {
        id: actId,
        startTime,
        sortOrder: Number(act.sortOrder ?? actIdx),
        title: actTitle,
        location,
        googleMapsUrl,
        description: actDesc,
        imagePath: actImagePath,
        image: actImage,
      };
    });

    return {
      id: dayId,
      dayNumber: dayNum,
      title: (day.title as string) || `Ngày ${dayNum}`,
      subtitle: (day.subtitle as string) || undefined,
      date: (day.date as string) || undefined,
      summary: (day.summary as string) || undefined,
      imagePath: dayImagePath,
      coverImage: dayImagePath
        ? getPublicImageUrl(dayImagePath)
        : ((day.coverImage as string) || ""),
      dayTips,
      dayTipsText: dayTips,
      activities: activities.sort((a, b) => a.sortOrder - b.sortOrder),
    };
  });

  const activityCount =
    raw.activityCount !== undefined && raw.activityCount !== null
      ? Number(raw.activityCount)
      : days.reduce((acc, d) => acc + d.activities.length, 0);

  return {
    id,
    locationId,
    locationName,
    itineraryName,
    duration,
    durationDays,
    durationNights,
    description,
    coverImagePath,
    coverImage,
    suitableFor,
    themes,
    days,
    featuredImages,
    travelTips,
    activityCount,
    createdAt: (raw.createdAt as string) || undefined,
    updatedAt: (raw.updatedAt as string) || undefined,
  };
}

/**
 * Trích xuất tọa độ (lat, lng) từ URL đầy đủ của Google Maps.
 * Ưu tiên tọa độ pin chính xác (!3d...!4d...), sau đó đến query param query/q.
 */
export function extractCoordinatesFromGoogleMapsUrl(
  url?: string | null,
): { lat: number; lng: number } | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  const pinMatches = [...trimmed.matchAll(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/g)];
  if (pinMatches.length > 0) {
    const lastMatch = pinMatches[pinMatches.length - 1];
    const lat = Number(lastMatch[1]);
    const lng = Number(lastMatch[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return { lat, lng };
    }
  }

  try {
    const parsedUrl = new URL(trimmed);
    for (const key of ["query", "q"]) {
      const parts = parsedUrl.searchParams.get(key)?.split(",");
      if (parts?.length === 2 && parts.every((part) => part.trim())) {
        const [lat, lng] = parts.map(Number);
        if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
          return { lat, lng };
        }
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function extractGoogleMapsSearchQuery(url?: string | null): string | null {
  if (!url) return null;
  try {
    const parsedUrl = new URL(url);
    const query = parsedUrl.searchParams.get("q") || parsedUrl.searchParams.get("query");
    return query?.trim() || null;
  } catch {
    return null;
  }
}

function normalizeForMatch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .trim();
}

/**
 * Xác định điểm dừng Google Maps Directions theo thứ tự ưu tiên:
 * 1. Tọa độ trích xuất trực tiếp từ googleMapsUrl dạng link dài
 * 2. Địa chỉ text kèm ngữ cảnh điểm đến của lịch trình (tránh lạc sang tỉnh khác)
 */
export function resolveActivityRoutePoint(
  activity: IItineraryActivity,
  itineraryLocationName?: string | null,
): string | null {
  const parsedCoords = extractCoordinatesFromGoogleMapsUrl(
    activity.googleMapsUrl,
  );
  if (parsedCoords) {
    return `${parsedCoords.lat},${parsedCoords.lng}`;
  }

  const mapQuery = extractGoogleMapsSearchQuery(activity.googleMapsUrl);
  if (mapQuery) return mapQuery;

  const trimmedLocation = activity.location?.trim();
  if (!trimmedLocation) return null;

  const trimmedArea = itineraryLocationName?.trim();
  if (
    trimmedArea &&
    !normalizeForMatch(trimmedLocation).includes(normalizeForMatch(trimmedArea))
  ) {
    return `${trimmedLocation}, ${trimmedArea}`;
  }

  return trimmedLocation;
}

export function canSelectActivityForRoute(
  activity: IItineraryActivity,
): boolean {
  if (!activity.googleMapsUrl?.trim()) return false;
  return isGoogleMapsShortUrl(activity.googleMapsUrl) || Boolean(resolveActivityRoutePoint(activity));
}

export function buildGoogleMapsRouteUrl(
  activities: readonly IItineraryActivity[],
  selectedActivityIds: readonly number[],
  itineraryLocationName?: string | null,
): { url: string | null; validStopsCount: number } {
  const sortedActivities = [...activities].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );

  const routePoints = sortedActivities
    .filter((act) => selectedActivityIds.includes(act.id))
    .map((act) => resolveActivityRoutePoint(act, itineraryLocationName))
    .filter((point): point is string => Boolean(point));

  if (routePoints.length < 2) {
    return { url: null, validStopsCount: routePoints.length };
  }

  const origin = encodeURIComponent(routePoints[0]);
  const destination = encodeURIComponent(routePoints[routePoints.length - 1]);
  const waypoints = routePoints
    .slice(1, -1)
    .map((point) => encodeURIComponent(point))
    .join("|");

  const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${
    waypoints ? `&waypoints=${waypoints}` : ""
  }`;

  return { url, validStopsCount: routePoints.length };
}
