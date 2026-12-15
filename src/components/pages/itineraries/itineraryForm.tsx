import React, { useState, useRef } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Tooltip,
  CircularProgress,
  Dialog,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { HeaderTitle } from "@/components/ui/header/headerTitle";
import type {
  ITravelItinerary,
  ICreateItineraryInput,
} from "@/types/pages/itineraries/itinerary";
import { useTravelLocationSelection } from "@/hooks/selections/useTravelLocationSelection";
import { useTravelThemeSelection } from "@/hooks/selections/useTravelThemeSelection";
import { useItineraryForm } from "@/hooks/itineraries/useItineraryForm";
import { ItineraryGeneralInfo } from "@/components/pages/itineraries/form/itineraryGeneralInfo";
import { ItineraryDaysSection } from "@/components/pages/itineraries/form/itineraryDaysSection";
import { ItineraryActivityModal } from "@/components/pages/itineraries/form/itineraryActivityModal";
import { ItineraryDeleteDayDialog } from "@/components/pages/itineraries/form/itineraryDeleteDayDialog";

const ItineraryPreviewDialog = React.lazy(
  () => import("@/components/pages/itineraries/preview/itineraryPreviewDialog"),
);

export interface ItineraryFormProps {
  initialData?: ITravelItinerary | null;
  isEdit?: boolean;
  isLoading?: boolean;
  onSubmit: (formData: ICreateItineraryInput) => void | Promise<void>;
  onCancel: () => void;
}

