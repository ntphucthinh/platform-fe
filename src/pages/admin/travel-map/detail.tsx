import { Box, CircularProgress, Typography } from "@mui/material";
import React from "react";
import { LocationDetailHeader } from "@/components/pages/travel-map/detail/locationDetailHeader";
import { LocationDetailHero } from "@/components/pages/travel-map/detail/locationDetailHero";
import { LocationDetailItineraries } from "@/components/pages/travel-map/detail/locationDetailItineraries";
import { LocationDetailMemories } from "@/components/pages/travel-map/detail/locationDetailMemories";
import { LocationDetailMetrics } from "@/components/pages/travel-map/detail/locationDetailMetrics";
import { LocationDetailNotes } from "@/components/pages/travel-map/detail/locationDetailNotes";
import { LocationDetailNotFound } from "@/components/pages/travel-map/detail/locationDetailNotFound";
import { LocationFormDialog } from "@/components/pages/travel-map/locationFormDialog";
import { HeaderTitle } from "@/components/ui/header/headerTitle";
import { LocationStatus } from "@/constants/travelMap";
import { useTravelMapDetailWorkspace } from "@/hooks/travel-map/useTravelMapDetailWorkspace";

export const TravelMapDetailPage: React.FC = () => {
  const {
    handleBack,
    details,
    isLoading,
    error,
    refetch,
    allLocations,
    formDialogOpen,
    setFormDialogOpen,
    handleEditSubmit,
  } = useTravelMapDetailWorkspace();
  if (isLoading) {
    return (
      <Box
        sx={{
          py: 12,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
        }}
      >
        <HeaderTitle>Chi tiết điểm đến</HeaderTitle>
        <CircularProgress size={44} color="primary" />
        <Typography
          variant="body1"
          sx={{ color: "text.secondary", fontWeight: 500 }}
        >
          Đang tải thông tin điểm đến...
        </Typography>
      </Box>
    );
  }

  if (error || !details) {
    return (
      <LocationDetailNotFound
        error={error}
        onBack={handleBack}
        onRetry={refetch}
      />
    );
  }

  const isVisited = details.status === LocationStatus.Visited;
  const displayName = details.locationName || details.name || "";

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2.5, sm: 3.5 },
        pb: { xs: 4, sm: 6 },
      }}
    >
      <HeaderTitle>{displayName}</HeaderTitle>

      {/* 1. Header & Actions */}
      <LocationDetailHeader
        locationName={displayName}
        onBack={handleBack}
        onEdit={() => setFormDialogOpen(true)}
      />

      {/* 2. Hero Banner */}
      <LocationDetailHero details={details} isVisited={isVisited} />

      {/* 3. Metrics Strip */}
      <LocationDetailMetrics details={details} />

      {/* 4. Travel Memories */}
      <LocationDetailMemories details={details} isVisited={isVisited} />

      {/* 5. Related Itineraries */}
      <LocationDetailItineraries details={details} />

      {/* 6. Detailed Location Info & Personal Notes */}
      <LocationDetailNotes details={details} />

      {/* 7. Edit Location Dialog */}
      <LocationFormDialog
        open={formDialogOpen}
        initialData={details}
        existingLocations={allLocations}
        onClose={() => setFormDialogOpen(false)}
        onSubmit={handleEditSubmit}
      />
    </Box>
  );
};
