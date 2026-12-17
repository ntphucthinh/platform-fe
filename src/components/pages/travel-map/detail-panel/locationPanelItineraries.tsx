import React from "react";
import {
  Box,
  Typography,
  Card,
  CardMedia,
  CardContent,
  Chip,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import { useNavigate } from "react-router-dom";
import type { ILocationWithDetails } from "@/types/pages/travel-map/travelMap";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";

export interface LocationPanelItinerariesProps {
  location: ILocationWithDetails;
}

export const LocationPanelItineraries: React.FC<
  LocationPanelItinerariesProps
> = ({ location }) => {
  const navigate = useNavigate();
  const { resolveSrc, markFailed, isFallback } = useThemeImageFallback();

  if (location.itineraries.length === 0) {
    return null;
  }

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1.5,
        }}
      >
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 700, color: "text.primary" }}
        >
          Lịch trình liên quan ({location.itineraries.length})
        </Typography>
      </Box>

      <Box
        sx={(theme) => ({
          display: "flex",
          flexDirection: "column",
          gap: 1.25,
          ...(location.itineraries.length > 2 && {
            maxHeight: 240,
            overflowY: "auto",
            pr: 0.5,
            "&::-webkit-scrollbar": {
              width: "4px",
            },
            "&::-webkit-scrollbar-track": {
              backgroundColor: "transparent",
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: theme.palette.divider,
              borderRadius: "4px",
            },
            "&::-webkit-scrollbar-thumb:hover": {
              backgroundColor: theme.palette.text.disabled,
            },
            scrollbarWidth: "thin",
            scrollbarColor: `${theme.palette.divider} transparent`,
          }),
        })}
      >
        {location.itineraries.map((it) => {
          const fallback = isFallback(it.coverImage);
          return (
            <Card
            key={it.id}
            elevation={0}
            onClick={() => navigate(`/admin/itineraries/${it.id}`)}
            sx={{
              borderRadius: "12px",
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              display: "flex",
              overflow: "hidden",
              cursor: "pointer",
              transition: "all 0.15s ease-in-out",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                borderColor: "primary.main",
              },
            }}
          >
            <CardMedia
              component="img"
              image={resolveSrc(it.coverImage)}
              alt={it.itineraryName}
              onError={() => markFailed(it.coverImage)}
              sx={{
                width: 90,
                minHeight: 85,
                objectFit: fallback ? "contain" : "cover",
                p: fallback ? 1 : 0,
                bgcolor: fallback ? "transparent" : "action.hover",
                boxSizing: "border-box",
                flexShrink: 0,
              }}
            />

            <CardContent
              sx={{
                p: 1.5,
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                "&:last-child": { pb: 1.5 },
              }}
            >
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    color: "text.primary",
                    fontSize: "0.9rem",
                    lineHeight: 1.3,
                    mb: 0.5,
                  }}
                >
                  {it.itineraryName}
                </Typography>

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    color: "text.secondary",
                    fontSize: "0.8125rem",
                  }}
                >
                  <CalendarMonthOutlinedIcon sx={{ fontSize: 13 }} />
                  {it.duration ||
                    (it.durationDays !== undefined
                      ? `${it.durationDays} ngày ${Math.max(
                          0,
                          it.durationDays - 1,
                        )} đêm`
                      : "—")}
                </Box>
              </Box>

              {it.themes && it.themes.length > 0 && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    flexWrap: "wrap",
                    mt: 1,
                  }}
                >
                  {it.themes.slice(0, 2).map((t, idx) => (
                    <Chip
                      key={t.id || idx}
                      label={t.name}
                      size="small"
                      sx={(theme) => ({
                        height: 20,
                        fontSize: "0.75rem",
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: "primary.main",
                        fontWeight: 600,
                      })}
                    />
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
          );
        })}
      </Box>
    </Box>
  );
};
