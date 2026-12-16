import { Box, Divider, Portal } from "@mui/material";
import React from "react";
import { LocationPanelHero } from "@/components/pages/travel-map/detail-panel/locationPanelHero";
import { LocationPanelInfo } from "@/components/pages/travel-map/detail-panel/locationPanelInfo";
import { LocationPanelItineraries } from "@/components/pages/travel-map/detail-panel/locationPanelItineraries";
import { LocationPanelMemories } from "@/components/pages/travel-map/detail-panel/locationPanelMemories";
import { LocationStatus } from "@/constants/travelMap";
import { useLocationDetailPanel } from "@/hooks/travel-map/useLocationDetailPanel";
import type {
  ILocationDetailPanelOptions,
  ILocationWithDetails,
} from "@/types/pages/travel-map/travelMap";

interface LocationDetailPanelProps extends ILocationDetailPanelOptions {
  onEdit: (location: ILocationWithDetails) => void;
  onDelete: (id: number, name: string) => void;
  variant?: "side" | "inline";
}

export const LocationDetailPanel: React.FC<LocationDetailPanelProps> = ({
  location: propLocation,
  open,
  onClose,
  onEdit,
  onDelete,
  isMobile,
  variant = "side",
}) => {
  const {
    theme,
    effectiveIsMobile,
    prefersReducedMotion,
    location,
    animStatus,
    scrollContainerRef,
    mobileSheetRef,
    backdropRef,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
  } = useLocationDetailPanel({
    location: propLocation,
    open,
    onClose,
    isMobile,
  });

  if (animStatus === "unmounted" || !location) {
    return null;
  }

  const isEntered = animStatus === "entered";
  const isVisited = location.status === LocationStatus.Visited;

  const panelContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        maxHeight: "100%",
        minHeight: 0,
        position: "relative",
        overflow: "hidden",
        animation: prefersReducedMotion
          ? "none"
          : "panelContentFadeIn 220ms cubic-bezier(0.22, 1, 0.36, 1)",
        "@keyframes panelContentFadeIn": {
          "0%": {
            opacity: 0.5,
          },
          "100%": {
            opacity: 1,
          },
        },
      }}
    >
      {/* Top Header Image & Controls */}
      <LocationPanelHero
        location={location}
        effectiveIsMobile={effectiveIsMobile}
        variant={variant}
        onClose={onClose}
        onEdit={onEdit}
        onDelete={onDelete}
        handleDragStart={handleDragStart}
        handleDragMove={handleDragMove}
        handleDragEnd={handleDragEnd}
      />

      {/* Scrollable Content Body */}
      <Box
        ref={scrollContainerRef}
        sx={{
          p: { xs: 2, sm: 2.5 },
          flex: "1 1 auto",
          minHeight: 0,
          overflowY: "auto",
          overflowX: "hidden",
          WebkitOverflowScrolling: "touch",
          overscrollBehaviorY: "contain",
          touchAction: "pan-y",
          display: "flex",
          flexDirection: "column",
          gap: 2.5,
          pb: "calc(32px + env(safe-area-inset-bottom, 20px))",
          "&::-webkit-scrollbar": {
            width: "6px",
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "transparent",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: theme.palette.divider,
            borderRadius: "4px",
          },
          "&::-webkit-scrollbar-thumb:hover": {
            backgroundColor: theme.palette.text.disabled,
          },
          scrollbarWidth: "thin",
          scrollbarColor: `${theme.palette.divider} transparent`,
        }}
      >
        {/* Title, Address, Coordinates, Metrics, Description */}
        <LocationPanelInfo location={location} />

        <Divider sx={{ my: 0.5 }} />

        {/* Travel Memories */}
        <LocationPanelMemories location={location} isVisited={isVisited} />

        {/* Itineraries */}
        <LocationPanelItineraries location={location} />
      </Box>
    </Box>
  );

  if (effectiveIsMobile) {
    return (
      <Portal>
        {/* Backdrop */}
        <Box
          ref={backdropRef}
          onClick={onClose}
          aria-hidden="true"
          sx={{
            position: "fixed",
            inset: 0,
            bgcolor: "rgba(15, 23, 42, 0.45)",
            backdropFilter: "blur(2px)",
            zIndex: 1200,
            opacity: isEntered ? 1 : 0,
            transition: prefersReducedMotion
              ? "none"
              : "opacity 350ms cubic-bezier(0.22, 1, 0.36, 1)",
            pointerEvents: isEntered ? "auto" : "none",
          }}
        />

        {/* Bottom Sheet */}
        <Box
          ref={mobileSheetRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Chi tiết địa điểm ${
            location.locationName || location.name
          }`}
          sx={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 1201,
            height: "calc(100dvh - 44px - env(safe-area-inset-top, 0px))",
            maxHeight: "calc(100dvh - 44px - env(safe-area-inset-top, 0px))",
            "@supports not (height: 100dvh)": {
              height: "calc(100vh - 44px)",
              maxHeight: "calc(100vh - 44px)",
            },
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            borderTopLeftRadius: "20px",
            borderTopRightRadius: "20px",
            overflow: "hidden",
            bgcolor: "background.paper",
            boxShadow: "0 -8px 32px rgba(0,0,0,0.18)",
            transform: isEntered ? "translateY(0)" : "translateY(40px)",
            opacity: isEntered ? 1 : 0,
            transition: prefersReducedMotion
              ? "none"
              : `transform 380ms cubic-bezier(0.22, 1, 0.36, 1),
                 opacity 380ms cubic-bezier(0.22, 1, 0.36, 1)`,
            pointerEvents: isEntered ? "auto" : "none",
          }}
        >
          {panelContent}
        </Box>
      </Portal>
    );
  }

  // Desktop Inline Panel (Bottom Sheet style within list panel area)
  if (variant === "inline") {
    return (
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 10,
          bgcolor: "background.paper",
          borderRadius: "16px",
          border: "1px solid",
          borderColor: "divider",
          overflow: "hidden",
          boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column",
          transform: isEntered ? "translateY(0)" : "translateY(40px)",
          opacity: isEntered ? 1 : 0,
          transition: prefersReducedMotion
            ? "none"
            : `transform 340ms cubic-bezier(0.22, 1, 0.36, 1),
               opacity 340ms cubic-bezier(0.22, 1, 0.36, 1)`,
          pointerEvents: isEntered ? "auto" : "none",
        }}
      >
        {panelContent}
      </Box>
    );
  }

  // Desktop Side Panel (30% width on desktop matching 7:3 ratio with map)
  return (
    <Box
      sx={{
        width: isEntered ? { md: "calc(30% - 6px)" } : 0,
        flex: isEntered ? { md: "0 0 calc(30% - 6px)" } : "0 0 0px",
        marginLeft: (t) => (isEntered ? 0 : `-${t.spacing(2.5)}`),
        opacity: isEntered ? 1 : 0,
        transition: prefersReducedMotion
          ? "none"
          : `width 320ms cubic-bezier(0.22, 1, 0.36, 1),
             flex 320ms cubic-bezier(0.22, 1, 0.36, 1),
             margin-left 320ms cubic-bezier(0.22, 1, 0.36, 1),
             opacity 320ms cubic-bezier(0.22, 1, 0.36, 1)`,
        overflow: "hidden",
        flexShrink: 0,
        height: "100%",
        maxHeight: "100%",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        pointerEvents: isEntered ? "auto" : "none",
      }}
    >
      <Box
        sx={{
          width: "100%",
          minWidth: { md: 280 },
          height: "100%",
          maxHeight: "100%",
          minHeight: 0,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          bgcolor: "background.paper",
          borderRadius: "16px",
          border: "1px solid",
          borderColor: "divider",
          overflow: "hidden",
          boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
          transform: isEntered ? "translateX(0)" : "translateX(24px)",
          opacity: isEntered ? 1 : 0,
          transition: prefersReducedMotion
            ? "none"
            : `transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
               opacity 320ms cubic-bezier(0.22, 1, 0.36, 1)`,
        }}
      >
        {panelContent}
      </Box>
    </Box>
  );
};
