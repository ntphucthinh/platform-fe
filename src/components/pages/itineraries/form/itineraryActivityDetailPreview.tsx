import React from "react";
import { Box, Collapse, Typography } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import type { IItineraryActivity } from "@/types/pages/itineraries/itinerary";
import { RichTextEditor } from "@/components/common/richTextEditor";

export interface ItineraryActivityDetailPreviewProps {
  activity: IItineraryActivity;
  expanded: boolean;
  hasImage: boolean;
  hasDescription: boolean;
  imageSrc: string;
  onImageError: () => void;
}

export const ItineraryActivityDetailPreview: React.FC<
  ItineraryActivityDetailPreviewProps
> = React.memo(
  ({
    activity,
    expanded,
    hasImage,
    hasDescription,
    imageSrc,
    onImageError,
  }) => {
    if (!hasImage && !hasDescription) return null;

    return (
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Box
          onPointerDown={(e) => e.stopPropagation()}
          sx={{
            mt: 1.5,
            pt: 1.5,
            borderTop: "1px solid",
            borderColor: "divider",
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "stretch", sm: "flex-start" },
            gap: 1.5,
            cursor: "default",
          }}
        >
          {hasImage && (
            <Box
              sx={{
                width: { xs: "100%", sm: 132 },
                height: { xs: 150, sm: 96 },
                borderRadius: "8px",
                overflow: "hidden",
                border: 1,
                borderColor: "divider",
                bgcolor: "action.hover",
                flexShrink: 0,
              }}
            >
              <Box
                component="img"
                src={imageSrc}
                alt={activity.title}
                loading="lazy"
                onError={onImageError}
                sx={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </Box>
          )}

          {hasDescription && (
            <Box
              sx={{
                flex: 1,
                minWidth: 0,
                bgcolor: "surface.subtle",
                border: 1,
                borderColor: "divider",
                borderRadius: "8px",
                p: 1.25,
                display: "flex",
                alignItems: "flex-start",
                gap: 1,
              }}
            >
              <InfoOutlinedIcon
                fontSize="small"
                sx={{ color: "text.secondary", flexShrink: 0, mt: 0.15 }}
              />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: "text.primary",
                    display: "block",
                    mb: 0.25,
                  }}
                >
                  Mô tả / Chi tiết
                </Typography>
                <RichTextEditor value={activity.description} readOnly />
              </Box>
            </Box>
          )}
        </Box>
      </Collapse>
    );
  },
);

ItineraryActivityDetailPreview.displayName = "ItineraryActivityDetailPreview";
