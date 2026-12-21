import React from "react";
import {
  Box,
  Button,
  Card,
  Chip,
  Collapse,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import type {
  IItineraryDay,
  IItineraryActivity,
  ItineraryDayEditableField,
} from "@/types/pages/itineraries/itinerary";
import { getItineraryDayTitleError } from "@/schemas/itineraries/itinerarySchema";
import { ItineraryMobileDaysSection } from "./mobile/itineraryMobileDaysSection";
import { ItineraryDesktopDayEditor } from "./desktop/itineraryDesktopDayEditor";

export interface ItineraryDaysSectionProps {
  days: IItineraryDay[];
  safeActiveDayIndex: number;
  setActiveDayIndex: React.Dispatch<React.SetStateAction<number>>;
  currentActiveDay?: IItineraryDay;
  hasDayImage: boolean;
  displayActiveDayTitle: string;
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
  isMobile?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export const ItineraryDaysSection: React.FC<ItineraryDaysSectionProps> = ({
  days,
  safeActiveDayIndex,
  setActiveDayIndex,
  currentActiveDay,
  hasDayImage,
  displayActiveDayTitle,
  handleAddDay,
  handleUpdateDayField,
  setDayToDelete,
  dayImageInputRef,
  handleDayImageUpload,
  handleOpenAddActivity,
  handleOpenEditActivity,
  handleDeleteActivity,
  handleReorderActivity,
  isMobile = false,
  isExpanded = true,
  onToggleExpand,
}) => {
  const invalidDayCount = days.filter((d) =>
    Boolean(getItineraryDayTitleError(d.title)),
  ).length;

  if (isMobile) {
    return (
      <ItineraryMobileDaysSection
        days={days}
        safeActiveDayIndex={safeActiveDayIndex}
        setActiveDayIndex={setActiveDayIndex}
        currentActiveDay={currentActiveDay}
        hasDayImage={hasDayImage}
        invalidDayCount={invalidDayCount}
        isExpanded={isExpanded}
        onToggleExpand={onToggleExpand}
        handleAddDay={handleAddDay}
        handleUpdateDayField={handleUpdateDayField}
        setDayToDelete={setDayToDelete}
        dayImageInputRef={dayImageInputRef}
        handleDayImageUpload={handleDayImageUpload}
        handleOpenAddActivity={handleOpenAddActivity}
        handleOpenEditActivity={handleOpenEditActivity}
        handleDeleteActivity={handleDeleteActivity}
        handleReorderActivity={handleReorderActivity}
      />
    );
  }

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: "14px",
        border: 1,
        borderColor: invalidDayCount > 0 ? "error.main" : "divider",
        bgcolor: "background.paper",
        overflow: "hidden",
      }}
    >
      {/* Desktop Collapsible Accordion Header */}
      <Box
        onClick={onToggleExpand}
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggleExpand?.();
          }
        }}
        sx={{
          px: 3.5,
          py: 2.25,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.5,
          cursor: "pointer",
          transition: "background-color 0.15s ease",
          "&:hover": { bgcolor: "action.hover" },
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: "text.primary",
                fontSize: "1.15rem",
                lineHeight: 1.3,
              }}
            >
              2. Chi tiết lịch trình theo từng ngày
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
              mt: 0.25,
              fontWeight: 500,
              fontSize: "0.8125rem",
              display: "block",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {days.length} ngày {Math.max(0, days.length - 1)} đêm
            {currentActiveDay
              ? ` · Đang xem Ngày ${currentActiveDay.dayNumber}`
              : ""}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={(e) => {
              e.stopPropagation();
              if (!isExpanded) onToggleExpand?.();
              handleAddDay();
            }}
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              fontWeight: 600,
              boxShadow: "none",
            }}
          >
            Thêm ngày mới
          </Button>
          {isExpanded ? (
            <KeyboardArrowUpIcon sx={{ color: "text.secondary" }} />
          ) : (
            <KeyboardArrowDownIcon sx={{ color: "text.secondary" }} />
          )}
        </Box>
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
            px: 3.5,
            py: 3,
            borderTop: "1px solid",
            borderColor: "divider",
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
            minWidth: 0,
            width: "100%",
          }}
        >
          {/* Day Tabs Strip for Tabbed Wizard Authoring */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              overflowX: "auto",
              pb: 1,
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "thin",
              "&::-webkit-scrollbar": { height: 6 },
              "&::-webkit-scrollbar-thumb": {
                bgcolor: "divider",
                borderRadius: "3px",
              },
            }}
          >
            {days.map((day, dayIndex) => {
              const isActive = dayIndex === safeActiveDayIndex;
              return (
                <Box
                  key={day.id || day.dayNumber}
                  sx={(theme) => ({
                    display: "inline-flex",
                    alignItems: "center",
                    flexShrink: 0,
                    borderRadius: "12px",
                    border: "1px solid",
                    borderColor: isActive ? "primary.main" : "divider",
                    bgcolor: isActive
                      ? alpha(theme.palette.primary.main, 0.1)
                      : "surface.subtle",
                    transition: "all 0.15s ease-in-out",
                    overflow: "hidden",
                    height: 40,
                    boxShadow: isActive
                      ? `0 2px 6px ${alpha(theme.palette.primary.main, 0.18)}`
                      : "none",
                  })}
                >
                  <Box
                    component="button"
                    type="button"
                    onClick={() => setActiveDayIndex(dayIndex)}
                    sx={(theme) => ({
                      border: "none",
                      bgcolor: "transparent",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 1,
                      px: 1.5,
                      height: "100%",
                      color: isActive ? "primary.main" : "text.primary",
                      fontWeight: isActive ? 700 : 500,
                      fontSize: "0.875rem",
                      whiteSpace: "nowrap",
                      outline: "none",
                      "&:hover": {
                        bgcolor: isActive
                          ? alpha(theme.palette.primary.main, 0.12)
                          : "action.hover",
                      },
                    })}
                  >
                    <Box
                      sx={{
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        bgcolor: isActive ? "primary.main" : "divider",
                        color: isActive
                          ? "primary.contrastText"
                          : "text.secondary",
                        fontSize: "0.8125rem",
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {day.dayNumber}
                    </Box>
                    <span>Ngày {day.dayNumber}</span>
                    <Chip
                      label={day.activities?.length || 0}
                      size="small"
                      sx={(theme) => ({
                        height: 18,
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        bgcolor: isActive
                          ? alpha(theme.palette.primary.main, 0.16)
                          : "action.hover",
                        color: isActive ? "primary.main" : "text.secondary",
                        borderRadius: "6px",
                        px: 0.25,
                        pointerEvents: "none",
                      })}
                    />
                  </Box>

                  {days.length > 1 && (
                    <Tooltip title="Xóa ngày này">
                      <IconButton
                        size="small"
                        aria-label="Xóa ngày này"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDayToDelete(dayIndex);
                        }}
                        sx={(theme) => ({
                          mr: 0.75,
                          p: 0.5,
                          color: "text.disabled",
                          borderRadius: "6px",
                          transition: "all 0.15s ease",
                          "&:hover": {
                            color: "error.main",
                            bgcolor: alpha(theme.palette.error.main, 0.12),
                          },
                        })}
                      >
                        <DeleteOutlinedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              );
            })}

            <Button
              variant="outlined"
              size="small"
              startIcon={<AddIcon fontSize="small" />}
              onClick={handleAddDay}
              sx={(theme) => ({
                flexShrink: 0,
                borderRadius: "12px",
                borderStyle: "dashed",
                borderColor: "divider",
                textTransform: "none",
                fontWeight: 600,
                height: 40,
                px: 1.75,
                color: "text.secondary",
                bgcolor: "surface.subtle",
                "&:hover": {
                  borderColor: "primary.main",
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  color: "primary.main",
                },
              })}
            >
              Ngày mới
            </Button>
          </Box>

          {currentActiveDay ? (
            <ItineraryDesktopDayEditor
              currentActiveDay={currentActiveDay}
              totalDays={days.length}
              safeActiveDayIndex={safeActiveDayIndex}
              setActiveDayIndex={setActiveDayIndex}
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
            />
          ) : (
            <Box
              sx={{
                p: 4,
                textAlign: "center",
                borderRadius: "12px",
                border: "1px dashed",
                borderColor: "divider",
                bgcolor: "surface.subtle",
              }}
            >
              <Typography variant="body1" sx={{ color: "text.secondary", mb: 2 }}>
                Chưa có ngày nào trong lịch trình.
              </Typography>
              <Button
                variant="contained"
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
