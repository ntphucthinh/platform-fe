import FormatListBulletedOutlinedIcon from "@mui/icons-material/FormatListBulletedOutlined";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import WifiOffOutlinedIcon from "@mui/icons-material/WifiOffOutlined";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import { Box, Button, Paper, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import "leaflet/dist/leaflet.css";
import React from "react";
import { useTravelLeafletMap } from "@/hooks/travel-map/useTravelLeafletMap";
import type { ITravelLeafletMapOptions } from "@/types/pages/travel-map/travelMap";

export interface TravelLeafletMapProps extends ITravelLeafletMapOptions {
  onSwitchToList: () => void;
}

export const TravelLeafletMap: React.FC<TravelLeafletMapProps> = ({
  locations,
  selectedLocationId,
  onSelectLocation,
  onSwitchToList,
  panelOpen,
  selectedCountryCode,
}) => {
  const {
    mapContainerRef,
    tileError,
    handleZoomIn,
    handleZoomOut,
    handleResetView,
  } = useTravelLeafletMap({
    locations,
    selectedLocationId,
    onSelectLocation,
    panelOpen,
    selectedCountryCode,
  });
  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        flex: 1,
        minHeight: { xs: "100%", sm: 550, md: 620 },
        bgcolor: "action.hover",
        borderRadius: "16px",
        overflow: "hidden",
        border: "1px solid",
        borderColor: "divider",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Map DOM Container */}
      <Box
        ref={mapContainerRef}
        sx={{
          width: "100%",
          height: "100%",
          flex: 1,
          minHeight: 0,
          zIndex: 1,
          "& .custom-div-icon": {
            overflow: "visible",
          },
          "& .travel-map-custom-marker:hover": {
            zIndex: 9999,
            "& .travel-marker-pin": {
              transform: "rotate(-45deg) scale(1.12)",
            },
          },
          "&.map-zoom-low .travel-marker-label": {
            display: "none !important",
          },
        }}
      />

      {/* Floating Map Controls */}
      <Box
        sx={{
          position: "absolute",
          top: 16,
          right: 16,
          zIndex: 400,
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
        <Paper
          elevation={2}
          sx={{
            borderRadius: "10px",
            bgcolor: "background.paper",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Tooltip title="Phóng to" placement="left">
            <Button
              onClick={handleZoomIn}
              sx={{
                minWidth: 38,
                width: 38,
                height: 38,
                color: "text.primary",
                borderRadius: 0,
                borderBottom: "1px solid",
                borderColor: "divider",
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <ZoomInIcon fontSize="small" />
            </Button>
          </Tooltip>
          <Tooltip title="Thu nhỏ" placement="left">
            <Button
              onClick={handleZoomOut}
              sx={{
                minWidth: 38,
                width: 38,
                height: 38,
                color: "text.primary",
                borderRadius: 0,
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <ZoomOutIcon fontSize="small" />
            </Button>
          </Tooltip>
        </Paper>

        <Tooltip title="Về toàn cảnh Việt Nam" placement="left">
          <Paper
            elevation={2}
            sx={{
              borderRadius: "10px",
              bgcolor: "background.paper",
              overflow: "hidden",
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Button
              onClick={handleResetView}
              sx={{
                minWidth: 38,
                width: 38,
                height: 38,
                color: "primary.main",
                "&:hover": { bgcolor: "action.selected" },
              }}
            >
              <MyLocationIcon fontSize="small" />
            </Button>
          </Paper>
        </Tooltip>
      </Box>

      {/* Map Legend */}
      <Paper
        elevation={2}
        sx={{
          position: "absolute",
          bottom: 16,
          left: 16,
          zIndex: 400,
          bgcolor: (theme) => alpha(theme.palette.background.paper, 0.92),
          backdropFilter: "blur(6px)",
          borderRadius: "10px",
          p: 1.5,
          border: "1px solid",
          borderColor: "divider",
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          gap: { xs: 1, sm: 2 },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              bgcolor: "success.main",
            }}
          />
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, color: "text.primary" }}
          >
            Đã ghé thăm (Visited)
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              bgcolor: "warning.main",
            }}
          />
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, color: "text.primary" }}
          >
            Muốn đến (Wishlist)
          </Typography>
        </Box>
      </Paper>

      {/* Tile load error fallback notice */}
      {tileError && (
        <Paper
          elevation={3}
          sx={(theme) => ({
            position: "absolute",
            top: 16,
            left: 16,
            zIndex: 400,
            maxWidth: 380,
            p: 2,
            bgcolor:
              theme.palette.mode === "dark"
                ? alpha(theme.palette.warning.main, 0.14)
                : "#FFFBEB",
            border: "1px solid",
            borderColor:
              theme.palette.mode === "dark"
                ? alpha(theme.palette.warning.main, 0.35)
                : "#FDE68A",
            borderRadius: "12px",
            display: "flex",
            flexDirection: "column",
            gap: 1.25,
          })}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WifiOffOutlinedIcon
              sx={(theme) => ({
                color:
                  theme.palette.mode === "dark"
                    ? theme.palette.warning.light
                    : "#D97706",
                fontSize: 20,
              })}
            />
            <Typography
              variant="subtitle2"
              sx={(theme) => ({
                fontWeight: 700,
                color:
                  theme.palette.mode === "dark"
                    ? theme.palette.warning.light
                    : "#92400E",
              })}
            >
              Bản đồ trực tuyến bị giới hạn
            </Typography>
          </Box>
          <Typography
            variant="caption"
            sx={(theme) => ({
              color:
                theme.palette.mode === "dark"
                  ? theme.palette.text.primary
                  : "#B45309",
              lineHeight: 1.4,
            })}
          >
            Không thể tải dữ liệu ảnh nền bản đồ OpenStreetMap. Marker và tọa độ
            vẫn hoạt động, hoặc bạn có thể chuyển sang chế độ Danh sách để duyệt
            tiện lợi hơn.
          </Typography>
          <Button
            size="small"
            variant="outlined"
            startIcon={<FormatListBulletedOutlinedIcon />}
            onClick={onSwitchToList}
            sx={(theme) => ({
              alignSelf: "flex-start",
              textTransform: "none",
              color:
                theme.palette.mode === "dark"
                  ? theme.palette.warning.light
                  : "#92400E",
              borderColor:
                theme.palette.mode === "dark"
                  ? alpha(theme.palette.warning.main, 0.45)
                  : "#FCD34D",
              fontWeight: 600,
              fontSize: "0.8125rem",
              borderRadius: "6px",
            })}
          >
            Chuyển sang chế độ Danh sách
          </Button>
        </Paper>
      )}
    </Box>
  );
};
