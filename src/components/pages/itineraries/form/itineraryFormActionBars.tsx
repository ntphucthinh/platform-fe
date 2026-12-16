import React from "react";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

export interface ItineraryFormTopBarProps {
  isMobile: boolean;
  isEdit: boolean;
  isBusy: boolean;
  title: string;
  onCancel: () => void;
  onOpenPreview: () => void;
  onSave: () => void;
}

export const ItineraryFormTopBar: React.FC<ItineraryFormTopBarProps> =
  React.memo(
    ({
      isMobile,
      isEdit,
      isBusy,
      title,
      onCancel,
      onOpenPreview,
      onSave,
    }) => {
      if (isMobile) {
        return (
          <Box sx={{ display: "flex", alignItems: "center" }}>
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
        );
      }

      return (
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
                Thiết lập thông tin chuyến đi và các hoạt động chi tiết theo
                từng ngày.
              </Typography>
            </Box>
          </Box>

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
              onClick={onOpenPreview}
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
              onClick={onSave}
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
      );
    },
  );

ItineraryFormTopBar.displayName = "ItineraryFormTopBar";

export interface ItineraryFormBottomBarsProps {
  isEdit: boolean;
  isBusy: boolean;
  onCancel: () => void;
  onOpenPreview: () => void;
  onSave: () => void;
}

export const ItineraryFormBottomBars: React.FC<ItineraryFormBottomBarsProps> =
  React.memo(({ isEdit, isBusy, onCancel, onOpenPreview, onSave }) => {
    const saveLabel = isBusy
      ? "Đang lưu..."
      : isEdit
      ? "Lưu thay đổi"
      : "Tạo lịch trình";

    return (
      <>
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
            onClick={onSave}
            sx={{
              fontWeight: 600,
              borderRadius: "8px",
              textTransform: "none",
              px: 3.5,
              boxShadow: "none",
              minHeight: 42,
            }}
          >
            {saveLabel}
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
            onClick={onOpenPreview}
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
            onClick={onSave}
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
            {saveLabel}
          </Button>
        </Box>
      </>
    );
  });

ItineraryFormBottomBars.displayName = "ItineraryFormBottomBars";
