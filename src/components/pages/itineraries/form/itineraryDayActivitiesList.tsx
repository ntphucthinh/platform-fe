import React, { useCallback } from "react";
import {
  Box,
  Button,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import type { IItineraryActivity } from "@/types/pages/itineraries/itinerary";
import { useActivityDragSort } from "@/hooks/itineraries/useActivityDragSort";

export interface ItineraryDayActivitiesListProps {
  dayNumber: number;
  dayIndex: number;
  activities: IItineraryActivity[];
  isMobile?: boolean;
  onAddActivity: (dayIndex: number) => void;
  onEditActivity: (
    dayIndex: number,
    actIndex: number,
    act: IItineraryActivity,
  ) => void;
  onDeleteActivity: (dayIndex: number, actIndex: number) => void;
  onReorderActivity: (
    dayIndex: number,
    fromIndex: number,
    toIndex: number,
  ) => void;
}

export const ItineraryDayActivitiesList: React.FC<
  ItineraryDayActivitiesListProps
> = React.memo(
  ({
    dayNumber,
    dayIndex,
    activities,
    isMobile = false,
    onAddActivity,
    onEditActivity,
    onDeleteActivity,
    onReorderActivity,
  }) => {
    const canReorder = activities.length > 1;

    const handleReorder = useCallback(
      (fromIndex: number, toIndex: number) => {
        onReorderActivity(dayIndex, fromIndex, toIndex);
      },
      [dayIndex, onReorderActivity],
    );

    const {
      draggingIndex,
      isDraggingAny,
      setItemRef,
      startDrag,
      getItemTransform,
    } = useActivityDragSort({
      itemCount: activities.length,
      enabled: canReorder,
      onReorder: handleReorder,
    });

    const handleCardPointerDown = (
      e: React.PointerEvent<HTMLDivElement>,
      actIndex: number,
    ) => {
      if (!canReorder) return;
      if (e.pointerType === "touch") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a, input, textarea, [role='button']")) {
        return;
      }
      startDrag(e, actIndex);
    };

    if (isMobile) {
      return (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1.25,
            userSelect: isDraggingAny ? "none" : "auto",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: "text.secondary",
                letterSpacing: "0.03em",
                textTransform: "uppercase",
              }}
            >
              Hoạt động trong ngày
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: "primary.main",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {activities.length} hoạt động
            </Typography>
          </Box>

          {activities.length === 0 ? (
            <Box
              sx={{
                p: 2.5,
                border: "1px dashed",
                borderColor: "divider",
                borderRadius: "12px",
                textAlign: "center",
                bgcolor: "surface.subtle",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: "text.primary",
                  mb: 0.5,
                }}
              >
                Chưa có hoạt động nào
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: "text.secondary", display: "block" }}
              >
                Bấm &ldquo;Thêm hoạt động&rdquo; bên dưới để bắt đầu lịch trình
                Ngày {dayNumber}.
              </Typography>
            </Box>
          ) : (
            activities.map((act, actIndex) => {
              const isDragging = draggingIndex === actIndex;
              const transform = getItemTransform(actIndex);

              return (
                <Box
                  key={act.id}
                  ref={(el: HTMLDivElement | null) => setItemRef(actIndex, el)}
                  sx={(theme) => ({
                    p: 1.5,
                    borderRadius: "12px",
                    border: "1px solid",
                    borderColor: isDragging ? "primary.main" : "divider",
                    bgcolor: "background.paper",
                    position: "relative",
                    zIndex: isDragging ? 30 : 1,
                    transform: transform ?? "none",
                    transition: isDragging
                      ? "box-shadow 0.15s ease, border-color 0.15s ease"
                      : isDraggingAny
                        ? "transform 200ms cubic-bezier(0.2, 0, 0, 1)"
                        : "none",
                    boxShadow: isDragging
                      ? `0 12px 28px ${alpha(theme.palette.common.black, 0.16)}`
                      : "none",
                    willChange: isDraggingAny ? "transform" : "auto",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                  })}
                >
                  {canReorder && (
                    <Box
                      aria-label="Kéo để sắp xếp lại hoạt động"
                      onPointerDown={(e) => startDrag(e, actIndex)}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        alignSelf: "center",
                        color: isDragging ? "primary.main" : "text.disabled",
                        minWidth: 28,
                        minHeight: 36,
                        ml: -0.5,
                        touchAction: "none",
                        cursor: isDragging ? "grabbing" : "grab",
                        flexShrink: 0,
                      }}
                    >
                      <DragIndicatorIcon sx={{ fontSize: 20 }} />
                    </Box>
                  )}

                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "wrap",
                        mb: 0.5,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: "text.primary",
                          fontSize: "0.8125rem",
                          fontVariantNumeric: "tabular-nums",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.4,
                        }}
                      >
                        <AccessTimeOutlinedIcon sx={{ fontSize: 14 }} />
                        {act.startTime || "Chưa có giờ"}
                      </Typography>
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 700,
                        color: "text.primary",
                        fontSize: "0.875rem",
                        lineHeight: 1.35,
                        wordBreak: "break-word",
                      }}
                    >
                      {act.title}
                    </Typography>

                    {(act.location || act.googleMapsUrl) && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.75,
                          mt: 0.5,
                          flexWrap: "wrap",
                        }}
                      >
                        <Typography
                          {...(act.googleMapsUrl
                            ? {
                                component: "a",
                                href: act.googleMapsUrl,
                                target: "_blank",
                                rel: "noopener noreferrer",
                              }
                            : {})}
                          variant="caption"
                          sx={{
                            color: act.googleMapsUrl
                              ? "primary.main"
                              : "text.secondary",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.25,
                            textDecoration: act.googleMapsUrl
                              ? "underline"
                              : "none",
                          }}
                        >
                          <PlaceOutlinedIcon sx={{ fontSize: 13 }} />
                          {act.location || "Mở Google Maps"}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.75,
                      flexShrink: 0,
                    }}
                  >
                    <IconButton
                      size="small"
                      aria-label="Chỉnh sửa hoạt động"
                      onClick={() => onEditActivity(dayIndex, actIndex, act)}
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: "8px",
                        border: "1px solid",
                        borderColor: "divider",
                        color: "text.secondary",
                      }}
                    >
                      <EditOutlinedIcon sx={{ fontSize: 17 }} />
                    </IconButton>

                    <IconButton
                      size="small"
                      color="error"
                      aria-label="Xóa hoạt động"
                      onClick={() => onDeleteActivity(dayIndex, actIndex)}
                      sx={(theme) => ({
                        width: 36,
                        height: 36,
                        borderRadius: "8px",
                        border: `1px solid ${alpha(
                          theme.palette.error.main,
                          0.35,
                        )}`,
                      })}
                    >
                      <DeleteOutlinedIcon sx={{ fontSize: 17 }} />
                    </IconButton>
                  </Box>
                </Box>
              );
            })
          )}

          <Button
            fullWidth
            variant="outlined"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => onAddActivity(dayIndex)}
            sx={(theme) => ({
              height: 42,
              borderRadius: "8px",
              borderStyle: "dashed",
              bgcolor: alpha(theme.palette.primary.main, 0.06),
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.85rem",
            })}
          >
            Thêm hoạt động
          </Button>
        </Box>
      );
    }

    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1.75,
          userSelect: isDraggingAny ? "none" : "auto",
        }}
      >
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 700, color: "text.primary" }}
        >
          Danh sách hoạt động trong ngày:
        </Typography>

        {activities.length === 0 ? (
          <Box
            sx={{
              p: 3,
              border: "1px dashed",
              borderColor: "divider",
              borderRadius: "10px",
              textAlign: "center",
              bgcolor: "surface.subtle",
            }}
          >
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
              Chưa có hoạt động nào cho ngày {dayNumber}.
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => onAddActivity(dayIndex)}
              sx={{ borderRadius: "6px", textTransform: "none" }}
            >
              Thêm hoạt động đầu tiên
            </Button>
          </Box>
        ) : (
          activities.map((act, actIndex) => {
            const isDragging = draggingIndex === actIndex;
            const transform = getItemTransform(actIndex);

            return (
              <Box
                key={act.id}
                ref={(el: HTMLDivElement | null) => setItemRef(actIndex, el)}
                onPointerDown={(e) => handleCardPointerDown(e, actIndex)}
                sx={(theme) => ({
                  p: 2,
                  borderRadius: "12px",
                  border: 1,
                  borderColor: isDragging ? "primary.main" : "divider",
                  bgcolor: "background.paper",
                  position: "relative",
                  zIndex: isDragging ? 30 : 1,
                  transform: transform ?? "none",
                  transition: isDragging
                    ? "box-shadow 0.15s ease, border-color 0.15s ease"
                    : isDraggingAny
                      ? "transform 200ms cubic-bezier(0.2, 0, 0, 1)"
                      : "border-color 0.15s ease, box-shadow 0.15s ease",
                  boxShadow: isDragging
                    ? `0 14px 32px ${alpha(theme.palette.common.black, 0.14)}`
                    : "none",
                  willChange: isDraggingAny ? "transform" : "auto",
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { xs: "flex-start", sm: "center" },
                  justifyContent: "space-between",
                  gap: 2,
                  cursor: canReorder
                    ? isDragging
                      ? "grabbing"
                      : "grab"
                    : "default",
                  "&:hover": {
                    borderColor: isDragging ? "primary.main" : "text.secondary",
                    boxShadow: isDragging
                      ? `0 14px 32px ${alpha(theme.palette.common.black, 0.14)}`
                      : "0 2px 8px rgba(15, 23, 42, 0.04)",
                  },
                })}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    minWidth: 0,
                  }}
                >
                  {canReorder && (
                    <Tooltip title="Kéo để thay đổi vị trí">
                      <Box
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          startDrag(e, actIndex);
                        }}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          alignSelf: "center",
                          color: isDragging ? "primary.main" : "text.disabled",
                          flexShrink: 0,
                          touchAction: "none",
                          "&:hover": { color: "text.secondary" },
                        }}
                      >
                        <DragIndicatorIcon fontSize="small" />
                      </Box>
                    </Tooltip>
                  )}

                  <Box
                    sx={{
                      px: 1.25,
                      py: 0.6,
                      borderRadius: "8px",
                      bgcolor: "action.hover",
                      color: "text.primary",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      flexShrink: 0,
                    }}
                  >
                    <AccessTimeOutlinedIcon sx={{ fontSize: 16 }} />
                    {act.startTime || "Chưa có giờ"}
                  </Box>

                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "wrap",
                        minWidth: 0,
                      }}
                    >
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 700,
                          color: "text.primary",
                          wordBreak: "break-word",
                        }}
                      >
                        {act.title}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        mt: 0.5,
                        flexWrap: "wrap",
                      }}
                    >
                      {(act.location || act.googleMapsUrl) && (
                        <Typography
                          {...(act.googleMapsUrl
                            ? {
                                component: "a",
                                href: act.googleMapsUrl,
                                target: "_blank",
                                rel: "noopener noreferrer",
                              }
                            : {})}
                          variant="caption"
                          sx={{
                            color: act.googleMapsUrl
                              ? "primary.main"
                              : "text.secondary",
                            display: "flex",
                            alignItems: "center",
                            gap: 0.25,
                            textDecoration: act.googleMapsUrl
                              ? "underline"
                              : "none",
                            "&:hover": act.googleMapsUrl
                              ? { color: "primary.dark" }
                              : {},
                          }}
                        >
                          <PlaceOutlinedIcon sx={{ fontSize: 14 }} />
                          {act.location || "Mở Google Maps"}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Tooltip title="Chỉnh sửa hoạt động">
                    <IconButton
                      size="small"
                      aria-label="Chỉnh sửa hoạt động"
                      onClick={() => onEditActivity(dayIndex, actIndex, act)}
                      sx={{ color: "text.secondary" }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Xóa hoạt động">
                    <IconButton
                      size="small"
                      color="error"
                      aria-label="Xóa hoạt động"
                      onClick={() => onDeleteActivity(dayIndex, actIndex)}
                    >
                      <DeleteOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            );
          })
        )}
      </Box>
    );
  },
);

ItineraryDayActivitiesList.displayName = "ItineraryDayActivitiesList";
