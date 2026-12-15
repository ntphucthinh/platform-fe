import React, { useState, useRef, useEffect } from "react";
import {
  Card,
  Typography,
  Box,
  Button,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  Collapse,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import type {
  IItineraryDay,
  IItineraryActivity,
} from "@/types/pages/itineraries/itinerary";
import {
  getActivityCategoryStyle,
  formatMinutesToDuration,
} from "@/utils/itineraryUtils";
import { getItineraryDayTitleError } from "@/schemas/itineraries/itinerarySchema";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";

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
    field: "title" | "summary" | "date" | "dayTipsText" | "coverImage",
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
  isMobile = false,
  isExpanded = true,
  onToggleExpand,
}) => {
  const { resolveSrc, markFailed } = useThemeImageFallback();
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
    if (!isMobile) return;
    const activePill = mobileDayPillRefs.current[safeActiveDayIndex];
    if (activePill) {
      activePill.scrollIntoView({
        behavior: "smooth",
        inline: "nearest",
        block: "nearest",
      });
    }
  }, [isMobile, safeActiveDayIndex, days.length]);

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

  const invalidDayCount = days.filter((d) =>
    Boolean(getItineraryDayTitleError(d.title)),
  ).length;

  const handleSelectDayOnMobile = (dayIndex: number) => {
    setActiveDayIndex(dayIndex);
    setIsMobileDayMetaOpen(false);
  };

  if (isMobile) {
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
                    fontSize: "0.72rem",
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
            "& .MuiCollapse-wrapper": {
              minWidth: 0,
            },
            "& .MuiCollapse-wrapperInner": {
              minWidth: 0,
              width: "100%",
            },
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
                        color: isActive
                          ? "primary.contrastText"
                          : "text.primary",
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
                          fontSize: "0.72rem",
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
                {/* Mobile Active Day Header & Collapsible Day Details */}
                <Box
                  sx={{
                    borderRadius: "12px",
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "background.default",
                    p: 1.5,
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.25,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 700,
                        color: "primary.main",
                        fontSize: "0.75rem",
                        letterSpacing: "0.02em",
                      }}
                    >
                      NGÀY {currentActiveDay.dayNumber}
                    </Typography>

                    {days.length > 1 && (
                      <Button
                        size="small"
                        variant="text"
                        color="error"
                        startIcon={<DeleteOutlinedIcon sx={{ fontSize: 15 }} />}
                        onClick={() => setDayToDelete(safeActiveDayIndex)}
                        sx={(theme) => ({
                          px: 1,
                          py: 0.25,
                          minHeight: 28,
                          minWidth: 0,
                          borderRadius: "8px",
                          textTransform: "none",
                          fontWeight: 600,
                          fontSize: "0.75rem",
                          "& .MuiButton-startIcon": { mr: 0.4 },
                          "&:hover": {
                            bgcolor: alpha(theme.palette.error.main, 0.08),
                          },
                        })}
                      >
                        Xóa ngày
                      </Button>
                    )}
                  </Box>

                  <TextField
                    placeholder="Nhập tiêu đề ngày..."
                    required
                    value={currentActiveDay.title}
                    onChange={(e) =>
                      handleUpdateDayField(
                        safeActiveDayIndex,
                        "title",
                        e.target.value,
                      )
                    }
                    error={Boolean(
                      getItineraryDayTitleError(currentActiveDay.title),
                    )}
                    helperText={getItineraryDayTitleError(
                      currentActiveDay.title,
                    )}
                    size="small"
                    fullWidth
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        bgcolor: "background.paper",
                      },
                    }}
                  />

                  <Button
                    fullWidth
                    variant="outlined"
                    size="small"
                    onClick={() => setIsMobileDayMetaOpen((prev) => !prev)}
                    endIcon={
                      isMobileDayMetaOpen ? (
                        <KeyboardArrowUpIcon fontSize="small" />
                      ) : (
                        <KeyboardArrowDownIcon fontSize="small" />
                      )
                    }
                    sx={{
                      justifyContent: "space-between",
                      px: 1.5,
                      py: 0.75,
                      borderRadius: "8px",
                      borderColor: "divider",
                      bgcolor: "background.paper",
                      color: "text.secondary",
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "0.78rem",
                    }}
                  >
                    <span>Chi tiết ngày (Tóm tắt, ảnh, lưu ý)</span>
                  </Button>

                  <Collapse in={isMobileDayMetaOpen}>
                    <Box
                      sx={{
                        pt: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: 1.75,
                      }}
                    >
                      <TextField
                        label="Mô tả / Tóm tắt ngày"
                        value={currentActiveDay.summary || ""}
                        onChange={(e) =>
                          handleUpdateDayField(
                            safeActiveDayIndex,
                            "summary",
                            e.target.value,
                          )
                        }
                        multiline
                        rows={2}
                        size="small"
                        fullWidth
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            bgcolor: "background.paper",
                          },
                        }}
                      />

                      <TextField
                        label="Lưu ý trong ngày"
                        placeholder="Mỗi lưu ý một dòng..."
                        value={
                          currentActiveDay.dayTipsText !== undefined
                            ? currentActiveDay.dayTipsText
                            : (currentActiveDay.dayTips || []).join("\n")
                        }
                        onChange={(e) =>
                          handleUpdateDayField(
                            safeActiveDayIndex,
                            "dayTipsText",
                            e.target.value,
                          )
                        }
                        multiline
                        rows={2}
                        size="small"
                        fullWidth
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            bgcolor: "background.paper",
                          },
                        }}
                      />

                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: "8px",
                          border: "1px dashed",
                          borderColor: "divider",
                          bgcolor: "background.paper",
                          display: "flex",
                          flexDirection: "column",
                          gap: 1.25,
                        }}
                      >
                        {hasDayImage && (
                          <Box
                            component="img"
                            src={resolveSrc(currentActiveDay.coverImage)}
                            alt={currentActiveDay.title || "Ảnh ngày"}
                            onError={() =>
                              markFailed(currentActiveDay.coverImage)
                            }
                            sx={{
                              width: "100%",
                              height: 110,
                              borderRadius: "8px",
                              objectFit: "cover",
                              bgcolor: "action.hover",
                            }}
                          />
                        )}
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 1,
                            flexWrap: "wrap",
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{ color: "text.secondary", fontWeight: 500 }}
                          >
                            Ảnh đại diện của ngày
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <input
                              type="file"
                              ref={dayImageInputRef}
                              accept="image/*"
                              style={{ display: "none" }}
                              onChange={handleDayImageUpload}
                            />
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<CloudUploadOutlinedIcon />}
                              onClick={() => dayImageInputRef.current?.click()}
                              sx={{
                                borderRadius: "8px",
                                textTransform: "none",
                                fontWeight: 600,
                              }}
                            >
                              {hasDayImage ? "Đổi ảnh" : "Chọn ảnh"}
                            </Button>
                            {hasDayImage && (
                              <Button
                                variant="text"
                                size="small"
                                color="error"
                                onClick={() =>
                                  handleUpdateDayField(
                                    safeActiveDayIndex,
                                    "coverImage",
                                    "",
                                  )
                                }
                                sx={{ textTransform: "none" }}
                              >
                                Gỡ
                              </Button>
                            )}
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </Collapse>
                </Box>

                {/* Mobile Activities List */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}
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
                      {currentActiveDay.activities.length} hoạt động
                    </Typography>
                  </Box>

                  {currentActiveDay.activities.length === 0 ? (
                    <Box
                      sx={{
                        p: 2.5,
                        border: "1px dashed",
                        borderColor: "divider",
                        borderRadius: "12px",
                        textAlign: "center",
                        bgcolor: "background.default",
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
                        Bấm &ldquo;Thêm hoạt động&rdquo; bên dưới để bắt đầu
                        lịch trình Ngày {currentActiveDay.dayNumber}.
                      </Typography>
                    </Box>
                  ) : (
                    currentActiveDay.activities.map((act, actIndex) => {
                      const catStyle = getActivityCategoryStyle(
                        act.category || act.type,
                      );
                      return (
                        <Box
                          key={act.id || actIndex}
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
                                  fontSize: "0.78rem",
                                  fontVariantNumeric: "tabular-nums",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 0.4,
                                }}
                              >
                                <AccessTimeOutlinedIcon sx={{ fontSize: 14 }} />
                                {act.time}
                              </Typography>

                              {act.type && (
                                <Chip
                                  label={act.type}
                                  size="small"
                                  sx={{
                                    height: 20,
                                    fontSize: "0.7rem",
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

                            {(act.location || act.duration) && (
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
                                    {...(act.mapUrl
                                      ? {
                                          component: "a",
                                          href: act.mapUrl,
                                          target: "_blank",
                                          rel: "noopener noreferrer",
                                        }
                                      : {})}
                                    variant="caption"
                                    sx={{
                                      color: act.mapUrl
                                        ? "primary.main"
                                        : "text.secondary",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 0.25,
                                      textDecoration: act.mapUrl
                                        ? "underline"
                                        : "none",
                                    }}
                                  >
                                    <PlaceOutlinedIcon sx={{ fontSize: 13 }} />
                                    {act.location}
                                  </Typography>
                                )}
                                {act.duration && (
                                  <Typography
                                    variant="caption"
                                    sx={{ color: "text.secondary" }}
                                  >
                                    •{" "}
                                    {formatMinutesToDuration(act.duration) ||
                                      act.duration}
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
                              onClick={() =>
                                handleOpenEditActivity(
                                  safeActiveDayIndex,
                                  actIndex,
                                  act,
                                )
                              }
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
                              onClick={() =>
                                handleDeleteActivity(
                                  safeActiveDayIndex,
                                  actIndex,
                                )
                              }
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
                    onClick={() => handleOpenAddActivity(safeActiveDayIndex)}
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
              </>
            ) : (
              <Box
                sx={{
                  p: 3,
                  textAlign: "center",
                  borderRadius: "12px",
                  border: "1px dashed",
                  borderColor: "divider",
                  bgcolor: "background.default",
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
                  fontSize: "0.72rem",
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
              fontSize: "0.8rem",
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
                  : "background.default",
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
                    color: isActive ? "primary.contrastText" : "text.secondary",
                    fontSize: "0.72rem",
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
                    fontSize: "0.68rem",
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
            bgcolor: "background.default",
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

      {/* Active Day Content (Focused Single-Day Wizard Sub-Panel) */}
      {currentActiveDay ? (
        <Box
          key={currentActiveDay.id || currentActiveDay.dayNumber}
          sx={{
            borderRadius: "14px",
            border: 1,
            borderColor: "divider",
            bgcolor: "background.paper",
            overflow: "hidden",
            animation: "fadeInDay 0.2s ease-out",
            "@keyframes fadeInDay": {
              from: { opacity: 0, transform: "translateY(4px)" },
              to: { opacity: 1, transform: "translateY(0)" },
            },
          }}
        >
          {/* Day Header Banner */}
          <Box
            sx={{
              bgcolor: "background.default",
              p: { xs: 2, sm: 2.5 },
              borderBottom: 1,
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1.5,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={(theme) => ({
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  bgcolor: alpha(theme.palette.primary.main, 0.14),
                  color: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: "0.95rem",
                })}
              >
                {currentActiveDay.dayNumber}
              </Box>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  fontSize: "1.05rem",
                }}
              >
                {displayActiveDayTitle}
              </Typography>
              <Chip
                label={`${currentActiveDay.activities.length} hoạt động`}
                size="small"
                sx={(theme) => ({
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: "primary.main",
                  fontWeight: 600,
                  fontSize: "0.75rem",
                })}
              />
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() => handleOpenAddActivity(safeActiveDayIndex)}
                sx={{
                  borderRadius: "6px",
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                Thêm hoạt động
              </Button>

              {days.length > 1 && (
                <Tooltip title="Xóa ngày này">
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => setDayToDelete(safeActiveDayIndex)}
                    sx={(theme) => ({
                      border: `1px solid ${alpha(theme.palette.error.main, 0.35)}`,
                      bgcolor: alpha(theme.palette.error.main, 0.08),
                      "&:hover": { bgcolor: alpha(theme.palette.error.main, 0.16) },
                    })}
                  >
                    <DeleteOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          </Box>

          <Box sx={{ p: { xs: 2, sm: 3 } }}>
            {/* Day Inputs: Title & Summary */}
            <TextField
              label="Tiêu đề ngày"
              required
              value={currentActiveDay.title}
              onChange={(e) =>
                handleUpdateDayField(
                  safeActiveDayIndex,
                  "title",
                  e.target.value,
                )
              }
              error={Boolean(getItineraryDayTitleError(currentActiveDay.title))}
              helperText={getItineraryDayTitleError(currentActiveDay.title)}
              size="small"
              fullWidth
              sx={{ mb: 2.5 }}
            />

            <TextField
              label="Mô tả / Tóm tắt ngày"
              value={currentActiveDay.summary || ""}
              onChange={(e) =>
                handleUpdateDayField(
                  safeActiveDayIndex,
                  "summary",
                  e.target.value,
                )
              }
              multiline
              rows={2}
              size="small"
              fullWidth
              sx={{
                mb: 2.5,
                "& textarea": {
                  resize: "vertical",
                },
              }}
            />

            <TextField
              label="Lưu ý trong ngày"
              placeholder="Nhập các lưu ý đặc thù riêng cho ngày này (mỗi lưu ý một dòng)..."
              value={
                currentActiveDay.dayTipsText !== undefined
                  ? currentActiveDay.dayTipsText
                  : (currentActiveDay.dayTips || []).join("\n")
              }
              onChange={(e) =>
                handleUpdateDayField(
                  safeActiveDayIndex,
                  "dayTipsText",
                  e.target.value,
                )
              }
              multiline
              rows={3}
              size="small"
              fullWidth
              helperText="Mỗi dòng là một lưu ý riêng cho ngày này (hiển thị ở thẻ Lưu ý trong ngày khi xem trước)"
              sx={{
                mb: 3,
                "& textarea": {
                  resize: "vertical",
                },
              }}
            />

            {/* Day Cover Image */}
            <Box sx={{ mb: 3 }}>
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: "text.secondary", mb: 1 }}
              >
                Hình ảnh đại diện cho ngày (Tùy chọn)
              </Typography>
              <Box
                sx={{
                  p: 2,
                  borderRadius: "10px",
                  border: "1px dashed",
                  borderColor: "divider",
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { xs: "flex-start", sm: "center" },
                  gap: 2,
                  bgcolor: "background.default",
                }}
              >
                {hasDayImage && (
                  <Box
                    component="img"
                    src={resolveSrc(currentActiveDay.coverImage)}
                    alt={currentActiveDay.title || "Ảnh ngày"}
                    onError={() => markFailed(currentActiveDay.coverImage)}
                    sx={{
                      width: { xs: "100%", sm: 140 },
                      height: 95,
                      borderRadius: "8px",
                      objectFit: "cover",
                      border: 1,
                      borderColor: "divider",
                      bgcolor: "action.hover",
                      flexShrink: 0,
                    }}
                  />
                )}

                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", fontSize: "0.85rem", mb: 1.5 }}
                  >
                    {hasDayImage
                      ? "Hình ảnh này sẽ đại diện cho ngày trong phần tóm tắt và xem trước lịch trình."
                      : "Chưa có ảnh đại diện cho ngày này. Bạn có thể tải lên ảnh chụp nổi bật nhất trong ngày."}
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      flexWrap: "wrap",
                    }}
                  >
                    <input
                      type="file"
                      ref={dayImageInputRef}
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleDayImageUpload}
                    />
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<CloudUploadOutlinedIcon />}
                      onClick={() => dayImageInputRef.current?.click()}
                      sx={{
                        borderRadius: "6px",
                        textTransform: "none",
                        fontWeight: 600,
                      }}
                    >
                      {hasDayImage ? "Đổi ảnh khác" : "Tải ảnh lên"}
                    </Button>

                    {hasDayImage && (
                      <Button
                        variant="text"
                        size="small"
                        color="error"
                        startIcon={<DeleteOutlinedIcon />}
                        onClick={() =>
                          handleUpdateDayField(
                            safeActiveDayIndex,
                            "coverImage",
                            "",
                          )
                        }
                        sx={{ textTransform: "none" }}
                      >
                        Gỡ ảnh
                      </Button>
                    )}
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* Day Activities List */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.75 }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, color: "text.primary" }}
              >
                Danh sách hoạt động trong ngày:
              </Typography>

              {currentActiveDay.activities.length === 0 ? (
                <Box
                  sx={{
                    p: 3,
                    border: "1px dashed",
                    borderColor: "divider",
                    borderRadius: "10px",
                    textAlign: "center",
                    bgcolor: "background.default",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", mb: 1 }}
                  >
                    Chưa có hoạt động nào cho ngày{" "}
                    {currentActiveDay.dayNumber}.
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenAddActivity(safeActiveDayIndex)}
                    sx={{ borderRadius: "6px", textTransform: "none" }}
                  >
                    Thêm hoạt động đầu tiên
                  </Button>
                </Box>
              ) : (
                currentActiveDay.activities.map((act, actIndex) => {
                  const catStyle = getActivityCategoryStyle(
                    act.category || act.type,
                  );
                  return (
                    <Box
                      key={act.id || actIndex}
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
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        {/* Time badge */}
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
                          {act.time}
                        </Box>

                        {/* Activity Info */}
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
                            {act.type && (
                              <Chip
                                label={act.type}
                                size="small"
                                sx={{
                                    height: 22,
                                    fontSize: "0.72rem",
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
                                {...(act.mapUrl
                                  ? {
                                      component: "a",
                                      href: act.mapUrl,
                                      target: "_blank",
                                      rel: "noopener noreferrer",
                                    }
                                  : {})}
                                variant="caption"
                                sx={{
                                  color: act.mapUrl
                                    ? "primary.main"
                                    : "text.secondary",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 0.25,
                                  textDecoration: act.mapUrl
                                    ? "underline"
                                    : "none",
                                  "&:hover": act.mapUrl
                                    ? { color: "primary.dark" }
                                    : {},
                                }}
                              >
                                <PlaceOutlinedIcon sx={{ fontSize: 14 }} />
                                {act.location}
                              </Typography>
                            )}
                            {act.duration && (
                              <Typography
                                variant="caption"
                                sx={{ color: "text.secondary" }}
                              >
                                •{" "}
                                {formatMinutesToDuration(act.duration) ||
                                  act.duration}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </Box>

                      {/* Actions */}
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Tooltip title="Chỉnh sửa hoạt động">
                          <IconButton
                            size="small"
                            onClick={() =>
                              handleOpenEditActivity(
                                safeActiveDayIndex,
                                actIndex,
                                act,
                              )
                            }
                            sx={{ color: "text.secondary" }}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Xóa hoạt động">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() =>
                              handleDeleteActivity(
                                safeActiveDayIndex,
                                actIndex,
                              )
                            }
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

            {/* Day Wizard Stepper Navigation Footer */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mt: 3.5,
                pt: 2.5,
                borderTop: 1,
                borderColor: "divider",
                flexWrap: "wrap",
                gap: 1.5,
              }}
            >
              <Button
                variant="outlined"
                size="small"
                startIcon={<NavigateBeforeIcon />}
                disabled={safeActiveDayIndex === 0}
                onClick={() =>
                  setActiveDayIndex((prev) => Math.max(0, prev - 1))
                }
                sx={{
                  borderRadius: "8px",
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                Ngày trước
              </Button>

              <Typography
                variant="caption"
                sx={{ color: "text.secondary", fontWeight: 600 }}
              >
                Đang xem: Ngày {safeActiveDayIndex + 1} / {days.length} ngày
              </Typography>

              {safeActiveDayIndex < days.length - 1 ? (
                <Button
                  variant="contained"
                  size="small"
                  endIcon={<NavigateNextIcon />}
                  onClick={() =>
                    setActiveDayIndex((prev) =>
                      Math.min(days.length - 1, prev + 1),
                    )
                  }
                  sx={{
                    borderRadius: "8px",
                    textTransform: "none",
                    fontWeight: 600,
                    boxShadow: "none",
                  }}
                >
                  Ngày {safeActiveDayIndex + 2} tiếp theo
                </Button>
              ) : (
                <Button
                  variant="outlined"
                  color="primary"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={handleAddDay}
                  sx={{
                    borderRadius: "8px",
                    textTransform: "none",
                    fontWeight: 600,
                  }}
                >
                  Thêm ngày mới
                </Button>
              )}
            </Box>
          </Box>
        </Box>
      ) : (
        <Box
          sx={{
            p: 4,
            textAlign: "center",
            borderRadius: "12px",
            border: "1px dashed",
            borderColor: "divider",
            bgcolor: "background.default",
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
