import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Box,
  Typography,
  Chip,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import PhotoCameraBackOutlinedIcon from "@mui/icons-material/PhotoCameraBackOutlined";
import type { IRemovedDatePhotoSummary } from "@/types/pages/travel-memories/travelMemory";

export interface TravelMemoryDateConfirmDialogProps {
  open: boolean;
  removedDates: IRemovedDatePhotoSummary[];
  onCancel: () => void;
  onConfirm: () => void;
}

export const TravelMemoryDateConfirmDialog: React.FC<
  TravelMemoryDateConfirmDialogProps
> = ({ open, removedDates, onCancel, onConfirm }) => {
  const totalPhotos = removedDates.reduce(
    (sum, item) => sum + item.photoCount,
    0,
  );

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth="sm"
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
            p: 1,
            m: 0,
            width: { xs: "100%", sm: "auto" },
            maxWidth: { xs: "100%", sm: "sm" },
            maxHeight: {
              xs: "calc(100dvh - 24px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))",
              sm: "calc(100dvh - 48px)",
            },
            display: "flex",
            flexDirection: "column",
          },
        },
      }}
    >
      <DialogTitle component="div" sx={{ pb: 1, px: { xs: 2, sm: 3 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={(theme) => ({
              width: 44,
              height: 44,
              borderRadius: "12px",
              bgcolor: alpha(theme.palette.error.main, 0.1),
              color: "error.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            })}
          >
            <WarningAmberRoundedIcon sx={{ fontSize: 26 }} />
          </Box>
          <Box>
            <Typography
              variant="h6"
              component="h2"
              sx={{ fontWeight: 700, color: "text.primary" }}
            >
              Xác nhận thay đổi khoảng thời gian
            </Typography>
            <Typography
              variant="caption"
              component="p"
              sx={{ color: "text.secondary" }}
            >
              Một số ngày đã chọn trước đó có chứa hình ảnh
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 1.5, pb: 2 }}>
        <DialogContentText
          component="div"
          sx={{ color: "text.primary", fontSize: "0.95rem", mb: 2 }}
        >
          Khoảng thời gian mới không bao gồm{" "}
          <strong>{removedDates.length} ngày</strong> có hình ảnh đã chọn. Nếu
          tiếp tục, <strong>{totalPhotos} hình ảnh</strong> thuộc các ngày này
          sẽ bị hủy bỏ. Các ngày vẫn nằm trong khoảng thời gian mới sẽ được giữ
          nguyên ảnh.
        </DialogContentText>

        <Box
          sx={{
            bgcolor: "background.default",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: "8px",
            p: 1.5,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              color: "text.secondary",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              display: "block",
              mb: 1,
            }}
          >
            Các ngày và số lượng ảnh bị ảnh hưởng:
          </Typography>

          <List dense disablePadding>
            {removedDates.map((item) => (
              <ListItem
                key={item.date}
                sx={{
                  px: 1.5,
                  py: 0.75,
                  borderRadius: "4px",
                  bgcolor: "background.paper",
                  border: "1px solid",
                  borderColor: "divider",
                  mb: 0.5,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <ListItemText
                  primary={
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 600, color: "text.primary" }}
                    >
                      {item.formattedDate}
                    </Typography>
                  }
                  secondary={
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      Mã ngày: {item.date}
                    </Typography>
                  }
                />
                <Chip
                  icon={
                    <PhotoCameraBackOutlinedIcon
                      sx={{ fontSize: "14px !important" }}
                    />
                  }
                  label={`${item.photoCount} ảnh`}
                  size="small"
                  sx={(theme) => ({
                    bgcolor: alpha(theme.palette.error.main, 0.12),
                    color:
                      theme.palette.mode === "dark"
                        ? theme.palette.error.light
                        : theme.palette.error.dark,
                    fontWeight: 600,
                    fontSize: "0.75rem",
                  })}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: { xs: 2, sm: 3 },
          pb: 2,
          gap: 1,
          flexDirection: { xs: "column-reverse", sm: "row" },
        }}
      >
        <Button
          variant="outlined"
          color="inherit"
          onClick={onCancel}
          fullWidth
          sx={{
            borderColor: "divider",
            color: "text.secondary",
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "8px",
            minHeight: 42,
            width: { xs: "100%", sm: "auto" },
            px: 2,
            "&:focus-visible": {
              outline: "2px solid",
              outlineColor: "primary.main",
              outlineOffset: 2,
            },
          }}
        >
          Hủy & giữ ngày cũ
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={onConfirm}
          fullWidth
          sx={{
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "8px",
            boxShadow: "none",
            minHeight: 42,
            width: { xs: "100%", sm: "auto" },
            px: 2,
            "&:focus-visible": {
              outline: "2px solid",
              outlineColor: "error.main",
              outlineOffset: 2,
            },
          }}
        >
          Xác nhận loại bỏ ảnh & đổi ngày
        </Button>
      </DialogActions>
    </Dialog>
  );
};
