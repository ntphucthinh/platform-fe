import React, { useMemo, useState } from "react";
import { Box, Typography } from "@mui/material";
import type {
  IItineraryDay,
  ITravelItinerary,
} from "@/types/pages/itineraries/itinerary";
import { DEFAULT_ITINERARY_SUITABLE_FOR } from "@/utils/itineraryFormUtils";
import { canSelectActivityForRoute } from "@/utils/itineraryUtils";
import { useItineraryRoute } from "@/hooks/itineraries/useItineraryRoute";
import { ItineraryHero } from "./itineraryHero";
import { ItineraryInfoPanel } from "./itineraryInfoPanel";
import { ItineraryDayTabs, type ItineraryTabKey } from "./itineraryDayTabs";
import { ItineraryOverview } from "./itineraryOverview";
import { ItineraryTimeline } from "./itineraryTimeline";
import { ItineraryImageGallery } from "./itineraryImageGallery";
import { ItineraryTravelTips } from "./itineraryTravelTips";
import { ItineraryDayRoute } from "./itineraryDayRoute";
import { ItineraryMobileRouteBar } from "./itineraryMobileRouteBar";

export interface ItineraryPreviewContentProps {
  itinerary: ITravelItinerary;
  activeTab: ItineraryTabKey;
  onSelectTab: (tab: ItineraryTabKey) => void;
  variant?: "page" | "dialog";
  tabsRef?: React.RefObject<HTMLDivElement | null>;
  contentRef?: React.RefObject<HTMLDivElement | null>;
}

