import React from "react";
import {
  Card,
  Typography,
  Box,
  TextField,
  CircularProgress,
  Chip,
  Button,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import type {
  UseFormRegister,
  UseFormSetValue,
  FieldErrors,
} from "react-hook-form";
import type { IItineraryFormData } from "@/types/pages/itineraries/itinerary";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";
import { TravelLocationSelect } from "@/components/common/travelLocationSelect";

export interface ItineraryGeneralInfoProps {
  register: UseFormRegister<IItineraryFormData>;
  setValue: UseFormSetValue<IItineraryFormData>;
  errors: FieldErrors<IItineraryFormData>;
  isLoadingLocations: boolean;
  travelLocationsSelections: { label: string; value: string | number }[];
  selectedLocation: { label: string; value: string | number } | null;
  onRefetchLocations?: () => Promise<unknown> | void;
  isLoadingThemes: boolean;
  displayedThemes: string[];
  themes: string[];
  handleToggleTheme: (theme: string) => void;
  canToggleThemes: boolean;
  isThemesExpanded: boolean;
  setIsThemesExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  availableThemeNames: string[];
  coverImage: string;
  coverInputRef: React.RefObject<HTMLInputElement | null>;
  handleCoverUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  travelTipsText: string;
  setTravelTipsText: (val: string) => void;
}

export const ItineraryGeneralInfo: React.FC<ItineraryGeneralInfoProps> = ({
  register,
  setValue,
  errors,
  isLoadingLocations,
  travelLocationsSelections,
  selectedLocation,
  onRefetchLocations,
  isLoadingThemes,
  displayedThemes,
  themes,
  handleToggleTheme,
  canToggleThemes,
  isThemesExpanded,
  setIsThemesExpanded,
  availableThemeNames,
  coverImage,
  coverInputRef,
  handleCoverUpload,
  travelTipsText,
  setTravelTipsText,
}) => {
  const { resolveSrc, markFailed } = useThemeImageFallback();

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: "16px",
        border: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        p: { xs: 2.5, sm: 3.5 },
      }}
    >
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, color: "text.primary", mb: 2.5 }}
      >
        1. Thông tin chung
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        {/* Tên lịch trình (Full width) */}
        <TextField
          label="Tên lịch trình"
          placeholder="Ví dụ: Khám phá Đà Lạt – 3 ngày 2 đêm thơ mộng"
          {...register("title")}
          error={Boolean(errors.title)}
          helperText={errors.title?.message}
          fullWidth
          required
          size="medium"
        />

        {/* Row 2: Địa điểm Selectbox */}
        <TravelLocationSelect
          value={selectedLocation}
          onChange={(newVal) => {
            const nextId = newVal ? Number(newVal.value) : null;
            const nextLabel = newVal ? newVal.label : "";
            setValue("locationId", nextId, {
              shouldDirty: true,
              shouldValidate: true,
            });
            setValue("destination", nextLabel, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }}
          options={travelLocationsSelections}
          isLoading={isLoadingLocations}
          onRefetchOptions={onRefetchLocations}
          label="Địa điểm"
          placeholder="Chọn địa điểm (không bắt buộc)..."
          error={Boolean(errors.destination)}
          helperText={errors.destination?.message}
        />

        {/* Row 3: Đối tượng phù hợp */}
        <TextField
          label="Đối tượng phù hợp"
          placeholder="Ví dụ: Cặp đôi, nhóm bạn, gia đình"
          {...register("suitableFor")}
          fullWidth
        />

        {/* Row 4: Chủ đề */}
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 600, color: "text.primary" }}
            >
              Chủ đề chuyến đi
            </Typography>
            {isLoadingThemes && (
              <CircularProgress size={14} sx={{ color: "primary.main" }} />
            )}
          </Box>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1,
              mb: 1.5,
            }}
          >
            {displayedThemes.map((theme) => {
              const isSelected = themes.includes(theme);
              return (
                <Chip
                  key={theme}
                  label={theme}
                  clickable
                  color={isSelected ? "primary" : "default"}
                  variant={isSelected ? "filled" : "outlined"}
                  onClick={() => handleToggleTheme(theme)}
                  sx={{
                    fontWeight: 600,
                    borderRadius: "8px",
                  }}
                />
              );
            })}

            {canToggleThemes && (
              <Button
                size="small"
                variant="outlined"
                onClick={() => setIsThemesExpanded((prev) => !prev)}
                endIcon={
                  isThemesExpanded ? (
                    <KeyboardArrowUpIcon fontSize="small" />
                  ) : (
                    <KeyboardArrowDownIcon fontSize="small" />
                  )
                }
                sx={(theme) => ({
                  borderRadius: "8px",
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  height: 32,
                  borderColor: "divider",
                  color: isThemesExpanded ? "primary.main" : "text.secondary",
                  bgcolor: "background.default",
                  "&:hover": {
                    borderColor: "primary.main",
                    color: "primary.main",
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                  },
                })}
              >
                {isThemesExpanded
                  ? "Thu gọn"
                  : `Xem thêm (+${
                      availableThemeNames.length - displayedThemes.length
                    })`}
              </Button>
            )}
          </Box>
        </Box>

        {/* Row 5: Mô tả tổng quan */}
        <TextField
          label="Mô tả tổng quan chuyến đi"
          placeholder="Mô tả cảm hứng, không khí, điểm nổi bật của toàn bộ chuyến hành trình..."
          {...register("description")}
          multiline
          rows={3}
          fullWidth
          sx={{
            "& textarea": {
              resize: "vertical",
            },
          }}
        />

        {/* Row 6: Ảnh bìa (Cover Image with Local Preview) */}
        <Box>
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 600, color: "text.primary", mb: 1 }}
          >
            Ảnh bìa lịch trình
          </Typography>

          <Box
            sx={{
              border: "2px dashed",
              borderColor: "divider",
              borderRadius: "12px",
              p: 2.5,
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: "center",
              gap: 2.5,
              bgcolor: "background.default",
            }}
          >
            {coverImage && (
              <Box
                component="img"
                src={resolveSrc(coverImage)}
                alt="Ảnh bìa"
                onError={() => markFailed(coverImage)}
                sx={{
                  width: { xs: "100%", sm: 180 },
                  height: 120,
                  borderRadius: "8px",
                  objectFit: "cover",
                  bgcolor: "action.hover",
                }}
              />
            )}

            <Box
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 1,
              }}
            >
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", fontWeight: 500 }}
              >
                Tải lên ảnh bìa đại diện cho toàn bộ lịch trình (JPG, PNG,
                WebP).
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  flexWrap: "wrap",
                }}
              >
                <input
                  type="file"
                  ref={coverInputRef}
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleCoverUpload}
                />
                <Button
                  variant="outlined"
                  startIcon={<CloudUploadOutlinedIcon />}
                  onClick={() => coverInputRef.current?.click()}
                  sx={{
                    borderRadius: "8px",
                    textTransform: "none",
                    fontWeight: 600,
                  }}
                >
                  Chọn ảnh từ máy
                </Button>

                {coverImage && (
                  <Button
                    variant="text"
                    color="error"
                    startIcon={<DeleteOutlinedIcon />}
                    onClick={() =>
                      setValue("coverImage", "", { shouldDirty: true })
                    }
                    sx={{ textTransform: "none" }}
                  >
                    Xóa ảnh
                  </Button>
                )}
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Row 7: Lưu ý cho chuyến đi */}
        <TextField
          label="Lưu ý / Mẹo du lịch (Mỗi dòng một lưu ý)"
          value={travelTipsText}
          onChange={(e) => setTravelTipsText(e.target.value)}
          multiline
          rows={3}
          fullWidth
          helperText="Nhập các mẹo thời tiết, chuẩn bị trang phục, vé vào cổng..."
          sx={{
            "& textarea": {
              resize: "vertical",
            },
          }}
        />
      </Box>
    </Card>
  );
};
