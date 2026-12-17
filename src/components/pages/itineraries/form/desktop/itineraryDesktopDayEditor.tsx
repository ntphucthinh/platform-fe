import React from "react";
import {
  Box,
  Button,
  Chip,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import type {
  IItineraryDay,
  IItineraryActivity,
  ItineraryDayEditableField,
} from "@/types/pages/itineraries/itinerary";
import { getItineraryDayTitleError } from "@/schemas/itineraries/itinerarySchema";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";
import { ItineraryDayActivitiesList } from "../itineraryDayActivitiesList";

export interface ItineraryDesktopDayEditorProps {
  currentActiveDay: IItineraryDay;
  totalDays: number;
  safeActiveDayIndex: number;
  setActiveDayIndex: React.Dispatch<React.SetStateAction<number>>;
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
}

export const ItineraryDesktopDayEditor: React.FC<
  ItineraryDesktopDayEditorProps
> = ({
  currentActiveDay,
  totalDays,
  safeActiveDayIndex,
  setActiveDayIndex,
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
}) => {
  const { resolveSrc, markFailed, isFallback } = useThemeImageFallback();

  return (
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
          bgcolor: "surface.subtle",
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

          {totalDays > 1 && (
            <Tooltip title="Xóa ngày này">
              <IconButton
                size="small"
                color="error"
                aria-label="Xóa ngày này"
                onClick={() => setDayToDelete(safeActiveDayIndex)}
                sx={(theme) => ({
                  border: `1px solid ${alpha(theme.palette.error.main, 0.35)}`,
                  bgcolor: alpha(theme.palette.error.main, 0.08),
                  "&:hover": {
                    bgcolor: alpha(theme.palette.error.main, 0.16),
                  },
                })}
              >
                <DeleteOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        {/* Day Inputs: Title, Summary & Tips */}
        <TextField
          label="Tiêu đề ngày"
          required
          value={currentActiveDay.title}
          onChange={(e) =>
            handleUpdateDayField(safeActiveDayIndex, "title", e.target.value)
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
            handleUpdateDayField(safeActiveDayIndex, "summary", e.target.value)
          }
          multiline
          rows={2}
          size="small"
          fullWidth
          sx={{
            mb: 2.5,
            "& textarea": { resize: "vertical" },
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
            "& textarea": { resize: "vertical" },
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
              bgcolor: "surface.subtle",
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
                  objectFit: isFallback(currentActiveDay.coverImage) ? "contain" : "cover",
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
                      handleUpdateDayField(safeActiveDayIndex, "coverImage", "")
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

        <ItineraryDayActivitiesList
          dayNumber={currentActiveDay.dayNumber}
          dayIndex={safeActiveDayIndex}
          activities={currentActiveDay.activities}
          onAddActivity={handleOpenAddActivity}
          onEditActivity={handleOpenEditActivity}
          onDeleteActivity={handleDeleteActivity}
        />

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
            onClick={() => setActiveDayIndex((prev) => Math.max(0, prev - 1))}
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
            Đang xem: Ngày {safeActiveDayIndex + 1} / {totalDays} ngày
          </Typography>

          {safeActiveDayIndex < totalDays - 1 ? (
            <Button
              variant="contained"
              size="small"
              endIcon={<NavigateNextIcon />}
              onClick={() =>
                setActiveDayIndex((prev) => Math.min(totalDays - 1, prev + 1))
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
  );
};
