import React from "react";
import { alpha } from "@mui/material/styles";
import {
  Box,
  Card,
  CardHeader,
  CardContent,
  Chip,
  Collapse,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import type { FieldErrors } from "react-hook-form";
import {
  PriceUnit,
  type IHomestayRoomFormData,
} from "@/types/pages/homestay/homestay";
import { PRICE_UNIT_OPTIONS, formatRoomPrice } from "@/constants/homestay";

export interface HomestayRoomCardProps {
  index: number;
  totalRooms: number;
  fieldKey: string;
  room: IHomestayRoomFormData;
  roomErrors?: FieldErrors<IHomestayRoomFormData>;
  expanded: boolean;
  isDragging: boolean;
  disabled: boolean;
  setFileInputRef: (fieldKey: string, el: HTMLInputElement | null) => void;
  onTriggerFileInput: (fieldKey: string) => void;
  onToggleExpand: (fieldKey: string, index: number) => void;
  onMoveRoom: (index: number, direction: "up" | "down") => void;
  onRequestDeleteRoom: (index: number) => void;
  onFieldChange: (
    index: number,
    field: "name" | "priceText" | "priceAmount" | "priceUnit" | "description",
    value: string | number | PriceUnit | null,
  ) => void;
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

export const HomestayRoomCard: React.FC<HomestayRoomCardProps> = React.memo(
  ({
    index,
    totalRooms,
    fieldKey,
    room,
    roomErrors,
    expanded,
    isDragging,
    disabled,
    setFileInputRef,
    onTriggerFileInput,
    onToggleExpand,
    onMoveRoom,
    onRequestDeleteRoom,
    onFieldChange,
    onFileSelect,
    onDragOver,
    onDragLeave,
    onDrop,
    onSetCover,
    onReorderImage,
    onRemoveImage,
  }) => {
    const roomImageItems = room.imageItems ?? [];
    const isOnlyRoom = totalRooms === 1;

    return (
      <Card
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: roomErrors ? "error.main" : "divider",
          borderRadius: "12px",
          overflow: "hidden",
          bgcolor: "background.paper",
        }}
      >
        <CardHeader
          role="button"
          tabIndex={0}
          aria-expanded={expanded}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onToggleExpand(fieldKey, index);
            }
          }}
          sx={{
            bgcolor: "background.default",
            py: 1.5,
            px: 2,
            borderBottom: expanded ? "1px solid" : "none",
            borderColor: "divider",
            cursor: "pointer",
            "&:focus-visible": {
              outline: "2px solid",
              outlineColor: "primary.main",
              outlineOffset: -2,
            },
          }}
          onClick={() => onToggleExpand(fieldKey, index)}
          avatar={
            <MeetingRoomOutlinedIcon
              sx={{ color: "primary.main", fontSize: 24 }}
            />
          }
          title={
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, color: "text.primary" }}
              >
                {room.name || `Loại phòng #${index + 1}`}
              </Typography>
              {room.priceAmount !== null &&
              room.priceAmount !== undefined &&
              Number(room.priceAmount) > 0 ? (
                <Chip
                  label={formatRoomPrice(
                    Number(room.priceAmount),
                    room.priceUnit || PriceUnit.PerRoomPerNight,
                  )}
                  size="small"
                  sx={(theme) => ({
                    bgcolor: alpha(theme.palette.primary.main, 0.12),
                    color: "primary.main",
                    fontWeight: 600,
                    fontSize: "0.72rem",
                    borderRadius: "8px",
                  })}
                />
              ) : null}
              <Chip
                label={`${roomImageItems.length} ảnh`}
                size="small"
                sx={{
                  bgcolor: "action.hover",
                  color: "text.secondary",
                  fontWeight: 600,
                  fontSize: "0.72rem",
                  borderRadius: "8px",
                }}
              />
            </Box>
          }
          action={
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Tooltip title="Di chuyển lên">
                <span>
                  <IconButton
                    size="small"
                    disabled={index === 0 || disabled}
                    onClick={() => onMoveRoom(index, "up")}
                  >
                    <KeyboardArrowUpIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>

              <Tooltip title="Di chuyển xuống">
                <span>
                  <IconButton
                    size="small"
                    disabled={index === totalRooms - 1 || disabled}
                    onClick={() => onMoveRoom(index, "down")}
                  >
                    <KeyboardArrowDownIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>

              <Tooltip
                title={
                  isOnlyRoom
                    ? "Không thể xóa loại phòng duy nhất"
                    : "Xóa loại phòng này"
                }
              >
                <span>
                  <IconButton
                    size="small"
                    color="error"
                    disabled={isOnlyRoom || disabled}
                    onClick={() => onRequestDeleteRoom(index)}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>

              <IconButton
                size="small"
                onClick={() => onToggleExpand(fieldKey, index)}
              >
                {expanded ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
              </IconButton>
            </Box>
          }
        />

        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <CardContent
            sx={{
              p: 2.5,
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "2fr 1.5fr 1.5fr",
                },
                gap: 2,
              }}
            >
              <TextField
                required
                fullWidth
                label="Tên Loại Phòng"
                placeholder="Ví dụ: Room 1, Căn Bê Tông, Phòng Giường Đôi"
                value={room.name || ""}
                onChange={(e) => onFieldChange(index, "name", e.target.value)}
                error={Boolean(roomErrors?.name)}
                helperText={roomErrors?.name?.message}
                size="small"
                disabled={disabled}
              />

              <TextField
                fullWidth
                type="number"
                label="Giá thuê"
                placeholder="500000"
                value={
                  room.priceAmount !== null && room.priceAmount !== undefined
                    ? room.priceAmount
                    : ""
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "") {
                    onFieldChange(index, "priceAmount", null);
                  } else {
                    const num = Number(val);
                    if (num >= 0) {
                      onFieldChange(index, "priceAmount", num);
                    }
                  }
                }}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <Typography
                          variant="caption"
                          sx={{
                            color: "text.secondary",
                            fontWeight: 700,
                          }}
                        >
                          VNĐ
                        </Typography>
                      </InputAdornment>
                    ),
                  },
                  htmlInput: {
                    min: 0,
                    step: 1000,
                  },
                }}
                error={Boolean(roomErrors?.priceAmount)}
                helperText={
                  roomErrors?.priceAmount?.message ||
                  (room.priceAmount !== null &&
                  room.priceAmount !== undefined &&
                  Number(room.priceAmount) > 0
                    ? `${new Intl.NumberFormat("vi-VN").format(
                        Number(room.priceAmount),
                      )}đ`
                    : "Nhập giá thuê (số dương)")
                }
                size="small"
                disabled={disabled}
              />

              <TextField
                select
                fullWidth
                label="Đơn vị tính"
                value={room.priceUnit || PriceUnit.PerRoomPerNight}
                onChange={(e) =>
                  onFieldChange(index, "priceUnit", e.target.value as PriceUnit)
                }
                size="small"
                disabled={disabled}
              >
                {PRICE_UNIT_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Mô Tả Loại Phòng"
              placeholder="Chi tiết tiện nghi, số lượng giường, ban công, view..."
              value={room.description || ""}
              onChange={(e) =>
                onFieldChange(index, "description", e.target.value)
              }
              size="small"
              disabled={disabled}
              sx={{
                "& textarea": {
                  resize: "vertical",
                },
              }}
            />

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
                  label={`${roomImageItems.length}/50 ảnh`}
                  size="small"
                  color={roomImageItems.length >= 50 ? "warning" : "default"}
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
                  !disabled &&
                  roomImageItems.length < 50 &&
                  onTriggerFileInput(fieldKey)
                }
                sx={(theme) => ({
                  p: 2.5,
                  textAlign: "center",
                  borderRadius: "12px",
                  border: "2px dashed",
                  borderColor: isDragging ? "primary.main" : "divider",
                  bgcolor: isDragging
                    ? alpha(theme.palette.primary.main, 0.08)
                    : "background.default",
                  cursor:
                    disabled || roomImageItems.length >= 50
                      ? "not-allowed"
                      : "pointer",
                  transition: "all 0.2s ease-in-out",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 0.6,
                  mb: 2,
                  "&:hover": {
                    borderColor:
                      disabled || roomImageItems.length >= 50
                        ? "divider"
                        : "primary.main",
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
                  {roomImageItems.length >= 50
                    ? "Đã đạt giới hạn tối đa 50 hình ảnh cho loại phòng này"
                    : "Kéo & thả ảnh vào đây hoặc nhấp để chọn tệp"}
                </Typography>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  Hỗ trợ PNG, JPG, JPEG, WebP. Tối đa 50 ảnh/phòng.
                </Typography>

                <input
                  ref={(el) => setFileInputRef(fieldKey, el)}
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp,image/jpg,video/mp4,video/webm,video/quicktime,video/ogg"
                  style={{ display: "none" }}
                  onChange={(e) => onFileSelect(index, fieldKey, e)}
                  disabled={disabled || roomImageItems.length >= 50}
                />
              </Paper>

              {roomImageItems.length > 0 && (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(110px, 1fr))",
                    gap: 1.5,
                    p: 1.5,
                    bgcolor: "background.default",
                    borderRadius: "12px",
                    border: "1px solid",
                    borderColor: "divider",
                    maxHeight: 250,
                    overflowY: "auto",
                  }}
                >
                  {roomImageItems.map((img, imgIndex) => (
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
                      {img.mediaType === "video" ? (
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
                            fontSize: "0.65rem",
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
                          title={
                            img.isCover
                              ? "Đang là ảnh bìa"
                              : "Đặt làm ảnh bìa"
                          }
                        >
                          <IconButton
                            size="small"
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
                              onClick={(e) => {
                                e.stopPropagation();
                                onReorderImage(index, imgIndex, "left");
                              }}
                              sx={{ color: "common.white", p: 0.2 }}
                            >
                              <ArrowBackIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                          )}

                          {imgIndex < roomImageItems.length - 1 && (
                            <IconButton
                              size="small"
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
          </CardContent>
        </Collapse>
      </Card>
    );
  },
);

HomestayRoomCard.displayName = "HomestayRoomCard";
