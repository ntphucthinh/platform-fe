import { useCustom } from "@refinedev/core";
import { AppResource } from "@/constants/resources";
import type { IResolvedGoogleMapsUrlsResponse } from "@/types/googleMaps";
import { isGoogleMapsShortUrl } from "@/utils/googleMapsUtils";

export function useGoogleMapsUrls(urls: (string | null | undefined)[]) {
  const shortUrls = [...new Set(urls.filter(isGoogleMapsShortUrl).map((url) => url!.trim()))];
  const params = new URLSearchParams();
  shortUrls.forEach((url) => params.append("urls", url));
  const enabled = shortUrls.length > 0;
  const { query, result } = useCustom<IResolvedGoogleMapsUrlsResponse>({
    url: `${AppResource.GoogleMapsResolve}?${params}`,
    method: "get",
    queryOptions: { enabled, retry: false, staleTime: 5 * 60_000 },
  });
  const resolvedUrls = new Map(
    result?.data?.data?.map((item) => [item.url, item.resolvedUrl] as const) ?? [],
  );
  const isLoading = enabled && (query.isPending || query.isFetching);
  const hasError = enabled && (query.isError || (!isLoading && shortUrls.some((url) => !resolvedUrls.has(url))));
  return { resolvedUrls, isLoading, hasError, refetch: query.refetch };
}
