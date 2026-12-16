import { useMediaQuery, useTheme } from "@mui/material";
import { useMemo, useState } from "react";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";
import type { ITravelMapListOptions } from "@/types/pages/travel-map/travelMap";

export function useTravelMapListView({
  locations,
  filters,
}: ITravelMapListOptions) {
  const theme = useTheme();
  const { resolveSrc, markFailed, isFallback } = useThemeImageFallback();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "lg"));
  const itemsPerGroup = isMobile ? 4 : isTablet ? 6 : 10;
  const prefersReducedMotion = useMediaQuery(
    "@media (prefers-reduced-motion: reduce)",
  );

  const [currentGroup, setCurrentGroup] = useState(0);
  const [slideDirection, setSlideDirection] = useState<"next" | "prev">("next");

  // Reset to first group when itemsPerGroup changes on viewport breakpoint resize
  const [prevItemsPerGroup, setPrevItemsPerGroup] = useState(itemsPerGroup);
  if (itemsPerGroup !== prevItemsPerGroup) {
    setPrevItemsPerGroup(itemsPerGroup);
    setCurrentGroup(0);
  }

  // Reset to first group when filter state changes
  const filterKey = filters
    ? `${filters.countryCode ?? ""}_${filters.status ?? ""}`
    : "";
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setCurrentGroup(0);
  }

  // If a new location is prepended to the top of the list, reset to group 0 to view it
  const firstLocationId = locations[0]?.id || "";
  const [prevFirstLocId, setPrevFirstLocId] = useState(firstLocationId);
  if (firstLocationId !== prevFirstLocId) {
    setPrevFirstLocId(firstLocationId);
    setCurrentGroup(0);
  }

  const totalLocations = locations.length;
  const totalGroups = Math.max(1, Math.ceil(totalLocations / itemsPerGroup));

  // Auto-clamp currentGroup if items are deleted or filtered
  if (currentGroup >= totalGroups) {
    setCurrentGroup(Math.max(0, totalGroups - 1));
  }

  // Calculate slice indices for the current group
  const startIndex = currentGroup * itemsPerGroup;
  const endIndex = Math.min(startIndex + itemsPerGroup, totalLocations);
  const visibleLocations = useMemo(() => {
    return locations.slice(startIndex, endIndex);
  }, [locations, startIndex, endIndex]);

  const handleGoToGroup = (targetGroup: number) => {
    if (targetGroup === currentGroup) return;
    setSlideDirection(targetGroup > currentGroup ? "next" : "prev");
    setCurrentGroup(targetGroup);
  };

  return {
    resolveSrc,
    markFailed,
    isFallback,
    itemsPerGroup,
    prefersReducedMotion,
    currentGroup,
    slideDirection,
    totalLocations,
    visibleLocations,
    handleGoToGroup,
  };
}
