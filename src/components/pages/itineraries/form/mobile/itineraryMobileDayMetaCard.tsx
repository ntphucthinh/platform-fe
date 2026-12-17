import React from "react";
import { Box, Button, Collapse, TextField, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import type {
  IItineraryDay,
  ItineraryDayEditableField,
} from "@/types/pages/itineraries/itinerary";
import { getItineraryDayTitleError } from "@/schemas/itineraries/itinerarySchema";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";

export interface ItineraryMobileDayMetaCardProps {
  day: IItineraryDay;
  dayIndex: number;
  canDeleteDay: boolean;
  hasDayImage: boolean;
  isMetaOpen: boolean;
  onToggleMetaOpen: () => void;
  onUpdateDayField: (
    dayIndex: number,
    field: ItineraryDayEditableField,
    value: string,
  ) => void;
  onRequestDeleteDay: (dayIndex: number) => void;
  dayImageInputRef: React.RefObject<HTMLInputElement | null>;
  onDayImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ItineraryMobileDayMetaCard: React.FC<
  ItineraryMobileDayMetaCardProps
> = React.memo(
  ({
    day,
    dayIndex,
    canDeleteDay,
    hasDayImage,
    isMetaOpen,
    onToggleMetaOpen,
    onUpdateDayField,
    onRequestDeleteDay,
    dayImageInputRef,
    onDayImageUpload,
  }) => {
    const { resolveSrc, markFailed, isFallback } = useThemeImageFallback();

    return (
      <Box
        sx={{
          borderRadius: "12px",
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "surface.subtle",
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
              fontSize: "0.8125rem",
              letterSpacing: "0.02em",
            }}
          >
            NGÀY {day.dayNumber}
          </Typography>

          {canDeleteDay && (
            <Button
              size="small"
              variant="text"
              color="error"
              startIcon={<DeleteOutlinedIcon sx={{ fontSize: 15 }} />}
              onClick={() => onRequestDeleteDay(dayIndex)}
              sx={(theme) => ({
                px: 1,
                py: 0.25,
                minHeight: 28,
                minWidth: 0,
                borderRadius: "8px",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.8125rem",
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
          value={day.title}
          onChange={(e) => onUpdateDayField(dayIndex, "title", e.target.value)}
          error={Boolean(getItineraryDayTitleError(day.title))}
          helperText={getItineraryDayTitleError(day.title)}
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
          onClick={onToggleMetaOpen}
          endIcon={
            isMetaOpen ? (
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
            fontSize: "0.8125rem",
          }}
        >
          <span>Chi tiết ngày (Tóm tắt, ảnh, lưu ý)</span>
        </Button>

        <Collapse in={isMetaOpen}>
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
              value={day.summary || ""}
              onChange={(e) =>
                onUpdateDayField(dayIndex, "summary", e.target.value)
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
                day.dayTipsText !== undefined
                  ? day.dayTipsText
                  : (day.dayTips || []).join("\n")
              }
              onChange={(e) =>
                onUpdateDayField(dayIndex, "dayTipsText", e.target.value)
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
                  src={resolveSrc(day.coverImage)}
                  alt={day.title || "Ảnh ngày"}
                  onError={() => markFailed(day.coverImage)}
                  sx={{
                    width: "100%",
                    height: 110,
                    borderRadius: "8px",
                    objectFit: isFallback(day.coverImage) ? "contain" : "cover",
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
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <input
                    type="file"
                    ref={dayImageInputRef}
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={onDayImageUpload}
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
                        onUpdateDayField(dayIndex, "coverImage", "")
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
    );
  },
);

ItineraryMobileDayMetaCard.displayName = "ItineraryMobileDayMetaCard";
