import React from "react";
import { alpha } from "@mui/material/styles";
import { Box, Button, Chip, Typography } from "@mui/material";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import type { HomestayRoom } from "@/types/pages/homestay/homestay";

export interface HomestayRoomSelectorProps {
  rooms: HomestayRoom[];
  activeRoomId?: number | null;
  onSelectRoom: (roomId: number) => void;
  variant?: "public" | "compact";
  showSingleIndicator?: boolean;
}

export const HomestayRoomSelector: React.FC<HomestayRoomSelectorProps> =
  React.memo(
    ({
      rooms,
      activeRoomId,
      onSelectRoom,
      variant = "public",
      showSingleIndicator = false,
    }) => {
      if (rooms.length > 1) {
        const isCompact = variant === "compact";

        return (
          <Box sx={isCompact ? { mb: 2.5 } : { mt: 2.5 }}>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: isCompact ? undefined : "0.05em",
                display: "block",
                mb: 1,
              }}
            >
              Chọn loại phòng:
            </Typography>
            <Box
              sx={{
                display: "flex",
                gap: isCompact ? 1 : 1.5,
                flexWrap: "wrap",
              }}
            >
              {rooms.map((room) => {
                const isSelected = activeRoomId === room.id;
                return (
                  <Button
                    key={room.id}
                    size={isCompact ? "small" : "medium"}
                    variant={isSelected ? "contained" : "outlined"}
                    onClick={() => onSelectRoom(room.id)}
                    startIcon={
                      <MeetingRoomOutlinedIcon
                        sx={{ fontSize: isCompact ? 16 : 18 }}
                      />
                    }
                    sx={(theme) => ({
                      borderRadius: isCompact ? "8px" : "10px",
                      textTransform: "none",
                      fontWeight: 700,
                      fontSize: isCompact ? "0.8rem" : "0.875rem",
                      ...(isCompact
                        ? {}
                        : {
                            px: 2,
                            py: 0.9,
                            boxShadow: isSelected
                              ? `0 4px 12px ${alpha(
                                  theme.palette.primary.main,
                                  0.25,
                                )}`
                              : "none",
                            transition: "all 0.2s ease",
                            "&:hover": {
                              bgcolor: isSelected
                                ? "primary.dark"
                                : "action.hover",
                              borderColor: isSelected
                                ? "primary.dark"
                                : "text.disabled",
                            },
                          }),
                      bgcolor: isSelected ? "primary.main" : "background.paper",
                      color: isSelected
                        ? "primary.contrastText"
                        : "text.primary",
                      borderColor: isSelected ? "primary.main" : "divider",
                    })}
                  >
                    {room.name}
                  </Button>
                );
              })}
            </Box>
          </Box>
        );
      }

      if (showSingleIndicator && rooms.length === 1) {
        return (
          <Box sx={{ mt: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
            <Chip
              icon={
                <MeetingRoomOutlinedIcon sx={{ fontSize: "16px !important" }} />
              }
              label={`Loại phòng: ${rooms[0].name}`}
              size="small"
              sx={(theme) => ({
                bgcolor: alpha(theme.palette.primary.main, 0.12),
                color: "primary.main",
                fontWeight: 700,
                fontSize: "0.8rem",
                borderRadius: "8px",
                px: 0.5,
              })}
            />
          </Box>
        );
      }

      return null;
    },
  );

HomestayRoomSelector.displayName = "HomestayRoomSelector";
