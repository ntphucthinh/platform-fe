import { useMediaQuery, useTheme } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useBottomSheetDrag } from "@/hooks/travel-map/useBottomSheetDrag";
import type { ILocationDetailPanelOptions } from "@/types/pages/travel-map/travelMap";

export function useLocationDetailPanel({
  location: propLocation,
  open,
  onClose,
  isMobile,
}: ILocationDetailPanelOptions) {
  const theme = useTheme();
  const isMobileQuery = useMediaQuery(theme.breakpoints.down("md"));
  const effectiveIsMobile = isMobile !== undefined ? isMobile : isMobileQuery;
  const prefersReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
  );

  const [prevPropLocation, setPrevPropLocation] = useState(propLocation);
  const [cachedLocation, setCachedLocation] = useState(propLocation);
  if (propLocation !== prevPropLocation) {
    setPrevPropLocation(propLocation);
    if (propLocation) {
      setCachedLocation(propLocation);
    }
  }
  const location = propLocation || cachedLocation;

  const [animStatus, setAnimStatus] = useState<
    "unmounted" | "entering" | "entered" | "exiting"
  >(open && location ? "entered" : "unmounted");

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open && location) {
      setAnimStatus(prefersReducedMotion ? "entered" : "entering");
    } else if (!open && animStatus !== "unmounted") {
      setAnimStatus(prefersReducedMotion ? "unmounted" : "exiting");
    }
  }

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const prevPropLocationIdRef = useRef<number | null>(propLocation?.id ?? null);

  // Hook cử chỉ kéo thả bottom sheet mobile
  const {
    mobileSheetRef,
    backdropRef,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
  } = useBottomSheetDrag({
    effectiveIsMobile,
    prefersReducedMotion,
    open,
    onClose,
  });

  // Scroll to top when location changes while panel is already open
  useEffect(() => {
    if (propLocation?.id && prevPropLocationIdRef.current !== propLocation.id) {
      prevPropLocationIdRef.current = propLocation.id;
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: "instant" });
      }
    }
  }, [propLocation?.id]);

  // Handle async lifecycle transitions (entering -> entered, exiting -> unmounted)
  useEffect(() => {
    if (animStatus === "entering") {
      let rafId2 = 0;
      const rafId1 = requestAnimationFrame(() => {
        rafId2 = requestAnimationFrame(() => {
          setAnimStatus("entered");
        });
      });
      return () => {
        cancelAnimationFrame(rafId1);
        cancelAnimationFrame(rafId2);
      };
    }
    if (animStatus === "exiting") {
      const exitDuration = effectiveIsMobile ? 360 : 320;
      const timer = setTimeout(() => {
        setAnimStatus("unmounted");
      }, exitDuration);
      return () => clearTimeout(timer);
    }
  }, [animStatus, effectiveIsMobile]);

  // Handle Escape key to close panel
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return {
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
  };
}
