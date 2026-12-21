import React, { useState, useRef } from "react";
import {
  Box,
  CircularProgress,
  Dialog,
  useMediaQuery,
  useTheme,
} from "@mui/material";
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
import {
  ItineraryFormTopBar,
  ItineraryFormBottomBars,
} from "@/components/pages/itineraries/form/itineraryFormActionBars";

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
  const {
    travelLocationsSelections,
    data: locationData,
    isLoading: isLoadingLocations,
    refetch: refetchLocations,
  } = useTravelLocationSelection();

  const {
    travelThemesSelections,
    data: themeData,
    isLoading: isLoadingThemes,
  } = useTravelThemeSelection();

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
    handleReorderActivity,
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

      <ItineraryFormTopBar
        isMobile={isMobile}
        isEdit={isEdit}
        isBusy={isBusy}
        title={title}
        onCancel={onCancel}
        onOpenPreview={() => setPreviewOpen(true)}
        onSave={() => void handleSaveWithExpand()}
      />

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
          handleReorderActivity={handleReorderActivity}
          isMobile={isMobile}
          isExpanded={isDaysOpen}
          onToggleExpand={() => setIsDaysOpen((prev) => !prev)}
        />
      </Box>

      <ItineraryFormBottomBars
        isEdit={isEdit}
        isBusy={isBusy}
        onCancel={onCancel}
        onOpenPreview={() => setPreviewOpen(true)}
        onSave={() => void handleSaveWithExpand()}
      />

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
                  bgcolor: "surface.subtle",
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
