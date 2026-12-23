import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Checkbox,
  Drawer,
  IconButton,
  Slide,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import LaunchOutlinedIcon from "@mui/icons-material/LaunchOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import type { IItineraryDay } from "@/types/pages/itineraries/itinerary";
import { canSelectActivityForRoute } from "@/utils/itineraryUtils";

export interface ItineraryMobileRouteBarProps {
  day: IItineraryDay;
  selectedActivityIds: number[];
  googleMapsRouteUrl: string | null;
  validStopsCount: number;
  isLoading: boolean;
  error: string | null;
  onRefetch: () => Promise<unknown> | void;
  onToggleRouteActivity: (activityId: number) => void;
  onSelectAllActivities: () => void;
  onClearActivities: () => void;
  variant?: "page" | "dialog";
}

export const ItineraryMobileRouteBar: React.FC<ItineraryMobileRouteBarProps> = ({
  day,
  selectedActivityIds,
  googleMapsRouteUrl,
  validStopsCount,
  isLoading,
  error,
  onRefetch,
  onToggleRouteActivity,
  onSelectAllActivities,
  onClearActivities,
  variant = "page",
}) => {
  const [openedForDayNumber, setOpenedForDayNumber] = useState<number | null>(null);

  const sortedActivities = useMemo(
    () => [...(day.activities || [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [day.activities],
  );

  const selectableCount = useMemo(
    () => sortedActivities.filter((activity) => canSelectActivityForRoute(activity)).length,
    [sortedActivities],
  );

  const isVisible = validStopsCount > 0;
  const isSheetOpen = isVisible && openedForDayNumber === day.dayNumber;
  const allSelected = selectableCount > 0 && validStopsCount >= selectableCount;
  const isDialog = variant === "dialog";

  const handleCloseSheet = () => {
    setOpenedForDayNumber(null);
  };

  const handleClearActivities = () => {
    setOpenedForDayNumber(null);
    onClearActivities();
  };

  const handleToggleActivityInSheet = (activityId: number, isCurrentlyChecked: boolean) => {
    if (isCurrentlyChecked && validStopsCount <= 1) {
      setOpenedForDayNumber(null);
    }
    onToggleRouteActivity(activityId);
  };

  return (
    <>
      <Slide direction="up" in={isVisible} mountOnEnter unmountOnExit>
        <Box
          role="region"
          aria-label="Thanh mở cung đường Google Maps"
          sx={(theme) => ({
            display: { xs: "block", lg: "none" },
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: isDialog ? theme.zIndex.modal + 1 : theme.zIndex.appBar + 1,
            bgcolor: alpha(theme.palette.background.paper, 0.96),
            backdropFilter: "blur(8px)",
            borderTop: 1,
            borderColor: "divider",
            px: { xs: 1.5, sm: 2.5 },
            pt: 1.25,
            pb: "calc(10px + env(safe-area-inset-bottom, 0px))",
            boxShadow:
              theme.palette.mode === "dark"
                ? "0 -4px 16px rgba(0, 0, 0, 0.36)"
                : "0 -2px 12px rgba(23, 32, 51, 0.08)",
          })}
        >
          {error && validStopsCount >= 2 && (
            <Alert
              severity="error"
              sx={{
                mb: 1,
                py: 0.25,
                borderRadius: "8px",
                alignItems: "center",
                "& .MuiAlert-message": { fontSize: "0.8125rem" },
              }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => {
                    void onRefetch();
                  }}
                  sx={{ textTransform: "none", fontWeight: 700, whiteSpace: "nowrap" }}
                >
                  Thử lại
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              maxWidth: 960,
              mx: "auto",
            }}
          >
            <ButtonBase
              type="button"
              onClick={() => setOpenedForDayNumber(day.dayNumber)}
              aria-label={`Xem và chỉnh sửa ${validStopsCount} địa điểm đã chọn`}
              aria-expanded={isSheetOpen}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "left",
                minWidth: 0,
                flex: 1,
                py: 0.5,
                px: 1,
                ml: -1,
                borderRadius: "8px",
                transition: "background-color 0.15s ease",
                "&:hover": {
                  bgcolor: "action.hover",
                },
                "&:focus-visible": {
                  outline: "2px solid",
                  outlineColor: "primary.main",
                  outlineOffset: 2,
                },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}>
                <Box
                  component="span"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minWidth: 22,
                    height: 22,
                    px: 0.75,
                    borderRadius: "12px",
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    fontVariantNumeric: "tabular-nums",
                    flexShrink: 0,
                  }}
                >
                  {validStopsCount}
                </Box>
                <Typography
                  component="span"
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: "text.primary",
                    lineHeight: 1.25,
                    whiteSpace: "nowrap",
                  }}
                >
                  điểm đã chọn
                </Typography>
                <KeyboardArrowUpIcon
                  sx={{ fontSize: 18, color: "text.secondary", flexShrink: 0 }}
                />
              </Box>

              <Typography
                component="span"
                sx={{
                  fontSize: "0.8125rem",
                  color: "text.secondary",
                  lineHeight: 1.3,
                  mt: 0.2,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  maxWidth: "100%",
                }}
              >
                {validStopsCount < 2
                  ? "Chọn thêm ít nhất 1 điểm"
                  : "Chạm để xem / đổi điểm"}
              </Typography>
            </ButtonBase>

            <Button
              component="a"
              href={googleMapsRouteUrl || undefined}
              target="_blank"
              rel="noopener noreferrer"
              variant="contained"
              color="primary"
              disabled={!googleMapsRouteUrl}
              loading={isLoading}
              startIcon={<MapOutlinedIcon sx={{ fontSize: 18 }} />}
              endIcon={<LaunchOutlinedIcon sx={{ fontSize: 15 }} />}
              sx={{
                minHeight: 42,
                px: { xs: 1.75, sm: 2.25 },
                borderRadius: "8px",
                fontWeight: 700,
                fontSize: "0.85rem",
                textTransform: "none",
                whiteSpace: "nowrap",
                flexShrink: 0,
                boxShadow: "none",
                "&:hover": {
                  bgcolor: "primary.dark",
                  boxShadow: "none",
                },
                "&.Mui-disabled": {
                  bgcolor: "action.disabledBackground",
                  color: "text.disabled",
                },
              }}
            >
              Mở Maps ({validStopsCount})
            </Button>
          </Box>
        </Box>
      </Slide>

      <Drawer
        anchor="bottom"
        open={isSheetOpen}
        onClose={handleCloseSheet}
        sx={(theme) => ({
          display: { xs: "block", lg: "none" },
          zIndex: isDialog ? theme.zIndex.modal + 2 : theme.zIndex.modal,
        })}
        slotProps={{
          paper: {
            sx: {
              borderTopLeftRadius: "16px",
              borderTopRightRadius: "16px",
              maxHeight: "78vh",
              bgcolor: "background.paper",
              backgroundImage: "none",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            },
          },
        }}
      >
        {/* Sheet Header */}
        <Box
          sx={{
            px: 2,
            pt: 1.25,
            pb: 1.5,
            borderBottom: 1,
            borderColor: "divider",
            flexShrink: 0,
          }}
        >
          <Box
            sx={{
              width: 36,
              height: 4,
              borderRadius: "4px",
              bgcolor: "divider",
              mx: "auto",
              mb: 1.25,
            }}
          />

          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 1.5,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                component="h2"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  fontSize: "1rem",
                  lineHeight: 1.3,
                }}
              >
                Cung đường Ngày {day.dayNumber}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.8125rem",
                  mt: 0.25,
                }}
              >
                Đã chọn {validStopsCount}/{selectableCount} địa điểm có vị trí · Theo thứ tự hoạt động
              </Typography>
            </Box>

            <IconButton
              size="small"
              onClick={handleCloseSheet}
              aria-label="Đóng danh sách địa điểm"
              sx={{
                color: "text.secondary",
                border: 1,
                borderColor: "divider",
                width: 34,
                height: 34,
                flexShrink: 0,
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1.25 }}>
            <Button
              size="small"
              variant="outlined"
              color="primary"
              disabled={selectableCount === 0}
              onClick={allSelected ? handleClearActivities : onSelectAllActivities}
              sx={{
                borderRadius: "6px",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.8125rem",
                minHeight: 32,
                px: 1.5,
              }}
            >
              {allSelected ? "Bỏ chọn tất cả" : "Chọn tất cả"}
            </Button>

            {validStopsCount > 0 && !allSelected && (
              <Button
                size="small"
                variant="text"
                onClick={handleClearActivities}
                sx={{
                  borderRadius: "6px",
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  color: "text.secondary",
                  minHeight: 32,
                  px: 1.25,
                }}
              >
                Bỏ chọn
              </Button>
            )}
          </Box>
        </Box>

        {/* Scrollable Activity List */}
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            px: 1,
            py: 0.5,
          }}
        >
          {sortedActivities.map((activity, index) => {
            const isSelectable = canSelectActivityForRoute(activity);
            const isChecked = isSelectable && selectedActivityIds.includes(activity.id);

            return (
              <Box
                key={activity.id}
                component="label"
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 1,
                  px: 1,
                  py: 1.25,
                  borderBottom: index === sortedActivities.length - 1 ? 0 : 1,
                  borderColor: "divider",
                  cursor: isSelectable ? "pointer" : "not-allowed",
                  opacity: isSelectable ? 1 : 0.5,
                  borderRadius: "8px",
                  "&:hover": isSelectable ? { bgcolor: "action.hover" } : undefined,
                }}
              >
                <Checkbox
                  size="small"
                  checked={isChecked}
                  disabled={!isSelectable}
                  onChange={() => handleToggleActivityInSheet(activity.id, isChecked)}
                  sx={{ p: 0.5, mt: -0.25, flexShrink: 0 }}
                  slotProps={{
                    input: {
                      "aria-label": `Chọn ${activity.title} vào cung đường`,
                    },
                  }}
                />

                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      minWidth: 0,
                    }}
                  >
                    <Typography
                      component="span"
                      sx={{
                        fontSize: "0.8125rem",
                        fontWeight: 700,
                        color: activity.startTime ? "primary.main" : "text.secondary",
                        fontVariantNumeric: "tabular-nums",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      {activity.startTime || "Chưa có giờ"}
                    </Typography>
                    <Typography
                      component="span"
                      sx={{
                        fontSize: "0.875rem",
                        fontWeight: 600,
                        color: "text.primary",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {activity.title}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      mt: 0.35,
                      color: "text.secondary",
                    }}
                  >
                    <PlaceOutlinedIcon
                      sx={{
                        fontSize: 14,
                        color: isSelectable ? "text.secondary" : "text.disabled",
                        flexShrink: 0,
                      }}
                    />
                    <Typography
                      component="span"
                      sx={{
                        fontSize: "0.8125rem",
                        color: "inherit",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {activity.location ||
                        (isSelectable
                          ? "Đã gắn link Google Maps"
                          : "Chưa gắn vị trí Google Maps")}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>

        {/* Sheet Footer */}
        <Box
          sx={{
            px: 2,
            pt: 1.5,
            pb: "calc(14px + env(safe-area-inset-bottom, 0px))",
            borderTop: 1,
            borderColor: "divider",
            bgcolor: "background.paper",
            flexShrink: 0,
          }}
        >
          {error && validStopsCount >= 2 && (
            <Alert
              severity="error"
              sx={{ mb: 1.25, borderRadius: "8px" }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => {
                    void onRefetch();
                  }}
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  Thử lại
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          <Button
            component="a"
            href={googleMapsRouteUrl || undefined}
            target="_blank"
            rel="noopener noreferrer"
            variant="contained"
            color="primary"
            disabled={!googleMapsRouteUrl}
            loading={isLoading}
            startIcon={<MapOutlinedIcon sx={{ fontSize: 20 }} />}
            endIcon={<LaunchOutlinedIcon sx={{ fontSize: 16 }} />}
            sx={{
              width: "100%",
              minHeight: 44,
              borderRadius: "10px",
              fontWeight: 700,
              fontSize: "0.875rem",
              textTransform: "none",
              boxShadow: "none",
              "&:hover": {
                bgcolor: "primary.dark",
                boxShadow: "none",
              },
              "&.Mui-disabled": {
                bgcolor: "action.disabledBackground",
                color: "text.disabled",
              },
            }}
          >
            Mở cung đường trên Google Maps ({validStopsCount})
          </Button>
        </Box>
      </Drawer>
    </>
  );
};
