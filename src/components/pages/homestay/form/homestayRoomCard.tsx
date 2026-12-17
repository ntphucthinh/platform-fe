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
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import type { FieldErrors } from "react-hook-form";
import {
  PriceUnit,
  type IHomestayRoomFormData,
} from "@/types/pages/homestay/homestay";
import type { HomestayRoomEditableField } from "@/hooks/homestays/useHomestayForm";
import { PRICE_UNIT_OPTIONS, formatRoomPrice } from "@/constants/homestay";
import { HomestayRoomMediaSection } from "./homestayRoomMediaSection";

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
    field: HomestayRoomEditableField,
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
            bgcolor: "surface.subtle",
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
                    fontSize: "0.75rem",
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
                  fontSize: "0.75rem",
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
                    aria-label="Di chuyển loại phòng lên"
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
                    aria-label="Di chuyển loại phòng xuống"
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
                    aria-label="Xóa loại phòng"
                    disabled={isOnlyRoom || disabled}
                    onClick={() => onRequestDeleteRoom(index)}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>

              <IconButton
                size="small"
                aria-label={expanded ? "Thu gọn loại phòng" : "Mở rộng loại phòng"}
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

            <HomestayRoomMediaSection
              index={index}
              fieldKey={fieldKey}
              imageItems={roomImageItems}
              isDragging={isDragging}
              disabled={disabled}
              setFileInputRef={setFileInputRef}
              onTriggerFileInput={onTriggerFileInput}
              onFileSelect={onFileSelect}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onSetCover={onSetCover}
              onReorderImage={onReorderImage}
              onRemoveImage={onRemoveImage}
            />
          </CardContent>
        </Collapse>
      </Card>
    );
  },
);

HomestayRoomCard.displayName = "HomestayRoomCard";
