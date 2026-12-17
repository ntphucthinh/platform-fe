import React from "react";
import { alpha } from "@mui/material/styles";
import {
  Box,
  Chip,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import type { IRoomFormImageItem } from "@/types/pages/homestay/homestay";
import {
  HOMESTAY_MEDIA_INPUT_ACCEPT,
  MAX_ROOM_MEDIA_ITEMS,
  isVideoMedia,
} from "@/constants/homestay";

export interface HomestayRoomMediaSectionProps {
  index: number;
  fieldKey: string;
  imageItems: IRoomFormImageItem[];
  isDragging: boolean;
  disabled: boolean;
  setFileInputRef: (fieldKey: string, el: HTMLInputElement | null) => void;
  onTriggerFileInput: (fieldKey: string) => void;
  onFileSelect: (
    index: number,
    fieldKey: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => void;
  onDragOver: (fieldKey: string, e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: (fieldKey: string, e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (index: number, e: React.DragEvent<HTMLDivElement>) => void;
  onSetCover: (index: number, imageId: string) => void;
  onReorderImage: (
    index: number,
    imgIndex: number,
    direction: "left" | "right",
  ) => void;
  onRemoveImage: (index: number, imageId: string) => void;
}

export const HomestayRoomMediaSection: React.FC<
  HomestayRoomMediaSectionProps
> = React.memo(
  ({
    index,
    fieldKey,
    imageItems,
    isDragging,
    disabled,
    setFileInputRef,
    onTriggerFileInput,
    onFileSelect,
    onDragOver,
    onDragLeave,
    onDrop,
    onSetCover,
    onReorderImage,
    onRemoveImage,
  }) => {
    const isLimitReached = imageItems.length >= MAX_ROOM_MEDIA_ITEMS;

    return (
      <Box sx={{ mt: 1 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, color: "text.primary" }}
          >
            Hình Ảnh Của Loại Phòng Này
          </Typography>
          <Chip
            label={`${imageItems.length}/${MAX_ROOM_MEDIA_ITEMS} ảnh`}
            size="small"
            color={isLimitReached ? "warning" : "default"}
            sx={{
              fontWeight: 700,
              fontSize: "0.75rem",
              borderRadius: "8px",
            }}
          />
        </Box>

        <Paper
          elevation={0}
          onDragOver={(e) => onDragOver(fieldKey, e)}
          onDragLeave={(e) => onDragLeave(fieldKey, e)}
          onDrop={(e) => onDrop(index, e)}
          onClick={() =>
            !disabled && !isLimitReached && onTriggerFileInput(fieldKey)
          }
          sx={(theme) => ({
            p: 2.5,
            textAlign: "center",
            borderRadius: "12px",
            border: "2px dashed",
            borderColor: isDragging ? "primary.main" : "divider",
            bgcolor: isDragging
              ? alpha(theme.palette.primary.main, 0.08)
              : "surface.subtle",
            cursor: disabled || isLimitReached ? "not-allowed" : "pointer",
            transition: "all 0.2s ease-in-out",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.6,
            mb: 2,
            "&:hover": {
              borderColor:
                disabled || isLimitReached ? "divider" : "primary.main",
            },
          })}
        >
          <Box
            sx={(theme) => ({
              width: 38,
              height: 38,
              borderRadius: "50%",
              bgcolor: isDragging
                ? alpha(theme.palette.primary.main, 0.16)
                : "action.hover",
              color: isDragging ? "primary.main" : "text.secondary",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            })}
          >
            <CloudUploadIcon sx={{ fontSize: 22 }} />
          </Box>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              color: isDragging ? "primary.main" : "text.primary",
              fontSize: "0.85rem",
            }}
          >
            {isLimitReached
              ? `Đã đạt giới hạn tối đa ${MAX_ROOM_MEDIA_ITEMS} hình ảnh cho loại phòng này`
              : "Kéo & thả ảnh vào đây hoặc nhấp để chọn tệp"}
          </Typography>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            Hỗ trợ PNG, JPG, JPEG, WebP. Tối đa {MAX_ROOM_MEDIA_ITEMS}{" "}
            ảnh/phòng.
          </Typography>

          <input
            ref={(el) => setFileInputRef(fieldKey, el)}
            type="file"
            multiple
            accept={HOMESTAY_MEDIA_INPUT_ACCEPT}
            style={{ display: "none" }}
            onChange={(e) => onFileSelect(index, fieldKey, e)}
            disabled={disabled || isLimitReached}
          />
        </Paper>

        {imageItems.length > 0 && (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
              gap: 1.5,
              p: 1.5,
              bgcolor: "surface.subtle",
              borderRadius: "12px",
              border: "1px solid",
              borderColor: "divider",
              maxHeight: 250,
              overflowY: "auto",
            }}
          >
            {imageItems.map((img, imgIndex) => (
              <Paper
                key={img.id}
                elevation={0}
                sx={{
                  position: "relative",
                  borderRadius: "8px",
                  overflow: "hidden",
                  border: img.isCover ? "2px solid" : "1px solid",
                  borderColor: img.isCover ? "primary.main" : "divider",
                  pt: "80%",
                  bgcolor: "action.hover",
                  "&:hover .action-bar": {
                    opacity: 1,
                  },
                }}
              >
                {img.file?.type.startsWith("video/") ||
                isVideoMedia(img.imagePath ?? img.url) ? (
                  <Box
                    component="video"
                    src={img.url}
                    muted
                    autoPlay
                    loop
                    playsInline
                    sx={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <Box
                    component="img"
                    loading="lazy"
                    decoding="async"
                    src={img.url}
                    alt={`Room img ${imgIndex + 1}`}
                    sx={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                )}

                {img.isCover && (
                  <Box
                    sx={{
                      position: "absolute",
                      bottom: 4,
                      left: 4,
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                      fontSize: "0.8125rem",
                      fontWeight: 700,
                      px: 0.6,
                      py: 0.2,
                      borderRadius: "4px",
                      zIndex: 2,
                    }}
                  >
                    Ảnh bìa
                  </Box>
                )}

                <Box
                  className="action-bar"
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bgcolor: "rgba(15, 23, 42, 0.6)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    p: 0.4,
                    opacity: 0,
                    transition: "opacity 0.2s",
                    zIndex: 3,
                  }}
                >
                  <Tooltip
                    title={img.isCover ? "Đang là ảnh bìa" : "Đặt làm ảnh bìa"}
                  >
                    <IconButton
                      size="small"
                      aria-label={img.isCover ? "Ảnh bìa hiện tại" : "Đặt làm ảnh bìa"}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSetCover(index, img.id);
                      }}
                      sx={{
                        color: img.isCover ? "warning.light" : "common.white",
                        p: 0.3,
                      }}
                    >
                      {img.isCover ? (
                        <StarIcon sx={{ fontSize: 16 }} />
                      ) : (
                        <StarBorderIcon sx={{ fontSize: 16 }} />
                      )}
                    </IconButton>
                  </Tooltip>

                  <Box sx={{ display: "flex", gap: 0.2 }}>
                    {imgIndex > 0 && (
                      <IconButton
                        size="small"
                        aria-label="Chuyển ảnh sang trái"
                        onClick={(e) => {
                          e.stopPropagation();
                          onReorderImage(index, imgIndex, "left");
                        }}
                        sx={{ color: "common.white", p: 0.2 }}
                      >
                        <ArrowBackIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    )}

                    {imgIndex < imageItems.length - 1 && (
                      <IconButton
                        size="small"
                        aria-label="Chuyển ảnh sang phải"
                        onClick={(e) => {
                          e.stopPropagation();
                          onReorderImage(index, imgIndex, "right");
                        }}
                        sx={{ color: "common.white", p: 0.2 }}
                      >
                        <ArrowForwardIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    )}
                  </Box>

                  <Tooltip title="Xóa ảnh này">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveImage(index, img.id);
                      }}
                      aria-label="Xóa ảnh phòng này"
                      sx={(theme) => ({
                        color: "error.main",
                        width: 30,
                        height: 30,
                        p: 0,
                        "&:hover": {
                          color: "error.dark",
                          bgcolor: alpha(theme.palette.error.main, 0.12),
                        },
                        "&:focus-visible": {
                          outline: "2px solid",
                          outlineColor: "error.main",
                          outlineOffset: 1,
                        },
                      })}
                    >
                      <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Paper>
            ))}
          </Box>
        )}
      </Box>
    );
  },
);

HomestayRoomMediaSection.displayName = "HomestayRoomMediaSection";
