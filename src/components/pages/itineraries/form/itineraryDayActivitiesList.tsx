import React from "react";
import {
  Box,
  Button,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { getItineraryActivityLabel } from "@/constants/itinerary";
import type { IItineraryActivity } from "@/types/pages/itineraries/itinerary";
import {
  getActivityCategoryStyle,
  formatMinutesToDuration,
} from "@/utils/itineraryUtils";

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
  }) => {
    if (isMobile) {
      return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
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
              const catStyle = getActivityCategoryStyle(
                act.activityCategory,
              );
              return (
                <Box
                  key={act.id}
                  sx={{
                    p: 1.5,
                    borderRadius: "12px",
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "background.paper",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 1.25,
                  }}
                >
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
                        {act.startTime}
                      </Typography>

                      {act.activityCategory && (
                        <Chip
                          label={getItineraryActivityLabel(act.activityCategory)}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            borderRadius: "4px",
                            bgcolor: catStyle.bg,
                            color: catStyle.text,
                            border: `1px solid ${catStyle.border}`,
                          }}
                        />
                      )}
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

                    {(act.location || act.durationMinutes) && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.75,
                          mt: 0.5,
                          flexWrap: "wrap",
                        }}
                      >
                        {act.location && (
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
                              textDecoration: act.googleMapsUrl ? "underline" : "none",
                            }}
                          >
                            <PlaceOutlinedIcon sx={{ fontSize: 13 }} />
                            {act.location}
                          </Typography>
                        )}
                        {act.durationMinutes && (
                          <Typography
                            variant="caption"
                            sx={{ color: "text.secondary" }}
                          >
                            •{" "}
                            {formatMinutesToDuration(act.durationMinutes) ||
                              act.durationMinutes}
                          </Typography>
                        )}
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
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.75 }}>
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
            const catStyle = getActivityCategoryStyle(act.activityCategory);
            return (
              <Box
                key={act.id}
                sx={{
                  p: 2,
                  borderRadius: "12px",
                  border: 1,
                  borderColor: "divider",
                  bgcolor: "background.paper",
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { xs: "flex-start", sm: "center" },
                  justifyContent: "space-between",
                  gap: 2,
                  transition: "all 0.15s ease",
                  "&:hover": {
                    borderColor: "text.secondary",
                    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
                  },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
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
                    {act.startTime}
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
                      {act.activityCategory && (
                        <Chip
                          label={getItineraryActivityLabel(act.activityCategory)}
                          size="small"
                          sx={{
                            height: 22,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            bgcolor: catStyle.bg,
                            color: catStyle.text,
                            border: `1px solid ${catStyle.border}`,
                          }}
                        />
                      )}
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
                      {act.location && (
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
                            textDecoration: act.googleMapsUrl ? "underline" : "none",
                            "&:hover": act.googleMapsUrl
                              ? { color: "primary.dark" }
                              : {},
                          }}
                        >
                          <PlaceOutlinedIcon sx={{ fontSize: 14 }} />
                          {act.location}
                        </Typography>
                      )}
                      {act.durationMinutes && (
                        <Typography
                          variant="caption"
                          sx={{ color: "text.secondary" }}
                        >
                          •{" "}
                          {formatMinutesToDuration(act.durationMinutes) ||
                            act.durationMinutes}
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
