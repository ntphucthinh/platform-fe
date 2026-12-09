import React, { useState, useEffect, useRef } from "react";
import {
  Dialog,
  Box,
  Typography,
  Button,
  Chip,
  CircularProgress,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useExportItinerary } from "@/hooks/itineraries/useExportItinerary";
import type { ITravelItinerary } from "@/types/pages/itineraries/itinerary";
import { ItineraryHero } from "./itineraryHero";
import { ItineraryInfoPanel } from "./itineraryInfoPanel";
import {
  ItineraryDayTabs,
  type ItineraryTabKey,
} from "./itineraryDayTabs";
import { ItineraryOverview } from "./itineraryOverview";
import { ItineraryTimeline } from "./itineraryTimeline";
import { ItineraryImageGallery } from "./itineraryImageGallery";
import { ItineraryTravelTips } from "./itineraryTravelTips";
import { ItineraryDayRoute } from "./itineraryDayRoute";

export interface ItineraryPreviewDialogProps {
  open: boolean;
  onClose: () => void;
  itinerary: ITravelItinerary;
}

export const ItineraryPreviewDialog: React.FC<ItineraryPreviewDialogProps> = ({
  open,
  onClose,
  itinerary,
}) => {
  const [activeTab, setActiveTab] = useState<ItineraryTabKey>("overview");
  const { exportItinerary, isLoading: isExporting } = useExportItinerary();
  const { showSuccess, handleShowError } = useCustomOpenNotification();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const prevTabRef = useRef<ItineraryTabKey>(activeTab);
  const isFirstRender = useRef(true);

  // Auto-scroll when tab changes
  useEffect(() => {
    if (!open) {
      isFirstRender.current = true;
      return;
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (prevTabRef.current === activeTab) {
      return;
    }
    prevTabRef.current = activeTab;

    if (!contentRef.current || !scrollContainerRef.current) return;

    const contentRect = contentRef.current.getBoundingClientRect();
    const containerRect = scrollContainerRef.current.getBoundingClientRect();
    const currentScrollTop = scrollContainerRef.current.scrollTop;
    const offset = contentRect.top - containerRect.top;
    const targetScroll = currentScrollTop + offset - 115;

    scrollContainerRef.current.scrollTo({
      top: Math.max(0, targetScroll),
      behavior: "smooth",
    });
  }, [activeTab, open]);

  const days = itinerary.days || [];
  const totalActivities = days.reduce(
    (acc, d) => acc + (d.activities?.length || 0),
    0,
  );

  const activeDay = (() => {
    if (activeTab === "overview") return null;
    const match = activeTab.match(/day-(\d+)/);
    if (!match) return null;
    const dayNumber = parseInt(match[1], 10);
    return days.find((d) => d.dayNumber === dayNumber) || null;
  })();

  const canExport = Boolean(itinerary.id && Number(itinerary.id) > 0);

  const handleExportClick = async () => {
    if (!canExport) return;
    const result = await exportItinerary(itinerary.id, itinerary.title);
    if (result.success) {
      showSuccess("Xuất lịch trình thành công");
    } else {
      handleShowError(
        result.rawError ?? result.error,
        "Xuất lịch trình thất bại",
      );
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen
      slotProps={{
        paper: {
          sx: {
            overflow: "hidden",
          },
        },
      }}
    >
      <Box
        ref={scrollContainerRef}
        sx={{
          bgcolor: "background.default",
          height: "100vh",
          maxHeight: "100vh",
          overflowY: "auto",
          scrollBehavior: "smooth",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top Preview Bar */}
        <Box
          sx={{
            bgcolor: "background.paper",
            borderBottom: 1,
            borderColor: "divider",
            px: { xs: 2, sm: 4 },
            py: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            zIndex: 20,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: "text.primary" }}
            >
              Xem trước: {itinerary.title || "Lịch trình chưa đặt tên"}
            </Typography>
            <Chip
              label="Bản xem trước thời gian thực"
              size="small"
              sx={(theme) => ({
                bgcolor: alpha(theme.palette.warning.main, 0.14),
                color:
                  theme.palette.mode === "dark"
                    ? theme.palette.warning.light
                    : "#92400E",
                fontWeight: 700,
                fontSize: "0.74rem",
                borderRadius: "6px",
              })}
            />
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            {canExport && (
              <Button
                variant="outlined"
                color="primary"
                startIcon={
                  isExporting ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <FileDownloadOutlinedIcon />
                  )
                }
                disabled={isExporting}
                onClick={handleExportClick}
                sx={{
                  borderRadius: "8px",
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                {isExporting ? "Đang xuất..." : "Xuất lịch trình"}
              </Button>
            )}
            <Button
              variant="outlined"
              startIcon={<CloseIcon />}
              onClick={onClose}
              sx={{
                borderRadius: "8px",
                textTransform: "none",
                fontWeight: 600,
                borderColor: "divider",
                color: "text.primary",
              }}
            >
              Đóng xem trước
            </Button>
          </Box>
        </Box>

        {/* Preview Content Body */}
        <Box
          sx={{
            p: { xs: 2, sm: 3, md: 4 },
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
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
              destination={itinerary.destination}
              title={itinerary.title}
              duration={itinerary.duration}
              description={itinerary.description}
            />

            <ItineraryInfoPanel
              duration={itinerary.duration}
              destination={itinerary.destination}
              suitableFor={
                itinerary.suitableFor || "Cặp đôi, nhóm bạn, gia đình"
              }
              totalActivities={totalActivities}
              themes={itinerary.themes}
            />
          </Box>

          {/* Day Navigation Tabs */}
          <Box
            sx={{
              position: "sticky",
              top: 57,
              zIndex: 15,
              bgcolor: "background.default",
              mx: { xs: -2, sm: -3, md: -4 },
              px: { xs: 2, sm: 3, md: 4 },
              pt: { xs: 0.75, sm: 1 },
              pb: { xs: 0.75, sm: 1.25 },
              borderBottom: 1,
              borderColor: "divider",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.03)",
            }}
          >
            <ItineraryDayTabs
              activeTab={activeTab}
              onSelectTab={setActiveTab}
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
            }}
          >
            {/* Left Column: Overview or Timeline based on Active Tab */}
            <Box sx={{ minWidth: 0, width: "100%" }}>
              {activeTab === "overview" ? (
                <ItineraryOverview
                  itinerary={itinerary}
                  onSelectDay={(tabKey) => setActiveTab(tabKey)}
                />
              ) : activeDay ? (
                <ItineraryTimeline day={activeDay} />
              ) : (
                <Typography sx={{ color: "text.secondary", py: 4 }}>
                  Không tìm thấy thông tin cho ngày đã chọn.
                </Typography>
              )}
            </Box>

            {/* Right Column: Contextual based on Active Tab - Sticky below tabs on Desktop */}
            <Box
              sx={(theme) => ({
                display: "flex",
                flexDirection: "column",
                gap: 3,
                width: "100%",
                position: { xs: "static", lg: "sticky" },
                top: { xs: "auto", lg: 125 },
                alignSelf: "start",
                zIndex: 10,
                maxHeight: { xs: "none", lg: "calc(100vh - 145px)" },
                overflowY: { xs: "visible", lg: "auto" },
                pr: { lg: 0.5 },
                scrollbarWidth: "thin",
                scrollbarColor: `${theme.palette.divider} transparent`,
                "&::-webkit-scrollbar": {
                  width: 4,
                },
                "&::-webkit-scrollbar-thumb": {
                  backgroundColor: theme.palette.divider,
                  borderRadius: 2,
                },
              })}
            >
              {activeTab === "overview" ? (
                <>
                  <ItineraryImageGallery
                    images={itinerary.featuredImages || []}
                  />
                  <ItineraryTravelTips
                    tips={itinerary.travelTips || []}
                  />
                </>
              ) : activeDay ? (
                <ItineraryDayRoute day={activeDay} />
              ) : null}
            </Box>
          </Box>
        </Box>
      </Box>
    </Dialog>
  );
};

export default ItineraryPreviewDialog;
