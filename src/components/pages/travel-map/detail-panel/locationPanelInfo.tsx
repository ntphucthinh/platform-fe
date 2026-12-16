import React from "react";
import {
  Box,
  Typography,
  Button,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import FlightTakeoffRoundedIcon from "@mui/icons-material/FlightTakeoffRounded";
import PhotoCameraBackOutlinedIcon from "@mui/icons-material/PhotoCameraBackOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import dayjs from "dayjs";
import type { ILocationWithDetails } from "@/types/pages/travel-map/travelMap";

export interface LocationPanelInfoProps {
  location: ILocationWithDetails;
}

export const LocationPanelInfo: React.FC<LocationPanelInfoProps> = ({
  location,
}) => {
  return (
    <>
      {/* Title & Address */}
      <Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            mb: 0.75,
          }}
        >
          {location.countryCode && (
            <Box
              component="img"
              loading="lazy"
              width="24"
              height="16"
              src={`https://flagcdn.com/${location.countryCode.toLowerCase()}.svg`}
              alt={location.countryCode}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
              sx={{
                borderRadius: "2px",
                objectFit: "cover",
                border: "1px solid",
                borderColor: "divider",
                flexShrink: 0,
              }}
            />
          )}
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: "text.primary",
              fontSize: "1.35rem",
              wordBreak: "break-word",
            }}
          >
            {location.locationName || location.name}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            gap: 0.75,
            color: "text.secondary",
            fontSize: "0.875rem",
            mb: 1.5,
          }}
        >
          <LocationOnOutlinedIcon
            sx={{ fontSize: 18, color: "text.disabled", mt: 0.25, flexShrink: 0 }}
          />
          <Typography
            variant="body2"
            sx={{ color: "text.secondary", wordBreak: "break-word" }}
          >
            {location.address}
          </Typography>
        </Box>

        {/* Coordinates & Google Maps Link */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            p: 1.25,
            bgcolor: "action.hover",
            borderRadius: "8px",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", fontFamily: "monospace" }}
          >
            {typeof location.latitude === "number" &&
            !isNaN(location.latitude) &&
            typeof location.longitude === "number" &&
            !isNaN(location.longitude)
              ? `${location.latitude.toFixed(
                  4,
                )}, ${location.longitude.toFixed(4)}`
              : "Chưa có tọa độ"}
          </Typography>

          {location.googleMapsUrl && (
            <Button
              size="small"
              variant="text"
              endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
              href={location.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                p: 0,
                fontSize: "0.8125rem",
                fontWeight: 600,
                textTransform: "none",
                color: "primary.main",
              }}
            >
              Mở Google Maps
            </Button>
          )}
        </Box>
      </Box>

      {/* Compact Metrics Strip */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          flexWrap: "wrap",
          p: 1.25,
          bgcolor: "action.hover",
          borderRadius: "8px",
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
          <FlightTakeoffRoundedIcon sx={{ fontSize: 16, color: "primary.main" }} />
          <Typography
            variant="body2"
            sx={{ fontSize: "0.825rem", fontWeight: 600, color: "text.primary" }}
          >
            {location.visitCount > 0
              ? `${location.visitCount} lần ghé thăm`
              : "Chưa ghé thăm"}
          </Typography>
        </Box>

        <Box sx={{ width: "1px", height: 16, bgcolor: "divider" }} />

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
          <PhotoCameraBackOutlinedIcon
            sx={{ fontSize: 16, color: "success.dark" }}
          />
          <Typography
            variant="body2"
            sx={{ fontSize: "0.825rem", fontWeight: 600, color: "text.primary" }}
          >
            {location.totalPhotos} ảnh
          </Typography>
        </Box>

        {location.latestVisitDate && (
          <>
            <Box sx={{ width: "1px", height: 16, bgcolor: "divider" }} />
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <CalendarMonthOutlinedIcon
                sx={{ fontSize: 14, color: "text.secondary" }}
              />
              <Typography
                variant="caption"
                sx={{
                  fontSize: "0.8125rem",
                  color: "text.secondary",
                  fontWeight: 500,
                }}
              >
                Gần nhất: {dayjs(location.latestVisitDate).format("MM/YYYY")}
              </Typography>
            </Box>
          </>
        )}
      </Box>

      {/* Description & Notes */}
      {(location.description || location.notes) && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {location.description && (
            <Box>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, color: "text.primary", mb: 0.5 }}
              >
                Giới thiệu
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
                  lineHeight: 1.6,
                  wordBreak: "break-word",
                }}
              >
                {location.description}
              </Typography>
            </Box>
          )}

          {location.notes && (
            <Box
              sx={(theme) => ({
                p: 1.75,
                bgcolor:
                  theme.palette.mode === "dark"
                    ? alpha(theme.palette.warning.main, 0.12)
                    : "#FFFBEB",
                border: "1px solid",
                borderColor:
                  theme.palette.mode === "dark"
                    ? alpha(theme.palette.warning.main, 0.3)
                    : "#FDE68A",
                borderRadius: "10px",
                display: "flex",
                alignItems: "flex-start",
                gap: 1.25,
              })}
            >
              <NotesOutlinedIcon
                sx={(theme) => ({
                  fontSize: 18,
                  color:
                    theme.palette.mode === "dark"
                      ? theme.palette.warning.light
                      : "#D97706",
                  mt: 0.25,
                  flexShrink: 0,
                })}
              />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  variant="caption"
                  sx={(theme) => ({
                    fontWeight: 700,
                    color:
                      theme.palette.mode === "dark"
                        ? theme.palette.warning.light
                        : "#92400E",
                    display: "block",
                    mb: 0.25,
                  })}
                >
                  Ghi chú cá nhân
                </Typography>
                <Typography
                  variant="body2"
                  sx={(theme) => ({
                    color:
                      theme.palette.mode === "dark"
                        ? theme.palette.text.primary
                        : "#78350F",
                    fontSize: "0.85rem",
                    wordBreak: "break-word",
                  })}
                >
                  {location.notes}
                </Typography>
              </Box>
            </Box>
          )}
        </Box>
      )}
    </>
  );
};
