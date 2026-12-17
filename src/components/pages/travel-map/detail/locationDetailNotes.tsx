import React from "react";
import {
  Card,
  Box,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import type { ILocationWithDetails } from "@/types/pages/travel-map/travelMap";

export interface LocationDetailNotesProps {
  details: ILocationWithDetails;
}

export const LocationDetailNotes: React.FC<LocationDetailNotesProps> = ({
  details,
}) => {
  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: "16px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        p: { xs: 2.5, sm: 3.5 },
      }}
    >
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, color: "text.primary", mb: 2 }}
      >
        Thông tin điểm đến & Ghi chú
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box>
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, color: "text.secondary" }}
          >
            Địa điểm
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: "text.primary", fontWeight: 500, mt: 0.25 }}
          >
            {`${details.locationName}, ${details.countryName}`}
          </Typography>
        </Box>

        <Box>
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, color: "text.secondary" }}
          >
            Tọa độ địa lý (GPS)
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: "text.primary", fontFamily: "monospace", mt: 0.25 }}
          >
            Vĩ độ (Latitude): {details.latitude ?? "—"} | Kinh độ (Longitude):{" "}
            {details.longitude ?? "—"}
          </Typography>
        </Box>

        {details.notes && (
          <Box
            sx={(theme) => ({
              p: 2,
              bgcolor:
                theme.palette.mode === "dark"
                  ? alpha(theme.palette.warning.main, 0.12)
                  : "#FFFBEB",
              border: "1px solid",
              borderColor:
                theme.palette.mode === "dark"
                  ? alpha(theme.palette.warning.main, 0.3)
                  : "#FDE68A",
              borderRadius: "12px",
              display: "flex",
              alignItems: "flex-start",
              gap: 1.5,
            })}
          >
            <NotesOutlinedIcon
              sx={(theme) => ({
                color:
                  theme.palette.mode === "dark"
                    ? theme.palette.warning.light
                    : "#D97706",
                fontSize: 20,
                mt: 0.25,
              })}
            />
            <Box>
              <Typography
                variant="subtitle2"
                sx={(theme) => ({
                  fontWeight: 700,
                  color:
                    theme.palette.mode === "dark"
                      ? theme.palette.warning.light
                      : "#92400E",
                  mb: 0.25,
                })}
              >
                Ghi chú cá nhân / Kinh nghiệm chuyến đi
              </Typography>
              <Typography
                variant="body2"
                sx={(theme) => ({
                  color:
                    theme.palette.mode === "dark"
                      ? theme.palette.text.primary
                      : "#78350F",
                  lineHeight: 1.6,
                })}
              >
                {details.notes}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </Card>
  );
};
