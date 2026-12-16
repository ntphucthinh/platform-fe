import { useState, useRef, useEffect, useCallback } from "react";

export interface UseThumbnailStripAutoScrollOptions {
  activeIndex: number;
  enabled?: boolean;
}

/**
 * Keeps the active thumbnail centered inside a horizontal scrollable thumbnail strip.
 */
export function useThumbnailStripAutoScroll({
  activeIndex,
  enabled = true,
}: UseThumbnailStripAutoScrollOptions) {
  const thumbnailScrollRef = useRef<HTMLDivElement | null>(null);
  const thumbnailRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!enabled) return;
    const activeEl = thumbnailRefs.current[activeIndex];
    const container = thumbnailScrollRef.current;
    if (activeEl && container) {
      const scrollLeft =
        activeEl.offsetLeft - container.offsetWidth / 2 + activeEl.offsetWidth / 2;
      container.scrollTo({
        left: Math.max(0, scrollLeft),
        behavior: "smooth",
      });
    }
  }, [activeIndex, enabled]);

  const scrollStrip = useCallback((direction: "left" | "right", amount = 260) => {
    if (!thumbnailScrollRef.current) return;
    thumbnailScrollRef.current.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  }, []);

  return {
    thumbnailScrollRef,
    thumbnailRefs,
    scrollStrip,
  };
}

export interface UseGalleryDragSwipeOptions {
  enabled: boolean;
  currentIndex: number;
  totalItems: number;
  onSelectIndex: (index: number) => void;
}

/**
 * Encapsulates touch swipe and desktop mouse drag slider behavior with edge resistance.
 */
export function useGalleryDragSwipe({
  enabled,
  currentIndex,
  totalItems,
  onSelectIndex,
}: UseGalleryDragSwipeOptions) {
  const dragStartX = useRef<number | null>(null);
  const dragStartY = useRef<number | null>(null);
  const hasDraggedRef = useRef(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isMouseDown, setIsMouseDown] = useState(false);

  const computeEffectiveOffset = (diffX: number) => {
    if (currentIndex === 0 && diffX > 0) return diffX * 0.25;
    if (currentIndex === totalItems - 1 && diffX < 0) return diffX * 0.25;
    return diffX;
  };

  const commitSwipe = () => {
    if (dragOffset < -40 && currentIndex < totalItems - 1) {
      onSelectIndex(currentIndex + 1);
    } else if (dragOffset > 40 && currentIndex > 0) {
      onSelectIndex(currentIndex - 1);
    }
    dragStartX.current = null;
    dragStartY.current = null;
    setDragOffset(0);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    hasDraggedRef.current = false;
    if (!enabled || e.touches.length !== 1) return;
    dragStartX.current = e.touches[0].clientX;
    dragStartY.current = e.touches[0].clientY;
    setDragOffset(0);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (
      !enabled ||
      dragStartX.current === null ||
      dragStartY.current === null ||
      e.touches.length !== 1
    ) {
      return;
    }
    const diffX = e.touches[0].clientX - dragStartX.current;
    const diffY = e.touches[0].clientY - dragStartY.current;

    if (Math.abs(diffX) > 6 || Math.abs(diffY) > 6) {
      hasDraggedRef.current = true;
    }
    if (Math.abs(diffX) > Math.abs(diffY)) {
      setDragOffset(computeEffectiveOffset(diffX));
    }
  };

  const handleTouchEnd = () => {
    if (!enabled || dragStartX.current === null) return;
    commitSwipe();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    hasDraggedRef.current = false;
    if (!enabled) return;
    dragStartX.current = e.clientX;
    dragStartY.current = e.clientY;
    setIsMouseDown(true);
    setDragOffset(0);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (
      !enabled ||
      !isMouseDown ||
      dragStartX.current === null ||
      dragStartY.current === null
    ) {
      return;
    }
    const diffX = e.clientX - dragStartX.current;
    const diffY = e.clientY - dragStartY.current;

    if (Math.abs(diffX) > 6 || Math.abs(diffY) > 6) {
      hasDraggedRef.current = true;
    }
    if (Math.abs(diffX) > Math.abs(diffY)) {
      setDragOffset(computeEffectiveOffset(diffX));
    }
  };

  const handleMouseUp = () => {
    if (!enabled || !isMouseDown || dragStartX.current === null) return;
    commitSwipe();
    setIsMouseDown(false);
  };

  const handleMouseLeave = () => {
    if (isMouseDown) {
      handleMouseUp();
    }
  };

  return {
    dragOffset,
    isMouseDown,
    hasDraggedRef,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleMouseLeave,
  };
}
