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
import type { ItineraryTabKey } from "./itineraryDayTabs";
import { ItineraryPreviewContent } from "./itineraryPreviewContent";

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

  useEffect(() => {
    if (!open) {
      isFirstRender.current = true;
      return;
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (prevTabRef.current === activeTab) return;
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

  const canExport = Boolean(itinerary.id && Number(itinerary.id) > 0);

  const handleExportClick = async () => {
    if (!canExport) return;
    const result = await exportItinerary(itinerary.id, itinerary.itineraryName);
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
          sx: { overflow: "hidden" },
        },
      }}
    >
      <Box
        ref={scrollContainerRef}
        sx={{
          bgcolor: "surface.subtle",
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
              Xem trước: {itinerary.itineraryName || "Lịch trình chưa đặt tên"}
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
                fontSize: "0.75rem",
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
                onClick={() => void handleExportClick()}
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
          <ItineraryPreviewContent
            itinerary={itinerary}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            variant="dialog"
            contentRef={contentRef}
          />
        </Box>
      </Box>
    </Dialog>
  );
};

export default ItineraryPreviewDialog;
