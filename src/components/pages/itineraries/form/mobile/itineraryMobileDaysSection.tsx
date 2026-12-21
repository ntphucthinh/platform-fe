import React, { useState, useRef, useEffect } from "react";
import { Box, Button, Card, Chip, Collapse, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import type {
  IItineraryDay,
  IItineraryActivity,
  ItineraryDayEditableField,
} from "@/types/pages/itineraries/itinerary";
import { ItineraryDayActivitiesList } from "../itineraryDayActivitiesList";
import { ItineraryMobileDayMetaCard } from "./itineraryMobileDayMetaCard";

export interface ItineraryMobileDaysSectionProps {
  days: IItineraryDay[];
  safeActiveDayIndex: number;
  setActiveDayIndex: React.Dispatch<React.SetStateAction<number>>;
  currentActiveDay?: IItineraryDay;
  hasDayImage: boolean;
  invalidDayCount: number;
  isExpanded: boolean;
  onToggleExpand?: () => void;
  handleAddDay: () => void;
  handleUpdateDayField: (
    dayIndex: number,
    field: ItineraryDayEditableField,
    value: string,
  ) => void;
  setDayToDelete: React.Dispatch<React.SetStateAction<number | null>>;
  dayImageInputRef: React.RefObject<HTMLInputElement | null>;
  handleDayImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleOpenAddActivity: (dayIndex: number) => void;
  handleOpenEditActivity: (
    dayIndex: number,
    actIndex: number,
    act: IItineraryActivity,
  ) => void;
  handleDeleteActivity: (dayIndex: number, actIndex: number) => void;
  handleReorderActivity: (
    dayIndex: number,
    fromIndex: number,
    toIndex: number,
  ) => void;
}

export const ItineraryMobileDaysSection: React.FC<
  ItineraryMobileDaysSectionProps
> = ({
  days,
  safeActiveDayIndex,
  setActiveDayIndex,
  currentActiveDay,
  hasDayImage,
  invalidDayCount,
  isExpanded,
  onToggleExpand,
  handleAddDay,
  handleUpdateDayField,
  setDayToDelete,
  dayImageInputRef,
  handleDayImageUpload,
  handleOpenAddActivity,
  handleOpenEditActivity,
  handleDeleteActivity,
  handleReorderActivity,
}) => {
  const [isMobileDayMetaOpen, setIsMobileDayMetaOpen] = useState(false);
  const mobileDayStripRef = useRef<HTMLDivElement | null>(null);
  const mobileDayPillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    dragged: false,
  });

  useEffect(() => {
    const activePill = mobileDayPillRefs.current[safeActiveDayIndex];
    if (activePill) {
      activePill.scrollIntoView({
        behavior: "smooth",
        inline: "nearest",
        block: "nearest",
      });
    }
  }, [safeActiveDayIndex, days.length]);

  const handleMobileStripMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = mobileDayStripRef.current;
    if (!container) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: container.scrollLeft,
      dragged: false,
    };
  };

  const handleMobileStripMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = mobileDayStripRef.current;
    const state = dragStateRef.current;
    if (!state.isDown || !container) return;
    const deltaX = e.clientX - state.startX;
    if (Math.abs(deltaX) > 5) {
      state.dragged = true;
      e.preventDefault();
      container.scrollLeft = state.scrollLeft - deltaX;
    }
  };

  const handleMobileStripMouseUpOrLeave = () => {
    dragStateRef.current.isDown = false;
  };

  const handleMobileStripClickCapture = (
    e: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (dragStateRef.current.dragged) {
      e.stopPropagation();
      e.preventDefault();
      dragStateRef.current.dragged = false;
    }
  };

  const handleSelectDayOnMobile = (dayIndex: number) => {
    setActiveDayIndex(dayIndex);
    setIsMobileDayMetaOpen(false);
  };

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: "12px",
        border: 1,
        borderColor: invalidDayCount > 0 ? "error.main" : "divider",
        bgcolor: "background.paper",
        overflow: "hidden",
      }}
    >
      {/* Mobile Accordion Header */}
      <Box
        component="button"
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        sx={{
          width: "100%",
          px: 2,
          py: 1.75,
          border: "none",
          bgcolor: "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          textAlign: "left",
          cursor: "pointer",
          "&:active": { bgcolor: "action.hover" },
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 700,
                color: "text.primary",
                fontSize: "0.95rem",
                lineHeight: 1.3,
              }}
            >
              2. Lịch trình theo từng ngày
            </Typography>
            {invalidDayCount > 0 && (
              <Chip
                label={`${invalidDayCount} lỗi`}
                size="small"
                color="error"
                sx={{
                  height: 20,
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  borderRadius: "4px",
                }}
              />
            )}
          </Box>
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              display: "block",
              mt: 0.25,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {days.length} ngày {Math.max(0, days.length - 1)} đêm
            {currentActiveDay
              ? ` · Đang xem Ngày ${currentActiveDay.dayNumber}`
              : ""}
          </Typography>
        </Box>
        {isExpanded ? (
          <KeyboardArrowUpIcon
            sx={{ color: "text.secondary", flexShrink: 0 }}
          />
        ) : (
          <KeyboardArrowDownIcon
            sx={{ color: "text.secondary", flexShrink: 0 }}
          />
        )}
      </Box>

      <Collapse
        in={isExpanded}
        sx={{
          width: "100%",
          "& .MuiCollapse-wrapper": { minWidth: 0 },
          "& .MuiCollapse-wrapperInner": { minWidth: 0, width: "100%" },
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 2,
            borderTop: "1px solid",
            borderColor: "divider",
            display: "flex",
            flexDirection: "column",
            gap: 2,
            minWidth: 0,
            width: "100%",
          }}
        >
          {/* Mobile Horizontal Day Pill Strip + Pinned Add Button */}
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              gap: 1,
              width: "100%",
              minWidth: 0,
            }}
          >
            <Box
              ref={mobileDayStripRef}
              onMouseDown={handleMobileStripMouseDown}
              onMouseMove={handleMobileStripMouseMove}
              onMouseUp={handleMobileStripMouseUpOrLeave}
              onMouseLeave={handleMobileStripMouseUpOrLeave}
              onClickCapture={handleMobileStripClickCapture}
              sx={{
                flex: 1,
                minWidth: 0,
                display: "flex",
                alignItems: "center",
                gap: 1,
                overflowX: "auto",
                overflowY: "hidden",
                pb: 0.75,
                userSelect: "none",
                cursor: "grab",
                "&:active": { cursor: "grabbing" },
                WebkitOverflowScrolling: "touch",
                touchAction: "pan-x pan-y",
                scrollbarWidth: "thin",
                "&::-webkit-scrollbar": { height: 4 },
                "&::-webkit-scrollbar-track": { bgcolor: "transparent" },
                "&::-webkit-scrollbar-thumb": {
                  bgcolor: "divider",
                  borderRadius: "4px",
                },
              }}
            >
              {days.map((day, dayIndex) => {
                const isActive = dayIndex === safeActiveDayIndex;
                const actCount = day.activities?.length || 0;
                return (
                  <Box
                    key={day.id || day.dayNumber}
                    ref={(el: HTMLButtonElement | null) => {
                      mobileDayPillRefs.current[dayIndex] = el;
                    }}
                    component="button"
                    type="button"
                    onClick={() => handleSelectDayOnMobile(dayIndex)}
                    sx={(theme) => ({
                      flexShrink: 0,
                      height: 36,
                      px: 1.5,
                      borderRadius: "8px",
                      border: "1px solid",
                      borderColor: isActive ? "primary.main" : "divider",
                      bgcolor: isActive ? "primary.main" : "background.paper",
                      color: isActive ? "primary.contrastText" : "text.primary",
                      fontWeight: 700,
                      fontSize: "0.8125rem",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.75,
                      cursor: "pointer",
                      transition: "background-color 0.15s ease",
                      "&:active": {
                        bgcolor: isActive
                          ? "primary.dark"
                          : alpha(theme.palette.primary.main, 0.08),
                      },
                    })}
                  >
                    <span>Ngày {day.dayNumber}</span>
                    <Box
                      component="span"
                      sx={(theme) => ({
                        px: 0.75,
                        py: 0.1,
                        borderRadius: "4px",
                        fontSize: "0.8125rem",
                        fontWeight: 700,
                        fontVariantNumeric: "tabular-nums",
                        bgcolor: isActive
                          ? alpha(theme.palette.common.white, 0.22)
                          : "action.hover",
                        color: isActive
                          ? "primary.contrastText"
                          : "text.secondary",
                      })}
                    >
                      {actCount}
                    </Box>
                  </Box>
                );
              })}
            </Box>

            <Button
              variant="outlined"
              size="small"
              startIcon={<AddIcon sx={{ fontSize: 16 }} />}
              onClick={handleAddDay}
              sx={(theme) => ({
                flexShrink: 0,
                height: 36,
                px: 1.25,
                borderRadius: "8px",
                borderStyle: "dashed",
                borderColor: "primary.main",
                bgcolor: alpha(theme.palette.primary.main, 0.06),
                color: "primary.main",
                textTransform: "none",
                fontWeight: 700,
                fontSize: "0.8125rem",
                whiteSpace: "nowrap",
                "& .MuiButton-startIcon": { mr: 0.4 },
              })}
            >
              Thêm
            </Button>
          </Box>

          {currentActiveDay ? (
            <>
              <ItineraryMobileDayMetaCard
                day={currentActiveDay}
                dayIndex={safeActiveDayIndex}
                canDeleteDay={days.length > 1}
                hasDayImage={hasDayImage}
                isMetaOpen={isMobileDayMetaOpen}
                onToggleMetaOpen={() =>
                  setIsMobileDayMetaOpen((prev) => !prev)
                }
                onUpdateDayField={handleUpdateDayField}
                onRequestDeleteDay={(idx) => setDayToDelete(idx)}
                dayImageInputRef={dayImageInputRef}
                onDayImageUpload={handleDayImageUpload}
              />

              <ItineraryDayActivitiesList
                isMobile
                dayNumber={currentActiveDay.dayNumber}
                dayIndex={safeActiveDayIndex}
                activities={currentActiveDay.activities}
                onAddActivity={handleOpenAddActivity}
                onEditActivity={handleOpenEditActivity}
                onDeleteActivity={handleDeleteActivity}
                onReorderActivity={handleReorderActivity}
              />
            </>
          ) : (
            <Box
              sx={{
                p: 3,
                textAlign: "center",
                borderRadius: "12px",
                border: "1px dashed",
                borderColor: "divider",
                bgcolor: "surface.subtle",
              }}
            >
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", mb: 1.5 }}
              >
                Chưa có ngày nào trong lịch trình.
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<AddIcon />}
                onClick={handleAddDay}
                sx={{
                  borderRadius: "8px",
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                Thêm ngày đầu tiên
              </Button>
            </Box>
          )}
        </Box>
      </Collapse>
    </Card>
  );
};