export const ItineraryForm: React.FC<ItineraryFormProps> = ({
  initialData,
  isEdit = false,
  isLoading = false,
  onSubmit,
  onCancel,
}) => {
  // Hook selection location
  const {
    travelLocationsSelections,
    data: locationData,
    isLoading: isLoadingLocations,
    refetch: refetchLocations,
  } = useTravelLocationSelection();

  // Hook selection travel themes
  const {
    travelThemesSelections,
    data: themeData,
    isLoading: isLoadingThemes,
  } = useTravelThemeSelection();

  // Custom hook encapsulating all itinerary form state, refs, effects, and actions
  const {
    register,
    setValue,
    errors,
    isSubmitting,
    title,
    coverImage,
    selectedLocation,
    themes,
    displayedThemes,
    availableThemeNames,
    canToggleThemes,
    isThemesExpanded,
    setIsThemesExpanded,
    handleToggleTheme,
    travelTipsText,
    setTravelTipsText,
    days,
    setActiveDayIndex,
    safeActiveDayIndex,
    currentActiveDay,
    hasDayImage,
    displayActiveDayTitle,
    handleAddDay,
    handleUpdateDayField,
    dayToDelete,
    setDayToDelete,
    handleConfirmDeleteDay,
    coverInputRef,
    dayImageInputRef,
    activityImageInputRef,
    handleCoverUpload,
    handleDayImageUpload,
    handleActivityImageUpload,
    activityModal,
    setActivityModal,
    handleOpenAddActivity,
    handleOpenEditActivity,
    handleSaveActivity,
    handleDeleteActivity,
    handleSave,
    previewOpen,
    setPreviewOpen,
    livePreviewItinerary,
  } = useItineraryForm({
    initialData,
    onSubmit,
    travelLocationsSelections,
    locationData,
    travelThemesSelections,
    themeData,
  });

  const isBusy = isSubmitting || isLoading;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [isGeneralOpen, setIsGeneralOpen] = useState(!isEdit);
  const [isDaysOpen, setIsDaysOpen] = useState(true);
  const daysSectionRef = useRef<HTMLDivElement | null>(null);

  const handleSaveWithExpand = async () => {
    if (isMobile) {
      const hasMissingTitle = !title.trim();
      const hasGeneralErr =
        hasMissingTitle ||
        Boolean(errors.title || errors.destination || errors.description);
      const hasDayErr = days.some((d) => !d.title.trim());

      if (hasGeneralErr && !isGeneralOpen) {
        setIsGeneralOpen(true);
      } else if (!hasGeneralErr && hasDayErr) {
        if (!isDaysOpen) {
          setIsDaysOpen(true);
        }
        setTimeout(() => {
          daysSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 120);
      }
    }

    await handleSave();
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2, sm: 3 },
        width: "100%",
        pb: { xs: 11, sm: 8 },
      }}
    >
      <HeaderTitle>
        {isEdit ? "Chỉnh sửa lịch trình" : "Tạo lịch trình mới"}
      </HeaderTitle>

      {/* Top Action Toolbar */}
      {isMobile ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
          }}
        >
          <Button
            variant="text"
            size="small"
            startIcon={<ArrowBackIcon sx={{ fontSize: 17 }} />}
            onClick={onCancel}
            sx={{
              px: 0.75,
              minWidth: 0,
              minHeight: 32,
              borderRadius: "8px",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.85rem",
              color: "text.primary",
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            Quay lại
          </Button>
        </Box>
      ) : (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              minWidth: 0,
            }}
          >
            <Tooltip title="Quay lại">
              <IconButton
                onClick={onCancel}
                aria-label="Quay lại"
                sx={{
                  bgcolor: "background.paper",
                  border: 1,
                  borderColor: "divider",
                  color: "text.primary",
                  width: 40,
                  height: 40,
                  flexShrink: 0,
                  "&:hover": { bgcolor: "action.hover" },
                }}
              >
                <ArrowBackIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h5"
                component="h1"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  fontSize: "1.45rem",
                  lineHeight: 1.25,
                  wordBreak: "break-word",
                }}
              >
                {isEdit && title.trim()
                  ? title.trim()
                  : isEdit
                  ? "Chỉnh sửa lịch trình"
                  : "Tạo lịch trình mới"}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
                  mt: 0.25,
                  fontSize: "0.875rem",
                }}
              >
                Thiết lập thông tin chuyến đi và các hoạt động chi tiết theo từng
                ngày.
              </Typography>
            </Box>
          </Box>

          {/* Desktop Right Toolbar Actions */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flexWrap: "wrap",
              flexShrink: 0,
            }}
          >
            <Button
              variant="outlined"
              onClick={onCancel}
              sx={{
                borderColor: "divider",
                color: "text.primary",
                fontWeight: 600,
                borderRadius: "8px",
                textTransform: "none",
                px: 2,
                minHeight: 40,
              }}
            >
              {isEdit ? "Hủy" : "Quay lại"}
            </Button>

            <Button
              variant="outlined"
              color="primary"
              startIcon={<VisibilityOutlinedIcon />}
              onClick={() => setPreviewOpen(true)}
              sx={{
                fontWeight: 600,
                borderRadius: "8px",
                textTransform: "none",
                px: 2,
                minHeight: 40,
              }}
            >
              Xem trước
            </Button>

            <Button
              variant="contained"
              color="primary"
              disabled={isBusy}
              startIcon={
                isBusy ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <SaveIcon />
                )
              }
              onClick={handleSave}
              sx={{
                fontWeight: 600,
                borderRadius: "8px",
                textTransform: "none",
                px: 2.5,
                boxShadow: "none",
                minHeight: 40,
              }}
            >
              {isBusy
                ? "Đang lưu..."
                : isEdit
                ? "Lưu thay đổi"
                : "Tạo lịch trình"}
            </Button>
          </Box>
        </Box>
      )}

      {/* FORM SECTION 1: THÔNG TIN CHUNG */}
      <ItineraryGeneralInfo
        register={register}
        setValue={setValue}
        errors={errors}
        isLoadingLocations={isLoadingLocations}
        travelLocationsSelections={travelLocationsSelections}
        selectedLocation={selectedLocation}
        onRefetchLocations={refetchLocations}
        isLoadingThemes={isLoadingThemes}
        displayedThemes={displayedThemes}
        themes={themes}
        handleToggleTheme={handleToggleTheme}
        canToggleThemes={canToggleThemes}
        isThemesExpanded={isThemesExpanded}
        setIsThemesExpanded={setIsThemesExpanded}
        availableThemeNames={availableThemeNames}
        coverImage={coverImage}
        coverInputRef={coverInputRef}
        handleCoverUpload={handleCoverUpload}
        travelTipsText={travelTipsText}
        setTravelTipsText={setTravelTipsText}
        isMobile={isMobile}
        isExpanded={isGeneralOpen}
        onToggleExpand={() => setIsGeneralOpen((prev) => !prev)}
        summaryTitle={title}
      />

      {/* FORM SECTION 2: LỊCH TRÌNH THEO TỪNG NGÀY */}
      <Box ref={daysSectionRef} sx={{ width: "100%", minWidth: 0 }}>
        <ItineraryDaysSection
          days={days}
          safeActiveDayIndex={safeActiveDayIndex}
          setActiveDayIndex={setActiveDayIndex}
          currentActiveDay={currentActiveDay}
          hasDayImage={hasDayImage}
          displayActiveDayTitle={displayActiveDayTitle}
          handleAddDay={handleAddDay}
          handleUpdateDayField={handleUpdateDayField}
          setDayToDelete={setDayToDelete}
          dayImageInputRef={dayImageInputRef}
          handleDayImageUpload={handleDayImageUpload}
          handleOpenAddActivity={handleOpenAddActivity}
          handleOpenEditActivity={handleOpenEditActivity}
          handleDeleteActivity={handleDeleteActivity}
          isMobile={isMobile}
          isExpanded={isDaysOpen}
          onToggleExpand={() => setIsDaysOpen((prev) => !prev)}
        />
      </Box>

      {/* DESKTOP BOTTOM ACTION BAR */}
      <Box
        sx={{
          display: { xs: "none", sm: "flex" },
          justifyContent: "flex-end",
          gap: 1.5,
          pt: 2,
        }}
      >
        <Button
          variant="outlined"
          onClick={onCancel}
          sx={{
            borderColor: "divider",
            color: "text.primary",
            fontWeight: 600,
            borderRadius: "8px",
            textTransform: "none",
            px: 3,
            minHeight: 42,
          }}
        >
          {isEdit ? "Hủy" : "Quay lại"}
        </Button>

        <Button
          variant="contained"
          color="primary"
          disabled={isBusy}
          startIcon={
            isBusy ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              <SaveIcon />
            )
          }
          onClick={handleSave}
          sx={{
            fontWeight: 600,
            borderRadius: "8px",
            textTransform: "none",
            px: 3.5,
            boxShadow: "none",
            minHeight: 42,
          }}
        >
          {isBusy
            ? "Đang lưu..."
            : isEdit
            ? "Lưu thay đổi"
            : "Tạo lịch trình"}
        </Button>
      </Box>

      {/* MOBILE STICKY BOTTOM ACTION BAR (Hủy · Xem trước · Lưu) */}
      <Box
        sx={(t) => ({
          display: { xs: "flex", sm: "none" },
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1100,
          bgcolor: alpha(t.palette.background.paper, 0.96),
          backdropFilter: "blur(8px)",
          borderTop: "1px solid",
          borderColor: "divider",
          px: 1.5,
          pt: 1.25,
          pb: "calc(10px + env(safe-area-inset-bottom, 0px))",
          alignItems: "center",
          gap: 1,
          boxShadow: "0 -2px 10px rgba(23, 32, 51, 0.06)",
        })}
      >
        <Button
          variant="outlined"
          onClick={onCancel}
          disabled={isBusy}
          sx={{
            borderColor: "divider",
            color: "text.primary",
            bgcolor: "background.paper",
            fontWeight: 600,
            fontSize: "0.8125rem",
            borderRadius: "8px",
            textTransform: "none",
            px: 1.5,
            minWidth: 60,
            height: 42,
            whiteSpace: "nowrap",
          }}
        >
          Hủy
        </Button>

        <Button
          variant="outlined"
          color="primary"
          startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 17 }} />}
          onClick={() => setPreviewOpen(true)}
          sx={{
            bgcolor: "background.paper",
            fontWeight: 600,
            fontSize: "0.8125rem",
            borderRadius: "8px",
            textTransform: "none",
            px: 1.25,
            height: 42,
            whiteSpace: "nowrap",
            "& .MuiButton-startIcon": { mr: 0.6 },
          }}
        >
          Xem trước
        </Button>

        <Button
          variant="contained"
          color="primary"
          disabled={isBusy}
          startIcon={
            isBusy ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <SaveIcon sx={{ fontSize: 17 }} />
            )
          }
          onClick={handleSaveWithExpand}
          sx={{
            flex: 1,
            minWidth: 0,
            fontWeight: 600,
            fontSize: "0.8125rem",
            borderRadius: "8px",
            textTransform: "none",
            px: 1.5,
            height: 42,
            boxShadow: "none",
            whiteSpace: "nowrap",
            "& .MuiButton-startIcon": { mr: 0.6 },
          }}
        >
          {isBusy
            ? "Đang lưu..."
            : isEdit
            ? "Lưu thay đổi"
            : "Tạo lịch trình"}
        </Button>
      </Box>

      {/* ACTIVITY EDIT/ADD DIALOG */}
      <ItineraryActivityModal
        activityModal={activityModal}
        setActivityModal={setActivityModal}
        handleSaveActivity={handleSaveActivity}
        activityImageInputRef={activityImageInputRef}
        handleActivityImageUpload={handleActivityImageUpload}
      />

      {/* DAY REMOVE CONFIRMATION DIALOG */}
      <ItineraryDeleteDayDialog
        dayToDelete={dayToDelete}
        onClose={() => setDayToDelete(null)}
        onConfirm={handleConfirmDeleteDay}
      />

      {/* REAL-TIME PREVIEW DIALOG (Lazy-loaded) */}
      {previewOpen && (
        <React.Suspense
          fallback={
            <Dialog open fullScreen>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100vh",
                  bgcolor: "background.default",
                }}
              >
                <CircularProgress />
              </Box>
            </Dialog>
          }
        >
          <ItineraryPreviewDialog
            open={previewOpen}
            onClose={() => setPreviewOpen(false)}
            itinerary={livePreviewItinerary}
          />
        </React.Suspense>
      )}
    </Box>
  );
};

export default ItineraryForm;
