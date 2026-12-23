import { useGoogleMapsUrls } from "@/hooks/common/useGoogleMapsUrls";
import type { IItineraryActivity } from "@/types/pages/itineraries/itinerary";
import { buildGoogleMapsRouteUrl, extractCoordinatesFromGoogleMapsUrl, extractGoogleMapsSearchQuery } from "@/utils/itineraryUtils";
import { isGoogleMapsShortUrl } from "@/utils/googleMapsUtils";

export function useItineraryRoute(activities: IItineraryActivity[], selectedIds: number[], area?: string | null) {
  const selected = activities.filter((activity) => selectedIds.includes(activity.id));
  const { resolvedUrls, isLoading, hasError, refetch } = useGoogleMapsUrls(selected.map((activity) => activity.googleMapsUrl));
  const hasMissingLocation = selected.some((activity) => {
    if (!isGoogleMapsShortUrl(activity.googleMapsUrl)) return false;
    const resolvedUrl = resolvedUrls.get(activity.googleMapsUrl!.trim());
    return !extractCoordinatesFromGoogleMapsUrl(resolvedUrl) && !extractGoogleMapsSearchQuery(resolvedUrl);
  });
  const resolved = selected.map((activity) => {
    const url = resolvedUrls.get(activity.googleMapsUrl?.trim() || "");
    return url ? { ...activity, googleMapsUrl: url } : activity;
  });
  const error = !isLoading && (hasError || hasMissingLocation)
    ? "Không thể xác định vị trí từ link Google Maps. Vui lòng thử lại hoặc dùng link đầy đủ có địa chỉ hoặc tọa độ."
    : null;
  const route = buildGoogleMapsRouteUrl(resolved, selectedIds, area);
  return { url: isLoading || error ? null : route.url, validStopsCount: selected.length, isLoading, error, refetch };
}
