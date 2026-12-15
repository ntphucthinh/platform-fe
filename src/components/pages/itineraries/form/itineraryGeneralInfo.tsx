import React, { useState } from "react";
import {
  Card,
  Typography,
  Box,
  TextField,
  CircularProgress,
  Chip,
  Button,
  Collapse,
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
  isMobile?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  summaryTitle?: string;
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
  isMobile = false,
  isExpanded = true,
  onToggleExpand,
  summaryTitle = "",
}) => {
  const { resolveSrc, markFailed } = useThemeImageFallback();
  const [isMobileExtrasOpen, setIsMobileExtrasOpen] = useState(false);

  const errorCount = (
    ["title", "destination", "suitableFor", "description"] as const
  ).filter((field) => Boolean(errors[field])).length;
  const destinationLabel = selectedLocation?.label || "Chưa chọn địa điểm";
  const mobileSummaryLine = `${
    summaryTitle.trim() || "Chưa đặt tên"
  } · ${destinationLabel} · ${themes.length} chủ đề`;

  const renderThemesField = () => (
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
          mb: isMobile ? 0 : 1.5,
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
  );

  const renderCoverImageField = () => (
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
          p: { xs: 1.75, sm: 2.5 },
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: "center",
          gap: { xs: 1.5, sm: 2.5 },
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
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 1,
          }}
        >
          <Typography
            variant="body2"
            sx={{ color: "text.secondary", fontWeight: 500 }}
          >
            Tải lên ảnh bìa đại diện cho toàn bộ lịch trình (JPG, PNG, WebP).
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
                onClick={() => {
                  setValue("coverImage", "", { shouldDirty: true });
                  setValue("coverImageFile", null, { shouldDirty: true });
                  setValue("coverImagePath", null, { shouldDirty: true });
                }}
                sx={{ textTransform: "none" }}
              >
                Xóa ảnh
              </Button>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );

  const renderTravelTipsField = () => (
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
  );

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: { xs: "12px", sm: "14px" },
        border: 1,
        borderColor: isMobile && errorCount > 0 ? "error.main" : "divider",
        bgcolor: "background.paper",
        p: { xs: 0, sm: 3.5 },
        overflow: "hidden",
      }}
    >
      {isMobile ? (
        <Box
          component="button"
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          sx={{
            width: "100%",
            px: 2,
            py: 1.75,
            border: "none",
            bgcolor: "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
            textAlign: "left",
            cursor: "pointer",
            "&:active": { bgcolor: "action.hover" },
          }}
        >
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  fontSize: "0.95rem",
                  lineHeight: 1.3,
                }}
              >
                1. Thông tin chung
              </Typography>
              {errorCount > 0 && (
                <Chip
                  label={`${errorCount} lỗi`}
                  size="small"
                  color="error"
                  sx={{
                    height: 20,
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    borderRadius: "4px",
                  }}
                />
              )}
            </Box>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                display: "block",
                mt: 0.25,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {mobileSummaryLine}
            </Typography>
          </Box>
          {isExpanded ? (
            <KeyboardArrowUpIcon sx={{ color: "text.secondary", flexShrink: 0 }} />
          ) : (
            <KeyboardArrowDownIcon
              sx={{ color: "text.secondary", flexShrink: 0 }}
            />
          )}
        </Box>
      ) : (
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, color: "text.primary", mb: 2.5 }}
        >
          1. Thông tin chung
        </Typography>
      )}

      <Collapse
        in={!isMobile || isExpanded}
        sx={{
          width: "100%",
          "& .MuiCollapse-wrapper": { minWidth: 0 },
          "& .MuiCollapse-wrapperInner": { minWidth: 0, width: "100%" },
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: 2, sm: 2.5 },
            ...(isMobile
              ? {
                  px: 2,
                  py: 2,
                  borderTop: "1px solid",
                  borderColor: "divider",
                }
              : {}),
          }}
        >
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

          {/* Địa điểm Selectbox */}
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

          {isMobile ? (
            <>
              {/* Mobile: Mô tả tổng quan lên trước để nhập nhanh */}
              <TextField
                label="Mô tả tổng quan chuyến đi"
                placeholder="Mô tả cảm hứng, không khí, điểm nổi bật..."
                {...register("description")}
                multiline
                rows={2}
                fullWidth
                sx={{
                  "& textarea": {
                    resize: "vertical",
                  },
                }}
              />

              {/* Mobile: Gom nhóm thông tin mở rộng gọn gàng */}
              <Box
                sx={{
                  borderRadius: "8px",
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "background.default",
                  overflow: "hidden",
                }}
              >
                <Button
                  fullWidth
                  variant="text"
                  onClick={() => setIsMobileExtrasOpen((prev) => !prev)}
                  endIcon={
                    isMobileExtrasOpen ? (
                      <KeyboardArrowUpIcon fontSize="small" />
                    ) : (
                      <KeyboardArrowDownIcon fontSize="small" />
                    )
                  }
                  sx={{
                    justifyContent: "space-between",
                    px: 1.75,
                    py: 1.1,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "0.825rem",
                    color: "primary.main",
                    borderRadius: 0,
                  }}
                >
                  <span>Ảnh bìa, Chủ đề & Mẹo du lịch</span>
                </Button>

                <Collapse in={isMobileExtrasOpen}>
                  <Box
                    sx={{
                      p: 1.75,
                      bgcolor: "background.paper",
                      borderTop: "1px solid",
                      borderColor: "divider",
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                    }}
                  >
                    {renderThemesField()}
                    <TextField
                      label="Đối tượng phù hợp"
                      placeholder="Ví dụ: Cặp đôi, nhóm bạn, gia đình"
                      {...register("suitableFor")}
                      fullWidth
                    />
                    {renderCoverImageField()}
                    {renderTravelTipsField()}
                  </Box>
                </Collapse>
              </Box>
            </>
          ) : (
            <>
              {/* Desktop: Giữ nguyên tuyệt đối thứ tự và bố cục gốc */}
              <TextField
                label="Đối tượng phù hợp"
                placeholder="Ví dụ: Cặp đôi, nhóm bạn, gia đình"
                {...register("suitableFor")}
                fullWidth
              />
              {renderThemesField()}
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
              {renderCoverImageField()}
              {renderTravelTipsField()}
            </>
          )}
        </Box>
      </Collapse>
    </Card>
  );
};
