import React from "react";
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Box,
  Button,
  Chip,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import AttractionsOutlinedIcon from "@mui/icons-material/AttractionsOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import type { IItineraryListItem } from "@/types/pages/itineraries/itinerary";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";

export interface ItineraryCardProps {
  item: IItineraryListItem;
  onView: (item: IItineraryListItem) => void;
  onEdit: (item: IItineraryListItem) => void;
  onDelete: (item: IItineraryListItem) => void;
  onExport?: (item: IItineraryListItem) => void;
  isExporting?: boolean;
}

export const ItineraryCard: React.FC<ItineraryCardProps> = ({
  item,
  onView,
  onEdit,
  onDelete,
  onExport,
  isExporting = false,
}) => {
  const { resolveSrc, markFailed, isFallback } = useThemeImageFallback();

  return (
    <Card
      elevation={1}
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        borderRadius: { xs: "10px", sm: "14px" },
        overflow: "hidden",
        border: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.08)",
        },
      }}
    >
      {/* Cover Image with Badges */}
      <Box sx={{ position: "relative", width: "100%", pt: "56.25%" /* 16:9 */ }}>
        <CardMedia
          component="img"
          loading="lazy"
          decoding="async"
          image={resolveSrc(item.coverImage)}
          alt={item.itineraryName}
          onError={() => markFailed(item.coverImage)}
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            objectFit: isFallback(item.coverImage) ? "contain" : "cover",
            bgcolor: "action.hover",
          }}
        />

        {/* Duration badge */}
        {item.duration && (
          <Chip
            label={item.duration}
            size="small"
            sx={{
              position: "absolute",
              top: { xs: 5, sm: 8 },
              right: { xs: 5, sm: 8 },
              bgcolor: "rgba(15, 23, 42, 0.75)",
              color: "#FFFFFF",
              backdropFilter: "blur(4px)",
              fontWeight: 600,
              fontSize: { xs: "0.75rem", sm: "0.75rem" },
              height: { xs: 18, sm: 22 },
              borderRadius: "4px",
              px: { xs: 0.25, sm: 0.5 },
              "& .MuiChip-label": {
                px: { xs: 0.6, sm: 0.8 },
              },
            }}
          />
        )}

        {/* Activity count badge */}
        <Chip
          icon={
            <AttractionsOutlinedIcon
              sx={{
                fontSize: { xs: "11px !important", sm: "13px !important" },
                color: "#FFFFFF !important",
              }}
            />
          }
          label={`${item.activityCount} hoạt động`}
          size="small"
          sx={{
            position: "absolute",
            bottom: { xs: 5, sm: 8 },
            left: { xs: 5, sm: 8 },
            bgcolor: "rgba(30, 41, 59, 0.75)",
            color: "#FFFFFF",
            backdropFilter: "blur(4px)",
            fontWeight: 600,
            fontSize: { xs: "0.75rem", sm: "0.75rem" },
            height: { xs: 18, sm: 22 },
            borderRadius: "4px",
            px: { xs: 0.25, sm: 0.5 },
            "& .MuiChip-label": {
              px: { xs: 0.6, sm: 0.8 },
            },
          }}
        />
      </Box>

      {/* Content */}
      <CardContent
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: { xs: 0.75, sm: 1 },
          p: { xs: 1.25, sm: 1.75 },
          "&:last-child": { pb: { xs: 1.25, sm: 1.75 } },
        }}
      >
        <Typography
          variant="h6"
          component="h2"
          sx={{
            fontWeight: 700,
            fontSize: { xs: "0.84rem", sm: "0.95rem" },
            color: "text.primary",
            lineHeight: 1.35,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            wordBreak: "break-word",
            cursor: "pointer",
            "&:hover": { color: "primary.main" },
            "&:focus-visible": {
              outline: "2px solid",
              outlineColor: "primary.main",
              outlineOffset: 2,
              borderRadius: "4px",
            },
          }}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              onView(item);
            }
          }}
          onClick={() => onView(item)}
        >
          {item.itineraryName}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, minWidth: 0 }}>
          <LocationOnOutlinedIcon
            sx={{
              fontSize: { xs: 14, sm: 16 },
              color: "primary.main",
              flexShrink: 0,
            }}
          />
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              fontSize: { xs: "0.8125rem", sm: "0.82rem" },
              minWidth: 0,
            }}
            noWrap
          >
            {item.locationName}
          </Typography>
        </Box>

        {item.description && (
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "0.8125rem", sm: "0.8125rem" },
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              lineHeight: 1.4,
            }}
          >
            {item.description}
          </Typography>
        )}
      </CardContent>

      {/* Action Footer */}
      <CardActions
        disableSpacing
        sx={{
          px: { xs: 1, sm: 1.75 },
          py: { xs: 1, sm: 1.25 },
          borderTop: "1px solid",
          borderColor: "divider",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: "stretch",
          gap: { xs: 0.75, sm: 0.5 },
        }}
      >
        <Button
          variant="outlined"
          color="primary"
          size="small"
          startIcon={
            <VisibilityOutlinedIcon
              sx={{
                fontSize: "14px !important",
              }}
            />
          }
          onClick={() => onView(item)}
          sx={{
            flex: { xs: "none", sm: 1 },
            width: { xs: "100%", sm: "auto" },
            minWidth: 0,
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 600,
            fontSize: { xs: "0.8125rem", sm: "0.8125rem" },
            px: { xs: 1, sm: 1.25 },
            height: { xs: 32, sm: 34 },
            whiteSpace: "nowrap",
            "&:focus-visible": {
              outline: "2px solid",
              outlineColor: "primary.main",
              outlineOffset: 2,
            },
          }}
        >
          <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>
            Chi tiết
          </Box>
          <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
            Chi tiết lịch trình
          </Box>
        </Button>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            flexShrink: 0,
            width: { xs: "100%", sm: "auto" },
          }}
        >
          {onExport && (
            <Tooltip title="Xuất lịch trình">
              <Button
                variant="outlined"
                color="primary"
                size="small"
                disabled={isExporting}
                onClick={() => onExport(item)}
                aria-label={`Xuất lịch trình ${item.itineraryName}`}
                sx={(theme) => ({
                  flex: { xs: 1, sm: "none" },
                  minWidth: { xs: 0, sm: 34 },
                  width: { xs: "auto", sm: 34 },
                  height: { xs: 32, sm: 34 },
                  p: 0,
                  borderRadius: "8px",
                  borderColor: alpha(theme.palette.primary.main, 0.4),
                  "&:focus-visible": {
                    outline: "2px solid",
                    outlineColor: "primary.main",
                    outlineOffset: 2,
                  },
                })}
              >
                {isExporting ? (
                  <CircularProgress size={14} color="inherit" />
                ) : (
                  <FileDownloadOutlinedIcon sx={{ fontSize: { xs: 16, sm: 17 } }} />
                )}
              </Button>
            </Tooltip>
          )}

          <Tooltip title="Chỉnh sửa lịch trình">
            <Button
              variant="outlined"
              size="small"
              onClick={() => onEdit(item)}
              aria-label={`Chỉnh sửa ${item.itineraryName}`}
              sx={{
                flex: { xs: 1, sm: "none" },
                minWidth: { xs: 0, sm: 34 },
                width: { xs: "auto", sm: 34 },
                height: { xs: 32, sm: 34 },
                p: 0,
                borderRadius: "8px",
                borderColor: "divider",
                color: "text.secondary",
                "&:hover": {
                  bgcolor: "action.hover",
                  borderColor: "text.secondary",
                  color: "text.primary",
                },
                "&:focus-visible": {
                  outline: "2px solid",
                  outlineColor: "primary.main",
                  outlineOffset: 2,
                },
              }}
            >
              <EditOutlinedIcon sx={{ fontSize: { xs: 15, sm: 16 } }} />
            </Button>
          </Tooltip>

          <Tooltip title="Xóa lịch trình">
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={() => onDelete(item)}
              aria-label={`Xóa ${item.itineraryName}`}
              sx={(theme) => ({
                flex: { xs: 1, sm: "none" },
                minWidth: { xs: 0, sm: 34 },
                width: { xs: "auto", sm: 34 },
                height: { xs: 32, sm: 34 },
                p: 0,
                borderRadius: "8px",
                borderColor: alpha(theme.palette.error.main, 0.4),
                color: "error.main",
                "&:hover": {
                  bgcolor: alpha(theme.palette.error.main, 0.08),
                  borderColor: "error.main",
                },
                "&:focus-visible": {
                  outline: `2px solid ${theme.palette.error.main}`,
                  outlineOffset: 2,
                },
              })}
            >
              <DeleteOutlinedIcon sx={{ fontSize: { xs: 15, sm: 16 } }} />
            </Button>
          </Tooltip>
        </Box>
      </CardActions>
    </Card>
  );
};
