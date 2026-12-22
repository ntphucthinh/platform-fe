import { useGoogleMapsUrls } from "@/hooks/common/useGoogleMapsUrls";
import type { IItineraryActivity } from "@/types/pages/itineraries/itinerary";
import { buildGoogleMapsRouteUrl, extractCoordinatesFromGoogleMapsUrl } from "@/utils/itineraryUtils";
import { isGoogleMapsShortUrl } from "@/utils/googleMapsUtils";

export function useItineraryRoute(activities: IItineraryActivity[], selectedIds: number[], area?: string | null) {
  const selected = activities.filter((activity) => selectedIds.includes(activity.id));
  const { resolvedUrls, isLoading, hasError, refetch } = useGoogleMapsUrls(selected.map((activity) => activity.googleMapsUrl));
  const hasMissingPin = selected.some((activity) => {
    if (!isGoogleMapsShortUrl(activity.googleMapsUrl)) return false;
    return !extractCoordinatesFromGoogleMapsUrl(resolvedUrls.get(activity.googleMapsUrl!.trim()));
  });
  const resolved = selected.map((activity) => {
    const url = resolvedUrls.get(activity.googleMapsUrl?.trim() || "");
    const coords = extractCoordinatesFromGoogleMapsUrl(url);
    return coords ? { ...activity, googleMapsUrl: url } : activity;
  });
  const error = !isLoading && (hasError || hasMissingPin)
    ? "Không thể xác định vị trí từ link Google Maps. Vui lòng thử lại hoặc dùng link đầy đủ có tọa độ ghim."
    : null;
  const route = buildGoogleMapsRouteUrl(resolved, selectedIds, area);
  return { url: isLoading || error ? null : route.url, validStopsCount: selected.length, isLoading, error, refetch };
}
