import React from "react";
import { alpha } from "@mui/material/styles";
import { Box, Button, Paper, Typography } from "@mui/material";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import MapIcon from "@mui/icons-material/Map";

export interface HomestayPublicInfoCardProps {
  homestayName: string;
  homestayDescription?: string | null;
  roomName: string;
  roomPriceText: string;
  roomDescription?: string | null;
  mapUrl?: string | null;
  onExploreMore: () => void;
}

export const HomestayPublicInfoCard: React.FC<HomestayPublicInfoCardProps> =
  React.memo(
    ({
      homestayName,
      homestayDescription,
      roomName,
      roomPriceText,
      roomDescription,
      mapUrl,
      onExploreMore,
    }) => {
      return (
        <Paper
          elevation={0}
          sx={(theme) => ({
            p: { xs: 2, sm: 3.5 },
            borderRadius: "14px",
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
            position: { lg: "sticky" },
            top: 96,
            boxShadow:
              theme.palette.mode === "dark"
                ? "0 10px 25px -5px rgba(0, 0, 0, 0.45)"
                : "0 10px 25px -5px rgba(15, 23, 42, 0.05)",
            display: "flex",
            flexDirection: "column",
            gap: 3,
          })}
        >
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                display: "block",
                mb: 0.5,
              }}
            >
              Thông tin phòng đang chọn
            </Typography>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, color: "text.primary" }}
            >
              {roomName}
            </Typography>
          </Box>

          <Box
            sx={(theme) => ({
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              p: 2.5,
              bgcolor: alpha(theme.palette.primary.main, 0.08),
              borderRadius: "14px",
              border: "1px solid",
              borderColor: alpha(theme.palette.primary.main, 0.25),
            })}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "8px",
                bgcolor: "primary.main",
                color: "primary.contrastText",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <AttachMoneyIcon sx={{ fontSize: 26 }} />
            </Box>
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  display: "block",
                }}
              >
                Giá thuê phòng
              </Typography>
              <Typography
                sx={{
                  fontWeight: 800,
                  fontSize: "1.25rem",
                  color: "primary.main",
                  lineHeight: 1.2,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {roomPriceText}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 800, color: "text.primary" }}
            >
              Mô tả loại phòng
            </Typography>
            {roomDescription && roomDescription.trim() !== "" ? (
              <Typography
                variant="body2"
                sx={{
                  color: "text.primary",
                  lineHeight: 1.75,
                  whiteSpace: "pre-line",
                  fontSize: "0.9375rem",
                }}
              >
                {roomDescription}
              </Typography>
            ) : (
              <Typography
                variant="body2"
                sx={{ color: "text.disabled", fontStyle: "italic" }}
              >
                Chưa có thông tin mô tả chi tiết cho loại phòng này.
              </Typography>
            )}
          </Box>

          {homestayDescription &&
            homestayDescription.trim() !== "" &&
            homestayDescription !== roomDescription && (
              <Box
                sx={{
                  p: 2,
                  bgcolor: "background.default",
                  borderRadius: "12px",
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: "text.primary",
                    textTransform: "uppercase",
                    display: "block",
                    mb: 0.5,
                  }}
                >
                  Tổng quan về {homestayName}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    lineHeight: 1.6,
                    whiteSpace: "pre-line",
                    fontSize: "0.85rem",
                  }}
                >
                  {homestayDescription}
                </Typography>
              </Box>
            )}

          {mapUrl && (
            <Button
              fullWidth
              variant="outlined"
              startIcon={<MapIcon />}
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              sx={(theme) => ({
                textTransform: "none",
                borderRadius: "12px",
                fontWeight: 700,
                py: 1.4,
                fontSize: "0.9375rem",
                borderColor: "primary.main",
                color: "primary.main",
                "&:hover": {
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  borderColor: "primary.dark",
                },
              })}
            >
              Xem trên Google Map
            </Button>
          )}

          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={onExploreMore}
            sx={(theme) => ({
              textTransform: "none",
              borderRadius: "12px",
              fontWeight: 700,
              py: 1.5,
              fontSize: "0.9375rem",
              bgcolor: "primary.main",
              boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.25)}`,
              "&:hover": { bgcolor: "primary.dark" },
            })}
          >
            Khám Phá Thêm Homestay
          </Button>
        </Paper>
      );
    },
  );

HomestayPublicInfoCard.displayName = "HomestayPublicInfoCard";
