import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import { Box, Button, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import "leaflet/dist/leaflet.css";
import React from "react";
import { useLocationMapPicker } from "@/hooks/travel-map/useLocationMapPicker";
import type { ILocationMapPickerOptions } from "@/types/pages/travel-map/travelMap";

export interface LocationFormMapPickerProps extends ILocationMapPickerOptions {
  warning?: string | null;
}

/**
 * Component bản đồ tương tác:
 * - Highlight ranh giới quốc gia được chọn với viền và màu nền mờ
 * - Hiển thị các địa điểm đã có trong quốc gia dạng chấm tròn nhỏ mờ (kèm tooltip)
 * - Cho phép nhấp trực tiếp vào bản đồ hoặc kéo thả ghim để chọn tọa độ
 * - Cảnh báo màu vàng nếu tọa độ nằm ngoài ranh giới quốc gia (không chặn chọn tọa độ)
 * - Tự động di chuyển tới ranh giới quốc gia khi chọn từ dropdown
 */
export const LocationFormMapPicker: React.FC<LocationFormMapPickerProps> = ({
  country,
  latitude,
  longitude,
  warning,
  onLocationSelect,
  onLocationWarning,
  existingLocations,
  currentLocationId,
  initialCoordinates,
}) => {
  const {
    mapContainerRef,
    hasValidCoords,
    countryExistingLocations,
    isCoordsChangedFromInitial,
    movedDistanceText,
    handleRevertToInitial,
  } = useLocationMapPicker({
    country,
    latitude,
    longitude,
    onLocationSelect,
    onLocationWarning,
    existingLocations,
    currentLocationId,
    initialCoordinates,
  });
  return (
    <Box
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: "12px",
        overflow: "hidden",
        bgcolor: "surface.subtle",
      }}
    >
      {/* Header bar */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 2,
          py: 1.25,
          bgcolor: "background.paper",
          borderBottom: "1px solid",
          borderColor: "divider",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <ExploreOutlinedIcon sx={{ fontSize: 20, color: "primary.main" }} />
          <Typography
            sx={{ fontWeight: 600, fontSize: "13.5px", color: "text.primary" }}
          >
            Vị trí trên bản đồ
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            flexWrap: "wrap",
          }}
        >
          {countryExistingLocations.length > 0 && (
            <Box
              sx={{
                display: { xs: "none", sm: "flex" },
                alignItems: "center",
                gap: 1,
                fontSize: "0.8125rem",
                color: "text.secondary",
              }}
            >
              <Typography
                sx={{
                  fontSize: "0.8125rem",
                  color: "text.secondary",
                  fontWeight: 500,
                }}
              >
                {countryExistingLocations.length} điểm đã có:
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: "success.main",
                  }}
                />
                <span>Đã ghé thăm</span>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: "warning.main",
                  }}
                />
                <span>Muốn đến</span>
              </Box>
            </Box>
          )}

          <Typography
            sx={(theme) => ({
              fontSize: "0.8125rem",
              color: "primary.main",
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              border: "1px solid",
              borderColor: alpha(theme.palette.primary.main, 0.25),
              px: 1.25,
              py: 0.35,
              borderRadius: "6px",
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              fontWeight: 500,
            })}
          >
            <span>📍</span>{" "}
            {country
              ? `Nhấp vào bản đồ để chọn vị trí (${country.name})`
              : "Chọn quốc gia trước khi chọn vị trí"}
          </Typography>
        </Box>
      </Box>

      {/* Container bản đồ */}
      <Box
        ref={mapContainerRef}
        sx={{
          width: "100%",
          height: { xs: 240, sm: 360, md: 450 },
          bgcolor: "action.hover",
          cursor: "crosshair !important",
          "& .leaflet-container": {
            cursor: "crosshair !important",
          },
          "& .leaflet-grab": {
            cursor: "crosshair !important",
          },
        }}
      />

      {/* Footer bar */}
      <Box
        sx={(theme) => ({
          px: 2,
          py: 1.25,
          bgcolor: warning
            ? theme.palette.mode === "dark"
              ? alpha(theme.palette.warning.main, 0.08)
              : "#FFFDF5"
            : theme.palette.background.paper,
          borderTop: "1px solid",
          borderColor: warning
            ? theme.palette.mode === "dark"
              ? alpha(theme.palette.warning.main, 0.3)
              : "#FDE68A"
            : theme.palette.divider,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.25,
          minHeight: 48,
          transition: "background-color 0.2s ease, border-color 0.2s ease",
        })}
      >
        {hasValidCoords ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              flexWrap: "wrap",
            }}
          >
            {/* Tọa độ badge */}
            <Box
              sx={(theme) => ({
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: warning
                  ? theme.palette.mode === "dark"
                    ? theme.palette.warning.light
                    : "#92400E"
                  : theme.palette.primary.main,
                bgcolor: warning
                  ? theme.palette.mode === "dark"
                    ? alpha(theme.palette.warning.main, 0.14)
                    : "#FEF3C7"
                  : alpha(theme.palette.primary.main, 0.1),
                border: "1px solid",
                borderColor: warning
                  ? theme.palette.mode === "dark"
                    ? alpha(theme.palette.warning.main, 0.35)
                    : "#FCD34D"
                  : alpha(theme.palette.primary.main, 0.25),
                px: 1.25,
                py: 0.35,
                borderRadius: "6px",
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
              })}
            >
              <span>📍</span>
              <span>
                {typeof latitude === "number" ? latitude.toFixed(6) : latitude},{" "}
                {typeof longitude === "number"
                  ? longitude.toFixed(6)
                  : longitude}
              </span>
            </Box>

            {/* Cảnh báo đã dời vị trí so với ban đầu + Nút hoàn tác */}
            {isCoordsChangedFromInitial && (
              <Box
                sx={(theme) => ({
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1,
                  bgcolor:
                    theme.palette.mode === "dark"
                      ? alpha(theme.palette.warning.main, 0.14)
                      : "#FEF9C3",
                  border: "1px solid",
                  borderColor:
                    theme.palette.mode === "dark"
                      ? alpha(theme.palette.warning.main, 0.35)
                      : "#FDE047",
                  color:
                    theme.palette.mode === "dark"
                      ? theme.palette.warning.light
                      : "#854D0E",
                  px: 1.25,
                  py: 0.35,
                  borderRadius: "6px",
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  flexWrap: "wrap",
                })}
              >
                <span>🔄 Đã dời {movedDistanceText} so với ban đầu</span>
                <Button
                  size="small"
                  onClick={handleRevertToInitial}
                  sx={(theme) => ({
                    minWidth: "auto",
                    p: "1px 8px",
                    fontSize: "0.8125rem",
                    fontWeight: 700,
                    textTransform: "none",
                    color: "primary.main",
                    bgcolor: "background.paper",
                    border: "1px solid",
                    borderColor: alpha(theme.palette.primary.main, 0.35),
                    borderRadius: "4px",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                    "&:hover": {
                      bgcolor: "action.selected",
                      borderColor: "primary.main",
                    },
                  })}
                >
                  Khôi phục vị trí cũ
                </Button>
              </Box>
            )}

            {/* Cảnh báo hiển thị thẳng hàng cùng dòng với tọa độ */}
            {warning ? (
              <Box
                sx={(theme) => ({
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.5,
                  color:
                    theme.palette.mode === "dark"
                      ? theme.palette.warning.light
                      : "#B45309",
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                })}
              >
                <span>⚠️</span>
                <span>{warning}</span>
              </Box>
            ) : (
              !isCoordsChangedFromInitial && (
                <Typography
                  sx={{ fontSize: "0.8125rem", color: "text.secondary" }}
                >
                  (Nhấp vào bản đồ hoặc kéo ghim để đổi vị trí)
                </Typography>
              )
            )}
          </Box>
        ) : (
          <Typography
            sx={{
              fontSize: "0.8125rem",
              color: "text.secondary",
              fontStyle: "italic",
              display: "flex",
              alignItems: "center",
              gap: 0.5,
            }}
          >
            <span>💡</span>{" "}
            {country
              ? `Nhấp vào bản đồ để chọn vị trí điểm đến (${country.name})`
              : "Vui lòng chọn quốc gia ở trên trước để hiển thị vùng bản đồ tương ứng"}
          </Typography>
        )}

        {hasValidCoords && warning && (
          <Typography sx={{ fontSize: "0.8125rem", color: "text.disabled" }}>
            (Nhấp hoặc kéo ghim để chỉnh lại)
          </Typography>
        )}
      </Box>
    </Box>
  );
};
