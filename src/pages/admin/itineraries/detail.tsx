import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import { useNavigate, useParams } from "react-router-dom";
import { HeaderTitle } from "@/components/ui/header/headerTitle";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useExportItinerary } from "@/hooks/itineraries/useExportItinerary";
import { useItineraryDetail } from "@/hooks/itineraries/useItineraryDetail";
import type { ItineraryTabKey } from "@/components/pages/itineraries/preview/itineraryDayTabs";
import { ItineraryPreviewContent } from "@/components/pages/itineraries/preview/itineraryPreviewContent";
import { ItineraryNotFound } from "@/components/pages/itineraries/preview/itineraryNotFound";

export const ItineraryDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: itinerary, isLoading } = useItineraryDetail(id);
  const { exportItinerary, isLoading: isExporting } = useExportItinerary();
  const { showSuccess, handleShowError } = useCustomOpenNotification();

  const [activeTab, setActiveTab] = useState<ItineraryTabKey>("overview");
  const contentRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const prevTabRef = useRef<ItineraryTabKey>(activeTab);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (prevTabRef.current === activeTab) return;
    prevTabRef.current = activeTab;

    if (!contentRef.current) return;

    const headerEl = document.querySelector("header.MuiAppBar-root");
    const headerHeight = headerEl
      ? headerEl.getBoundingClientRect().height
      : window.innerWidth < 600
        ? 50
        : 56;

    const tabsHeight = tabsRef.current
      ? tabsRef.current.offsetHeight
      : window.innerWidth < 600
        ? 52
        : 58;

    const contentRect = contentRef.current.getBoundingClientRect();
    const contentDocTop = window.scrollY + contentRect.top;
    const targetY = Math.round(contentDocTop - headerHeight - tabsHeight);

    const isMobile = window.innerWidth < 600;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.scrollTo({
      top: Math.max(0, targetY),
      behavior: isMobile || prefersReducedMotion ? "auto" : "smooth",
    });
  }, [activeTab]);

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 360,
        }}
      >
        <CircularProgress size={36} color="primary" />
      </Box>
    );
  }

  if (!itinerary) {
    return (
      <ItineraryNotFound
        message={`Không tìm thấy lịch trình du lịch cho mã "${id || ""}".`}
      />
    );
  }

  const handleExportClick = async () => {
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
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 1.5, sm: 2.5, md: 3 },
        width: "100%",
        pb: 6,
      }}
    >
      <HeaderTitle>{`Lịch trình: ${itinerary.itineraryName}`}</HeaderTitle>

      {/* Admin Preview Toolbar */}
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          pb: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Tooltip title="Quay lại danh sách">
            <IconButton
              onClick={() => navigate("/admin/itineraries")}
              aria-label="Quay lại danh sách"
              sx={{
                bgcolor: "background.paper",
                border: 1,
                borderColor: "divider",
                color: "text.primary",
                width: 40,
                height: 40,
                "&:hover": {
                  bgcolor: "action.hover",
                  borderColor: "text.secondary",
                },
              }}
            >
              <ArrowBackIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                flexWrap: "wrap",
              }}
            >
              <Typography
                variant="h5"
                component="h1"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  fontSize: { xs: "1.25rem", sm: "1.45rem" },
                  letterSpacing: "-0.01em",
                }}
              >
                {itinerary.itineraryName}
              </Typography>
            </Box>

            <Typography
              variant="body2"
              sx={{ color: "text.secondary", fontSize: "0.86rem", mt: 0.25 }}
            >
              Kiểm tra nội dung và thứ tự hoạt động của lịch trình du lịch.
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            alignSelf: { xs: "stretch", sm: "auto" },
          }}
        >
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
              flex: { xs: 1, sm: "none" },
              fontWeight: 600,
              borderRadius: "8px",
              textTransform: "none",
              px: 2.5,
              minHeight: 40,
            }}
          >
            {isExporting ? "Đang xuất..." : "Xuất lịch trình"}
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<EditOutlinedIcon />}
            onClick={() => navigate(`/admin/itineraries/${itinerary.id}/edit`)}
            sx={{
              flex: { xs: 1, sm: "none" },
              fontWeight: 600,
              borderRadius: "8px",
              textTransform: "none",
              px: 2.5,
              minHeight: 40,
              boxShadow: "none",
            }}
          >
            Chỉnh sửa
          </Button>
        </Box>
      </Box>

      <ItineraryPreviewContent
        itinerary={itinerary}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        variant="page"
        tabsRef={tabsRef}
        contentRef={contentRef}
      />
    </Box>
  );
};

export default ItineraryDetailPage;
