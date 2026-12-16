import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CollectionsBookmarkOutlinedIcon from "@mui/icons-material/CollectionsBookmarkOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import { getFilledSemanticColors } from "@/theme/semanticColors";
import { LocationStatus } from "@/constants/travelMap";
import type { ILocationWithDetails } from "@/types/pages/travel-map/travelMap";

interface TravelMapLocationCardProps {
  loc: ILocationWithDetails;
  selectedLocationId: number | null;
  onSelectLocation: (id: number) => void;
  resolveSrc: (url?: string | null) => string;
  markFailed: (url?: string | null) => void;
  isFallback: (url?: string | null) => boolean;
}
export function TravelMapLocationCard({
  loc,
  selectedLocationId,
  onSelectLocation,
  resolveSrc,
  markFailed,
  isFallback,
}: TravelMapLocationCardProps) {
  const isSelected = loc.id === selectedLocationId;
  const isVisited = loc.status === LocationStatus.Visited;
  const fallback = isFallback(loc.coverImage);

  return (
    <Card
      key={loc.id}
      elevation={0}
      role="button"
      tabIndex={0}
      onClick={() => onSelectLocation(loc.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelectLocation(loc.id);
        }
      }}
      sx={{
        borderRadius: "14px",
        border: isSelected ? "2px solid" : "1px solid",
        borderColor: isSelected ? "primary.main" : "divider",
        bgcolor: "background.paper",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        transition: "all 0.18s ease-in-out",
        boxShadow: isSelected ? "0 4px 14px rgba(25, 118, 210, 0.14)" : "none",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 6px 16px rgba(0,0,0,0.06)",
          borderColor: isSelected ? "primary.main" : "text.disabled",
        },
        "&:focus-visible": {
          outline: "2px solid",
          outlineColor: "primary.main",
          outlineOffset: 2,
        },
      }}
    >
      {/* Cover Image & Status Badge */}
      <Box
        sx={{
          position: "relative",
          bgcolor: fallback ? "surface.subtle" : "transparent",
        }}
      >
        <CardMedia
          component="img"
          loading="lazy"
          decoding="async"
          height="140"
          image={resolveSrc(loc.coverImage)}
          alt={loc.locationName || loc.name}
          onError={() => markFailed(loc.coverImage)}
          sx={{
            objectFit: fallback ? "contain" : "cover",
            p: fallback ? 2 : 0,
            boxSizing: "border-box",
          }}
        />
        <Chip
          label={isVisited ? "Đã ghé thăm" : "Muốn đến"}
          size="small"
          sx={{
            position: "absolute",
            top: 10,
            right: 10,
            backgroundColor: (theme) =>
              getFilledSemanticColors(theme, isVisited ? "success" : "warning")
                .backgroundColor,
            color: (theme) =>
              getFilledSemanticColors(theme, isVisited ? "success" : "warning")
                .color,
            fontWeight: 700,
            fontSize: "0.75rem",
            borderRadius: "6px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.18)",
            height: 22,
          }}
        />
      </Box>

      <CardContent
        sx={{
          p: 1.75,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ mb: 1.25 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.75,
              mb: 0.5,
              minWidth: 0,
            }}
          >
            {loc.countryCode && (
              <Box
                component="img"
                loading="lazy"
                width="18"
                height="12"
                src={`https://flagcdn.com/${loc.countryCode.toLowerCase()}.svg`}
                alt={loc.countryCode}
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
              variant="h6"
              noWrap
              sx={{
                fontWeight: 700,
                color: "text.primary",
                fontSize: "0.95rem",
                lineHeight: 1.35,
                minWidth: 0,
              }}
            >
              {loc.locationName || loc.name}
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              color: "text.secondary",
              fontSize: "0.825rem",
              mb: 1,
              minWidth: 0,
            }}
          >
            <LocationOnOutlinedIcon
              sx={{
                fontSize: 15,
                color: "text.disabled",
                flexShrink: 0,
              }}
            />
            <Typography
              variant="body2"
              noWrap
              sx={{
                color: "text.secondary",
                fontSize: "0.8125rem",
                minWidth: 0,
              }}
            >
              {loc.address}
            </Typography>
          </Box>

          {loc.description && (
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                fontSize: "0.825rem",
                lineHeight: 1.45,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {loc.description}
            </Typography>
          )}
        </Box>

        {/* Bottom stats row (without redundant button) */}
        <Box
          sx={{
            pt: 1.25,
            borderTop: "1px solid",
            borderColor: "divider",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 0.75,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              color: "text.primary",
              fontSize: "0.8125rem",
              fontWeight: 600,
              minWidth: 0,
            }}
          >
            <CollectionsBookmarkOutlinedIcon
              sx={{
                fontSize: 15,
                color: "primary.main",
                flexShrink: 0,
              }}
            />
            <Typography
              variant="caption"
              noWrap
              sx={{
                color: "text.primary",
                fontWeight: 600,
                fontSize: "0.8125rem",
              }}
            >
              {loc.visitCount > 0
                ? `${loc.visitCount} chuyến`
                : "Chưa có chuyến"}
            </Typography>
          </Box>

          {loc.latestVisitDate && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.25,
                color: "text.secondary",
                fontSize: "0.8125rem",
                flexShrink: 0,
              }}
            >
              <CalendarMonthOutlinedIcon sx={{ fontSize: 13 }} />
              <Typography
                variant="caption"
                sx={{ color: "text.secondary", fontSize: "0.8125rem" }}
              >
                {dayjs(loc.latestVisitDate).format("MM/YYYY")}
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
