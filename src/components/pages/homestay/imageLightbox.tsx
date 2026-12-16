import React, { useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { Box, IconButton, Typography, Tooltip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { isVideoMedia } from "@/constants/homestay";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";
import { useThumbnailStripAutoScroll } from "@/hooks/homestays/useHomestayGallery";

export interface ImageLightboxProps {
  isOpen: boolean;
  images: string[];
  currentIndex: number;
  title: string;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  isOpen,
  images,
  currentIndex,
  title,
  onClose,
  onNavigate,
  triggerRef,
}) => {
  const { defaultNoImage, resolveSrc, markFailed, isFallback } =
    useThemeImageFallback();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchDeltaX = useRef(0);
  const isSwiping = useRef(false);

  const validImages = useMemo(
    () => (images.length > 0 ? images : [defaultNoImage]),
    [images, defaultNoImage],
  );
  const safeIndex =
    currentIndex >= 0 && currentIndex < validImages.length ? currentIndex : 0;
  const currentImage = validImages[safeIndex] || defaultNoImage;
  const hasMultipleImages = validImages.length > 1;

  const { thumbnailScrollRef, thumbnailRefs } = useThumbnailStripAutoScroll({
    activeIndex: safeIndex,
    enabled: isOpen && hasMultipleImages,
  });

  const handlePrev = useCallback(() => {
    if (!hasMultipleImages) return;
    onNavigate(safeIndex === 0 ? validImages.length - 1 : safeIndex - 1);
  }, [hasMultipleImages, safeIndex, validImages.length, onNavigate]);

  const handleNext = useCallback(() => {
    if (!hasMultipleImages) return;
    onNavigate(safeIndex === validImages.length - 1 ? 0 : safeIndex + 1);
  }, [hasMultipleImages, safeIndex, validImages.length, onNavigate]);

  // Lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
    };
  }, [isOpen]);

  // Focus management
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    } else if (triggerRef?.current) {
      triggerRef.current.focus();
    }
  }, [isOpen, triggerRef]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handlePrev, handleNext, onClose]);

  // Preload adjacent images
  useEffect(() => {
    if (!isOpen || validImages.length <= 1) return;
    const nextIdx = (safeIndex + 1) % validImages.length;
    const prevIdx = (safeIndex - 1 + validImages.length) % validImages.length;
    new Image().src = validImages[nextIdx];
    new Image().src = validImages[prevIdx];
  }, [isOpen, safeIndex, validImages]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!hasMultipleImages || e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    touchDeltaX.current = 0;
    isSwiping.current = true;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (
      !isSwiping.current ||
      touchStartX.current === null ||
      touchStartY.current === null ||
      e.touches.length !== 1
    ) {
      return;
    }
    const diffX = e.touches[0].clientX - touchStartX.current;
    const diffY = e.touches[0].clientY - touchStartY.current;
    if (Math.abs(diffX) > Math.abs(diffY)) {
      touchDeltaX.current = diffX;
    }
  };

  const handleTouchEnd = () => {
    if (!isSwiping.current || touchStartX.current === null) return;
    if (touchDeltaX.current < -45) {
      handleNext();
    } else if (touchDeltaX.current > 45) {
      handlePrev();
    }
    touchStartX.current = null;
    touchStartY.current = null;
    touchDeltaX.current = 0;
    isSwiping.current = false;
  };

  if (!isOpen) return null;

  return createPortal(
    <Box
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} - Xem ảnh phóng to`}
      tabIndex={-1}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      sx={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        bgcolor: "rgba(10, 15, 29, 0.94)",
        backdropFilter: "blur(12px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
        outline: "none",
        animation: "fadeIn 0.22s ease-out",
        userSelect: "none",
        touchAction: "pan-y",
        p: { xs: 1.5, sm: 2.5, md: 3 },
        "@keyframes fadeIn": {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
      }}
    >
      {/* 1. Header Bar */}
      <Box
        onClick={(e) => e.stopPropagation()}
        sx={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 10,
          color: "#FFFFFF",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              bgcolor: "rgba(255, 255, 255, 0.15)",
              backdropFilter: "blur(8px)",
              color: "#FFFFFF",
              px: 1.75,
              py: 0.6,
              borderRadius: "20px",
              fontSize: { xs: "0.8125rem", sm: "0.875rem" },
              fontWeight: 700,
              letterSpacing: "0.03em",
              border: "1px solid rgba(255, 255, 255, 0.2)",
            }}
          >
            {safeIndex + 1} / {validImages.length}
          </Box>
          <Typography
            variant="subtitle2"
            sx={{
              display: { xs: "none", sm: "block" },
              color: "rgba(255, 255, 255, 0.8)",
              fontWeight: 600,
              fontSize: "0.9rem",
              maxWidth: { sm: 320, md: 500 },
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </Typography>
        </Box>

        <Tooltip title="Đóng (Escape)">
          <IconButton
            ref={closeButtonRef}
            aria-label="Đóng xem ảnh phóng to"
            onClick={onClose}
            sx={{
              color: "#FFFFFF",
              bgcolor: "rgba(255, 255, 255, 0.12)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              width: { xs: 40, sm: 44 },
              height: { xs: 40, sm: 44 },
              transition: "all 0.2s ease",
              "&:hover": {
                bgcolor: "rgba(239, 68, 68, 0.85)",
                borderColor: "transparent",
                transform: "scale(1.06)",
              },
            }}
          >
            <CloseIcon sx={{ fontSize: { xs: 22, sm: 26 } }} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* 2. Main Image Viewer Area */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          my: { xs: 1, sm: 1.5 },
          overflow: "hidden",
        }}
      >
        {hasMultipleImages && (
          <Tooltip title="Ảnh trước (Mũi tên trái)">
            <IconButton
              aria-label="Ảnh trước"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              sx={{
                position: "absolute",
                left: { xs: 8, sm: 16, md: 24 },
                zIndex: 10,
                color: "#FFFFFF",
                bgcolor: "rgba(15, 23, 42, 0.65)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                width: { xs: 44, sm: 52 },
                height: { xs: 44, sm: 52 },
                boxShadow: "0 8px 24px rgba(0, 0, 0, 0.4)",
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: "rgba(37, 99, 235, 0.85)",
                  borderColor: "transparent",
                  transform: "scale(1.08)",
                },
              }}
            >
              <ChevronLeftIcon sx={{ fontSize: { xs: 28, sm: 36 } }} />
            </IconButton>
          </Tooltip>
        )}

        <Box
          onClick={(e) => e.stopPropagation()}
          sx={{
            maxWidth: { xs: "96vw", sm: "90vw", md: "84vw" },
            maxHeight: {
              xs: "calc(100vh - 160px)",
              sm: "calc(100vh - 180px)",
              md: "calc(100vh - 200px)",
            },
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {isVideoMedia(currentImage) ? (
            <Box
              component="video"
              key={currentImage}
              src={currentImage}
              controls
              autoPlay
              loop
              playsInline
              draggable={false}
              sx={{
                maxWidth: "100%",
                maxHeight: {
                  xs: "calc(100vh - 160px)",
                  sm: "calc(100vh - 180px)",
                  md: "calc(100vh - 200px)",
                },
                objectFit: "contain",
                borderRadius: { xs: "8px", sm: "14px" },
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
              }}
            />
          ) : (
            <Box
              component="img"
              key={currentImage}
              src={resolveSrc(currentImage)}
              alt={`${title} - Ảnh ${safeIndex + 1}`}
              onError={() => markFailed(currentImage)}
              draggable={false}
              sx={{
                maxWidth: "100%",
                maxHeight: {
                  xs: "calc(100vh - 160px)",
                  sm: "calc(100vh - 180px)",
                  md: "calc(100vh - 200px)",
                },
                objectFit: "contain",
                borderRadius: { xs: "8px", sm: "14px" },
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
                transition: "transform 0.25s ease, opacity 0.25s ease",
                animation: "imagePop 0.22s ease-out",
                "@keyframes imagePop": {
                  from: { opacity: 0.8, transform: "scale(0.98)" },
                  to: { opacity: 1, transform: "scale(1)" },
                },
                "@media (prefers-reduced-motion: reduce)": {
                  animation: "none",
                  transition: "none",
                },
              }}
            />
          )}
        </Box>

        {hasMultipleImages && (
          <Tooltip title="Ảnh tiếp theo (Mũi tên phải)">
            <IconButton
              aria-label="Ảnh tiếp theo"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              sx={{
                position: "absolute",
                right: { xs: 8, sm: 16, md: 24 },
                zIndex: 10,
                color: "#FFFFFF",
                bgcolor: "rgba(15, 23, 42, 0.65)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                width: { xs: 44, sm: 52 },
                height: { xs: 44, sm: 52 },
                boxShadow: "0 8px 24px rgba(0, 0, 0, 0.4)",
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: "rgba(37, 99, 235, 0.85)",
                  borderColor: "transparent",
                  transform: "scale(1.08)",
                },
              }}
            >
              <ChevronRightIcon sx={{ fontSize: { xs: 28, sm: 36 } }} />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* 3. Bottom Thumbnail Strip */}
      {hasMultipleImages && (
        <Box
          onClick={(e) => e.stopPropagation()}
          sx={{
            width: "100%",
            maxWidth: { xs: "100%", sm: 680, md: 840 },
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10,
            pt: 0.5,
          }}
        >
          <Box
            ref={thumbnailScrollRef}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.2,
              overflowX: "auto",
              py: 0.75,
              px: 1,
              maxWidth: "100%",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              "&::-webkit-scrollbar": { display: "none" },
            }}
          >
            {validImages.map((imgUrl, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <Box
                  key={imgUrl}
                  ref={(el: HTMLDivElement | null) => {
                    thumbnailRefs.current[idx] = el;
                  }}
                  onClick={() => onNavigate(idx)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Chuyển đến ảnh ${idx + 1}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onNavigate(idx);
                    }
                  }}
                  sx={{
                    width: { xs: 52, sm: 64, md: 72 },
                    height: { xs: 38, sm: 46, md: 50 },
                    flexShrink: 0,
                    borderRadius: "8px",
                    overflow: "hidden",
                    cursor: "pointer",
                    position: "relative",
                    border: "2px solid",
                    borderColor: isSelected
                      ? "#3B82F6"
                      : "rgba(255, 255, 255, 0.2)",
                    boxShadow: isSelected
                      ? "0 0 12px rgba(59, 130, 246, 0.6)"
                      : "none",
                    opacity: isSelected ? 1 : 0.5,
                    transform: isSelected ? "scale(1.08)" : "scale(1)",
                    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                    "&:hover": {
                      opacity: 1,
                      borderColor: isSelected
                        ? "#3B82F6"
                        : "rgba(255, 255, 255, 0.6)",
                      transform: isSelected ? "scale(1.08)" : "scale(1.04)",
                    },
                  }}
                >
                  {isVideoMedia(imgUrl) ? (
                    <>
                      <Box
                        component="video"
                        src={imgUrl}
                        muted
                        playsInline
                        draggable={false}
                        sx={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          pointerEvents: "none",
                        }}
                      />
                      <Box
                        sx={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#fff",
                          fontSize: "1rem",
                          pointerEvents: "none",
                        }}
                      >
                        ▶
                      </Box>
                    </>
                  ) : (
                    <Box
                      component="img"
                      src={resolveSrc(imgUrl)}
                      alt={`Thumbnail ${idx + 1}`}
                      onError={() => markFailed(imgUrl)}
                      draggable={false}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: isFallback(imgUrl) ? "contain" : "cover",
                      }}
                    />
                  )}
                </Box>
              );
            })}
          </Box>
        </Box>
      )}
    </Box>,
    document.body,
  );
};

export default ImageLightbox;