export const ItineraryPreviewContent: React.FC<ItineraryPreviewContentProps> = ({
  itinerary,
  activeTab,
  onSelectTab,
  variant = "page",
  tabsRef,
  contentRef,
}) => {
  const isDialog = variant === "dialog";
  const [selectedActivityIdsByDay, setSelectedActivityIdsByDay] = useState<Record<number, number[]>>({});
  const days = useMemo(() => itinerary.days ?? [], [itinerary.days]);

  const totalActivities = useMemo(
    () =>
      days.reduce(
        (acc: number, day: IItineraryDay) =>
          acc + (day.activities?.length || 0),
        0,
      ),
    [days],
  );

  const activeDay = useMemo(() => {
    if (activeTab === "overview") return null;
    const match = activeTab.match(/day-(\d+)/);
    if (!match) return null;
    const dayNumber = parseInt(match[1], 10);
    return days.find((d) => d.dayNumber === dayNumber) || null;
  }, [activeTab, days]);

  const selectedActivityIds = activeDay ? selectedActivityIdsByDay[activeDay.dayNumber] ?? [] : [];
  const {
    url: googleMapsRouteUrl,
    validStopsCount,
    isLoading: isRouteLoading,
    error: routeError,
    refetch: refetchRoute,
  } = useItineraryRoute(
    activeDay?.activities ?? [],
    selectedActivityIds,
    itinerary.locationName,
  );

  const toggleRouteActivity = (activityId: number) => {
    if (!activeDay) return;
    setSelectedActivityIdsByDay((previous) => {
      const selected = previous[activeDay.dayNumber] ?? [];
      return {
        ...previous,
        [activeDay.dayNumber]: selected.includes(activityId)
          ? selected.filter((id) => id !== activityId)
          : [...selected, activityId],
      };
    });
  };

  const selectAllRouteActivities = () => {
    if (!activeDay) return;
    const selectableIds = (activeDay.activities ?? [])
      .filter((activity) => canSelectActivityForRoute(activity))
      .map((activity) => activity.id);
    setSelectedActivityIdsByDay((previous) => ({
      ...previous,
      [activeDay.dayNumber]: selectableIds,
    }));
  };

  const clearRouteActivities = () => {
    if (!activeDay) return;
    setSelectedActivityIdsByDay((previous) => ({
      ...previous,
      [activeDay.dayNumber]: [],
    }));
  };

  const hasMobileRouteBar = Boolean(activeDay && validStopsCount > 0);

  const fallbackDaysCount = itinerary.durationDays || (days.length || 1);
  const durationLabel =
    itinerary.duration ||
    `${fallbackDaysCount} ngày ${
      itinerary.durationNights ?? Math.max(0, fallbackDaysCount - 1)
    } đêm`;

  return (
    <>
      {/* Top Banner & Info Section */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "1fr 340px",
            xl: "1fr 360px",
          },
          gap: 3,
          alignItems: "stretch",
        }}
      >
        <ItineraryHero
          coverImage={itinerary.coverImage}
          destination={itinerary.locationName || undefined}
          title={itinerary.itineraryName}
          duration={durationLabel}
          description={itinerary.description}
        />

        <ItineraryInfoPanel
          duration={durationLabel}
          destination={itinerary.locationName || undefined}
          suitableFor={itinerary.suitableFor || DEFAULT_ITINERARY_SUITABLE_FOR}
          totalActivities={totalActivities}
          themes={itinerary.themes.map((theme) => theme.name)}
        />
      </Box>

      {/* Day Navigation Tabs */}
      <Box
        ref={tabsRef}
        sx={{
          position: "sticky",
          top: isDialog ? { xs: 104, lg: 72 } : { xs: 50, sm: 56 },
          zIndex: isDialog ? 15 : (theme) => theme.zIndex.appBar - 1,
          bgcolor: "surface.subtle",
          mx: isDialog
            ? { xs: -2, sm: -3, md: -4 }
            : { xs: -1.25, sm: -1.75, md: -2 },
          px: isDialog
            ? { xs: 2, sm: 3, md: 4 }
            : { xs: 1.25, sm: 1.75, md: 2 },
          pt: { xs: 0.75, sm: 1 },
          pb: { xs: 0.75, sm: 1.25 },
          borderBottom: "1px solid",
          borderColor: "divider",
          boxShadow: "0 2px 4px rgba(0, 0, 0, 0.03)",
        }}
      >
        <ItineraryDayTabs
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          dayCount={days.length}
        />
      </Box>

      {/* Main Content & Supporting Sidebar */}
      <Box
        ref={contentRef}
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "1fr 340px",
            xl: "1fr 360px",
          },
          gap: 3,
          alignItems: "start",
          mt: { xs: 0.5, sm: 0 },
          pb: { xs: hasMobileRouteBar ? 11 : 0, lg: 0 },
        }}
      >
        <Box sx={{ minWidth: 0, width: "100%" }}>
          {activeTab === "overview" ? (
            <ItineraryOverview
              itinerary={itinerary}
              onSelectDay={onSelectTab}
            />
          ) : activeDay ? (
            <ItineraryTimeline day={activeDay} selectedActivityIds={selectedActivityIds} onToggleRouteActivity={toggleRouteActivity} />
          ) : (
            <Typography sx={{ color: "text.secondary", py: 4 }}>
              Không tìm thấy thông tin cho ngày đã chọn.
            </Typography>
          )}
        </Box>

        <Box
          sx={(theme) => ({
            display: "flex",
            flexDirection: "column",
            gap: 3,
            width: "100%",
            position: { xs: "static", lg: "sticky" },
            top: { xs: "auto", lg: isDialog ? 125 : 132 },
            alignSelf: "start",
            zIndex: 10,
            maxHeight: {
              xs: "none",
              lg: isDialog ? "calc(100vh - 145px)" : "calc(100vh - 148px)",
            },
            overflowY: { xs: "visible", lg: "auto" },
            pr: { lg: 0.5 },
            scrollbarWidth: "thin",
            scrollbarColor: `${theme.palette.divider} transparent`,
            "&::-webkit-scrollbar": { width: 4 },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: theme.palette.divider,
              borderRadius: 2,
            },
          })}
        >
          {activeTab === "overview" ? (
            <>
              <ItineraryImageGallery images={itinerary.featuredImages || []} />
              <ItineraryTravelTips tips={itinerary.travelTips || ""} />
            </>
          ) : activeDay ? (
            <ItineraryDayRoute
              day={activeDay}
              googleMapsRouteUrl={googleMapsRouteUrl}
              validStopsCount={validStopsCount}
              isLoading={isRouteLoading}
              error={routeError}
              onRefetch={refetchRoute}
            />
          ) : null}
        </Box>
      </Box>

      {activeDay && (
        <ItineraryMobileRouteBar
          day={activeDay}
          selectedActivityIds={selectedActivityIds}
          googleMapsRouteUrl={googleMapsRouteUrl}
          validStopsCount={validStopsCount}
          isLoading={isRouteLoading}
          error={routeError}
          onRefetch={refetchRoute}
          onToggleRouteActivity={toggleRouteActivity}
          onSelectAllActivities={selectAllRouteActivities}
          onClearActivities={clearRouteActivities}
          variant={variant}
        />
      )}
    </>
  );
};
