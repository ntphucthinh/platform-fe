import React, { useState, useRef } from "react";
import { Box, CardMedia, Paper, IconButton, Tooltip } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import { isDefaultNoImage, isVideoMedia } from "@/constants/homestay";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";
import {
  useThumbnailStripAutoScroll,
  useGalleryDragSwipe,
} from "@/hooks/homestays/useHomestayGallery";

const ImageLightbox = React.lazy(() => import("./imageLightbox"));

export interface HomestayGalleryProps {
  mainImage: string;
  images: string[];
  title: string;
}

export const HomestayGallery: React.FC<HomestayGalleryProps> = ({
  mainImage,
  images,
  title,
}) => {
  const { defaultNoImage, resolveSrc, markFailed, isFallback } =
    useThemeImageFallback();
  const validImages = (images || []).filter(
    (img) => Boolean(img) && img.trim() !== "" && !isDefaultNoImage(img),
  );
  const fallbackImage = mainImage || validImages[0] || defaultNoImage;

  const allImages =
    validImages.length > 0 ? Array.from(new Set(validImages)) : [fallbackImage];
  const isNoImage = allImages.length === 1 && isDefaultNoImage(allImages[0]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const mainImageFrameRef = useRef<HTMLDivElement | null>(null);

  const [prevKey, setPrevKey] = useState(
    () => `${mainImage}_${(images || []).join(",")}`,
  );
  const currentKey = `${mainImage}_${(images || []).join(",")}`;

  if (currentKey !== prevKey) {
    setPrevKey(currentKey);
    const coverIdx = allImages.indexOf(mainImage);
    setSelectedIndex(coverIdx >= 0 ? coverIdx : 0);
  }

  const allImagesFailed =
    allImages.length === 0 || allImages.every((url) => isFallback(url));
  const hasNoValidImages = isNoImage || allImagesFailed;
  const showMultipleControls = !hasNoValidImages && allImages.length > 1;
  const safeIndex = selectedIndex < allImages.length ? selectedIndex : 0;

  const { thumbnailScrollRef, thumbnailRefs, scrollStrip } =
    useThumbnailStripAutoScroll({
      activeIndex: safeIndex,
      enabled: showMultipleControls,
    });

  const {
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
  } = useGalleryDragSwipe({
    enabled: showMultipleControls,
    currentIndex: safeIndex,
    totalItems: allImages.length,
    onSelectIndex: setSelectedIndex,
  });

  const handlePrev = () => {
    if (!showMultipleControls) return;
    setSelectedIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (!showMultipleControls) return;
    setSelectedIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  const handleClickMainFrame = () => {
    if (hasDraggedRef.current || hasNoValidImages) return;
    setIsLightboxOpen(true);
  };

  return (
    <Box
      sx={{ display: "flex", flexDirection: "column", gap: 2, width: "100%" }}
    >
      {/* 1. Main Image Frame */}
      <Paper
        ref={mainImageFrameRef}
        elevation={0}
        role="button"
        tabIndex={0}
        aria-label={`Xem ảnh phóng to ${title} - ảnh ${safeIndex + 1}`}
        onClick={handleClickMainFrame}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !hasNoValidImages) {
            e.preventDefault();
            setIsLightboxOpen(true);
          }
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        sx={(theme) => ({
          borderRadius: "10px",
          overflow: "hidden",
          border: "1px solid",
          borderColor: "divider",
          position: "relative",
          pt: { xs: "64%", sm: "54%", md: "52%" },
          bgcolor: "background.default",
          boxShadow:
            theme.palette.mode === "dark"
              ? "0 10px 30px -10px rgba(0, 0, 0, 0.45)"
              : "0 10px 30px -10px rgba(15, 23, 42, 0.08)",
          userSelect: "none",
          touchAction: "pan-y",
          cursor: hasNoValidImages
            ? "default"
            : showMultipleControls
            ? isMouseDown
              ? "grabbing"
              : "grab"
            : "pointer",
          outline: "none",
          "&:focus-visible": {
            boxShadow: hasNoValidImages
              ? "none"
              : `0 0 0 3px ${theme.palette.primary.main}`,
          },
        })}
      >
        {!hasNoValidImages && (
          <Tooltip title="Xem toàn màn hình (Lightbox)">
            <IconButton
              aria-label="Xem toàn màn hình"
              onClick={(e) => {
                e.stopPropagation();
                setIsLightboxOpen(true);
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              sx={{
                position: "absolute",
                top: 16,
                right: 16,
                bgcolor: "rgba(15, 23, 42, 0.65)",
                color: "#FFFFFF",
                backdropFilter: "blur(6px)",
                width: 40,
                height: 40,
                boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                transition: "all 0.2s ease",
                pointerEvents: "auto",
                zIndex: 2,
                "&:hover": {
                  bgcolor: "rgba(15, 23, 42, 0.88)",
                  transform: "scale(1.08)",
                },
              }}
            >
              <FullscreenIcon sx={{ fontSize: 24 }} />
            </IconButton>
          </Tooltip>
        )}

        {/* Continuous Slider Track */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            transform: `translateX(calc(-${
              safeIndex * 100
            }% + ${dragOffset}px))`,
            transition:
              dragOffset !== 0
                ? "none"
                : "transform 0.35s cubic-bezier(0.25, 1, 0.5, 1)",
            willChange: dragOffset !== 0 ? "transform" : "auto",
          }}
        >
          {allImages.map((imgUrl, idx) => {
            const isPlaceholder = hasNoValidImages || isFallback(imgUrl);

            return (
              <Box
                key={imgUrl}
                sx={{
                  width: "100%",
                  height: "100%",
                  flex: "0 0 100%",
                  position: "relative",
                }}
              >
                {isVideoMedia(imgUrl) ? (
                  <Box
                    component="video"
                    src={imgUrl}
                    muted
                    autoPlay
                    loop
                    playsInline
                    draggable={false}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      pointerEvents: "none",
                    }}
                  />
                ) : (
                  <CardMedia
                    component="img"
                    image={resolveSrc(imgUrl)}
                    alt={`${title} - image ${idx + 1}`}
                    draggable={false}
                    onError={() => markFailed(imgUrl)}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: isPlaceholder ? "contain" : "cover",
                      pointerEvents: "none",
                    }}
                  />
                )}
              </Box>
            );
          })}
        </Box>

        {/* Overlay Navigation Buttons on Main Image */}
        {showMultipleControls && (
          <>
            <IconButton
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              sx={{
                position: "absolute",
                left: 16,
                top: "50%",
                transform: "translateY(-50%)",
                bgcolor: "rgba(15, 23, 42, 0.65)",
                color: "#FFFFFF",
                backdropFilter: "blur(6px)",
                width: 44,
                height: 44,
                boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                transition: "all 0.2s ease",
                pointerEvents: "auto",
                zIndex: 2,
                "&:hover": {
                  bgcolor: "rgba(15, 23, 42, 0.88)",
                  transform: "translateY(-50%) scale(1.08)",
                },
              }}
            >
              <ChevronLeftIcon sx={{ fontSize: 28 }} />
            </IconButton>

            <IconButton
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              sx={{
                position: "absolute",
                right: 16,
                top: "50%",
                transform: "translateY(-50%)",
                bgcolor: "rgba(15, 23, 42, 0.65)",
                color: "#FFFFFF",
                backdropFilter: "blur(6px)",
                width: 44,
                height: 44,
                boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                transition: "all 0.2s ease",
                pointerEvents: "auto",
                zIndex: 2,
                "&:hover": {
                  bgcolor: "rgba(15, 23, 42, 0.88)",
                  transform: "translateY(-50%) scale(1.08)",
                },
              }}
            >
              <ChevronRightIcon sx={{ fontSize: 28 }} />
            </IconButton>

            <Box
              sx={{
                position: "absolute",
                bottom: 16,
                right: 16,
                bgcolor: "rgba(15, 23, 42, 0.75)",
                color: "#F8FAFC",
                px: 1.5,
                py: 0.5,
                borderRadius: "20px",
                fontSize: "0.75rem",
                fontWeight: 700,
                backdropFilter: "blur(4px)",
                letterSpacing: "0.02em",
                pointerEvents: "none",
                zIndex: 2,
              }}
            >
              {safeIndex + 1} / {allImages.length}
            </Box>
          </>
        )}
      </Paper>

      {/* 2. Single Horizontal Thumbnail Strip */}
      {showMultipleControls && (
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1, width: "100%" }}
        >
          <IconButton
            aria-label="Scroll thumbnails left"
            onClick={() => scrollStrip("left")}
            sx={{
              width: 36,
              height: 36,
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "divider",
              color: "text.primary",
              flexShrink: 0,
              boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
              "&:hover": {
                bgcolor: "action.hover",
                borderColor: "text.disabled",
              },
            }}
          >
            <ChevronLeftIcon sx={{ fontSize: 22 }} />
          </IconButton>

          <Box
            ref={thumbnailScrollRef}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              overflowX: "auto",
              scrollBehavior: "smooth",
              py: 0.5,
              px: 0.5,
              flex: 1,
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              "&::-webkit-scrollbar": { display: "none" },
            }}
          >
            {allImages.map((imgUrl, index) => {
              const isSelected = index === safeIndex;
              const isPlaceholder = hasNoValidImages || isFallback(imgUrl);

              return (
                <Paper
                  key={imgUrl}
                  elevation={0}
                  ref={(el) => {
                    thumbnailRefs.current[index] = el;
                  }}
                  onClick={() => setSelectedIndex(index)}
                  sx={{
                    width: 90,
                    height: 64,
                    flexShrink: 0,
                    borderRadius: "10px",
                    overflow: "hidden",
                    cursor: "pointer",
                    position: "relative",
                    border: "2.5px solid",
                    borderColor: isSelected ? "primary.main" : "transparent",
                    boxShadow: isSelected
                      ? "0 0 0 2px rgba(37, 99, 235, 0.3), 0 4px 10px rgba(37, 99, 235, 0.2)"
                      : "0 2px 6px rgba(0,0,0,0.05)",
                    opacity: isSelected ? 1 : 0.65,
                    bgcolor: isPlaceholder ? "background.default" : undefined,
                    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                    "&:hover": {
                      opacity: 1,
                      borderColor: isSelected ? "primary.main" : "divider",
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  {isVideoMedia(imgUrl) ? (
                    <Box
                      sx={{
                        position: "relative",
                        width: "100%",
                        height: "100%",
                      }}
                    >
                      <Box
                        component="video"
                        src={imgUrl}
                        muted
                        playsInline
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
                          bgcolor: "rgba(0,0,0,0.25)",
                          color: "#fff",
                          fontSize: "1.4rem",
                          pointerEvents: "none",
                        }}
                      >
                        ▶
                      </Box>
                    </Box>
                  ) : (
                    <CardMedia
                      component="img"
                      image={resolveSrc(imgUrl)}
                      alt={`${title} thumbnail ${index + 1}`}
                      onError={() => markFailed(imgUrl)}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: isPlaceholder ? "contain" : "cover",
                      }}
                    />
                  )}
                </Paper>
              );
            })}
          </Box>

          <IconButton
            aria-label="Scroll thumbnails right"
            onClick={() => scrollStrip("right")}
            sx={{
              width: 36,
              height: 36,
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "divider",
              color: "text.primary",
              flexShrink: 0,
              boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
              "&:hover": {
                bgcolor: "action.hover",
                borderColor: "text.disabled",
              },
            }}
          >
            <ChevronRightIcon sx={{ fontSize: 22 }} />
          </IconButton>
        </Box>
      )}

      {/* 3. Fullscreen Lightbox Modal (Lazy-loaded on demand) */}
      {isLightboxOpen && !hasNoValidImages && (
        <React.Suspense fallback={null}>
          <ImageLightbox
            isOpen
            images={allImages}
            currentIndex={safeIndex}
            title={title}
            onClose={() => setIsLightboxOpen(false)}
            onNavigate={(newIndex) => setSelectedIndex(newIndex)}
            triggerRef={mainImageFrameRef}
          />
        </React.Suspense>
      )}
    </Box>
  );
};
