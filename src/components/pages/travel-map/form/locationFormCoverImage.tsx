import React from "react";
import {
  Box,
  Typography,
  Button,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { useThemeImageSrc } from "@/hooks/common/useDefaultNoImage";

export interface LocationFormCoverImageProps {
  coverImage?: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  isDragging: boolean;
  imageError: string | null;
  onFileInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onRemoveImage: () => void;
}

export const LocationFormCoverImage: React.FC<LocationFormCoverImageProps> = ({
  coverImage,
  fileInputRef,
  isDragging,
  imageError,
  onFileInputChange,
  onDragOver,
  onDragLeave,
  onDrop,
  onRemoveImage,
}) => {
  const {
    src: coverSrc,
    isFallback,
    onError: handleCoverError,
  } = useThemeImageSrc(coverImage);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 600, color: "text.primary" }}
        >
          Ảnh đại diện điểm đến
        </Typography>
        {coverImage && (
          <Button
            variant="text"
            color="error"
            size="small"
            startIcon={<DeleteOutlinedIcon fontSize="small" />}
            onClick={onRemoveImage}
            sx={{
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.8125rem",
              p: 0.5,
            }}
          >
            Xoá ảnh
          </Button>
        )}
      </Box>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/png,image/jpeg,image/webp,image/gif"
        style={{ display: "none" }}
        onChange={onFileInputChange}
      />

      {coverImage ? (
        <Box
          sx={{
            position: "relative",
            width: "100%",
            height: 180,
            borderRadius: "12px",
            overflow: "hidden",
            border: "1px solid",
            borderColor: "divider",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          <Box
            component="img"
            src={coverSrc}
            alt="Ảnh đại diện điểm đến"
            onError={handleCoverError}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: isFallback ? "contain" : "cover",
              p: isFallback ? 2 : 0,
              bgcolor: isFallback ? "action.hover" : "transparent",
              boxSizing: "border-box",
            }}
          />
          <Button
            variant="contained"
            size="small"
            startIcon={<CloudUploadOutlinedIcon fontSize="small" />}
            onClick={() => fileInputRef.current?.click()}
            sx={{
              position: "absolute",
              bottom: 12,
              right: 12,
              bgcolor: "rgba(15, 23, 42, 0.8)",
              backdropFilter: "blur(4px)",
              color: "#FFFFFF",
              textTransform: "none",
              fontWeight: 600,
              borderRadius: "8px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
              "&:hover": { bgcolor: "rgba(15, 23, 42, 0.95)" },
            }}
          >
            Thay đổi ảnh
          </Button>
        </Box>
      ) : (
        <Box
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          sx={(theme) => ({
            p: 3,
            border: "2px dashed",
            borderColor: isDragging ? "primary.main" : "divider",
            borderRadius: "12px",
            bgcolor: isDragging
              ? alpha(theme.palette.primary.main, 0.08)
              : "action.hover",
            textAlign: "center",
            cursor: "pointer",
            transition: "all 0.2s ease-in-out",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            "&:hover": {
              borderColor: "primary.main",
              bgcolor: "action.selected",
            },
          })}
        >
          <CloudUploadOutlinedIcon
            sx={{
              fontSize: 40,
              color: isDragging ? "primary.main" : "text.disabled",
              mb: 1,
            }}
          />
          <Typography
            variant="body2"
            sx={{ fontWeight: 600, color: "text.primary" }}
          >
            Kéo và thả ảnh vào đây, hoặc{" "}
            <Box
              component="span"
              sx={{ color: "primary.main", textDecoration: "underline" }}
            >
              chọn ảnh từ thiết bị
            </Box>
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", mt: 0.5 }}
          >
            Hỗ trợ PNG, JPG, WebP (Tối đa 10MB)
          </Typography>
        </Box>
      )}

      {imageError && (
        <Typography variant="caption" sx={{ color: "error.main", mt: 0.5 }}>
          {imageError}
        </Typography>
      )}
    </Box>
  );
};
