import React, { useState, useMemo } from "react";
import { alpha } from "@mui/material/styles";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  Grid,
  Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import type { IHomestayItem, HomestayRoom } from "@/types/pages/homestay/homestay";
import { HomestayGallery } from "./homestayGallery";
import { formatRoomPrice } from "@/constants/homestay";
import { useDefaultNoImage } from "@/hooks/common/useDefaultNoImage";

export interface HomestayDetailDialogProps {
  open: boolean;
  homestay: IHomestayItem | null;
  onClose: () => void;
}

export const HomestayDetailDialog: React.FC<HomestayDetailDialogProps> = ({
  open,
  homestay,
  onClose,
}) => {
  const defaultNoImage = useDefaultNoImage();
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);

  const rooms: HomestayRoom[] = useMemo(() => {
    if (!homestay || !homestay.rooms) return [];
    return [...homestay.rooms].sort((a, b) => {
      const orderA = a.sortOrder ?? 0;
      const orderB = b.sortOrder ?? 0;
      if (orderA !== orderB) return orderA - orderB;
      return a.id - b.id;
    });
  }, [homestay]);

  const activeRoom = useMemo(() => {
    if (rooms.length === 0) return null;
    const found = rooms.find((r) => r.id === selectedRoomId);
    return found || rooms[0];
  }, [rooms, selectedRoomId]);

  if (!homestay) return null;

  const roomCover = activeRoom?.imageRecords?.find((img) => img.isCover);
  const hasRoomImages = Boolean(activeRoom && activeRoom.images && activeRoom.images.length > 0);
  const roomImages = hasRoomImages ? activeRoom!.images : [defaultNoImage];

  const mainImage = hasRoomImages
    ? (roomCover?.url || roomImages[0])
    : defaultNoImage;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      sx={{
        "& .MuiDialog-container": {
          alignItems: "center",
          justifyContent: "center",
          px: { xs: 1.5, sm: 2 },
          py: {
            xs: "calc(12px + env(safe-area-inset-top, 0px))",
            sm: 2,
          },
        },
      }}
      slotProps={{
        paper: {
          sx: {
            borderRadius: "14px",
            overflow: "hidden",
            width: { xs: "100%", sm: "auto" },
            maxWidth: { xs: "100%", sm: "sm", md: "md" },
            m: 0,
            maxHeight: {
              xs: "calc(100dvh - 24px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))",
              sm: "calc(100dvh - 48px)",
              md: "calc(100vh - 64px)",
            },
            display: "flex",
            flexDirection: "column",
          },
        },
      }}
    >
      <DialogTitle
        component="div"
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          py: { xs: 1.75, sm: 2 },
          px: { xs: 2, sm: 3 },
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            flexWrap: "wrap",
            minWidth: 0,
            pr: 1,
          }}
        >
          <Typography
            variant="h6"
            component="h2"
            sx={{
              fontWeight: 700,
              color: "text.primary",
              fontSize: { xs: "1.05rem", sm: "1.25rem" },
              wordBreak: "break-word",
            }}
          >
            {homestay.name}
          </Typography>
          <Chip
            label={`${rooms.length} loại phòng`}
            size="small"
            sx={(theme) => ({
              bgcolor: alpha(theme.palette.primary.main, 0.12),
              color: "primary.main",
              fontWeight: 700,
            })}
          />
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="close dialog">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent
        dividers
        sx={{
          py: 2.5,
          flex: "1 1 auto",
          overflowY: "auto",
          minHeight: 0,
        }}
      >
        {/* Room Selector if multiple rooms */}
        {rooms.length > 1 && (
          <Box sx={{ mb: 2.5 }}>
            <Typography
              variant="caption"
              sx={{ fontWeight: 700, color: "text.secondary", textTransform: "uppercase", display: "block", mb: 1 }}
            >
              Chọn loại phòng:
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {rooms.map((room) => {
                const isSelected = activeRoom?.id === room.id;
                return (
                  <Button
                    key={room.id}
                    size="small"
                    variant={isSelected ? "contained" : "outlined"}
                    onClick={() => setSelectedRoomId(room.id)}
                    startIcon={<MeetingRoomOutlinedIcon sx={{ fontSize: 16 }} />}
                    sx={{
                      borderRadius: "8px",
                      textTransform: "none",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                      bgcolor: isSelected ? "primary.main" : "background.paper",
                      color: isSelected ? "primary.contrastText" : "text.primary",
                      borderColor: isSelected ? "primary.main" : "divider",
                    }}
                  >
                    {room.name}
                  </Button>
                );
              })}
            </Box>
          </Box>
        )}

        <Grid container spacing={3}>
          {/* Gallery Column */}
          <Grid size={{ xs: 12, md: 6 }}>
            <HomestayGallery
              key={activeRoom?.id ? `dialog-room-${activeRoom.id}` : "dialog-gallery"}
              mainImage={mainImage}
              images={roomImages}
              title={`${homestay.name} - ${activeRoom?.name || ""}`}
            />
          </Grid>

          {/* Details Column */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {/* Location */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <LocationOnIcon sx={{ color: "primary.main", fontSize: 20 }} />
                <Typography variant="body1" sx={{ color: "text.primary", fontWeight: 600 }}>
                  {homestay.location}
                </Typography>
              </Box>

              {/* Price */}
              <Box
                sx={(theme) => ({
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  p: 1.5,
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  borderRadius: "10px",
                  border: "1px solid",
                  borderColor: alpha(theme.palette.primary.main, 0.25),
                })}
              >
                <AttachMoneyIcon sx={{ color: "primary.main", fontSize: 22 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700, display: "block" }}>
                    Giá thuê ({activeRoom?.name || "Homestay"})
                  </Typography>
                  <Typography sx={{ fontWeight: 800, color: "primary.main", fontSize: "1.05rem" }}>
                    {formatRoomPrice(activeRoom?.priceAmount, activeRoom?.priceUnit)}
                  </Typography>
                </Box>
              </Box>

              {/* Description */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5, color: "text.primary" }}>
                  Mô Tả Loại Phòng {activeRoom ? `(${activeRoom.name})` : ""}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.7, whiteSpace: "pre-line" }}>
                  {activeRoom?.description || homestay.description || "Chưa có thông tin mô tả chi tiết."}
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, flexShrink: 0 }}>
        <Button
          onClick={onClose}
          variant="contained"
          color="primary"
          fullWidth
          sx={{
            width: { xs: "100%", sm: "auto" },
            minHeight: 42,
            borderRadius: "8px",
          }}
        >
          Đóng Xem Trước
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default HomestayDetailDialog;
