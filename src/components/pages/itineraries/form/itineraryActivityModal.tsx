import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type { InferType } from "yup";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  IconButton,
  TextField,
  Box,
  Button,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";
import type { ActivityModalState } from "@/hooks/itineraries/useItineraryForm";
import { itineraryActivitySchema } from "@/schemas/itineraries/itinerarySchema";
import { RichTextEditor } from "@/components/common/richTextEditor";

type IActivityFormValues = InferType<typeof itineraryActivitySchema>;

export interface ItineraryActivityModalProps {
  activityModal: ActivityModalState;
  setActivityModal: React.Dispatch<React.SetStateAction<ActivityModalState>>;
  handleSaveActivity: () => void;
  activityImageInputRef: React.RefObject<HTMLInputElement | null>;
  handleActivityImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ItineraryActivityModal: React.FC<ItineraryActivityModalProps> = ({
  activityModal,
  setActivityModal,
  handleSaveActivity,
  activityImageInputRef,
  handleActivityImageUpload,
}) => {
  const { resolveSrc, markFailed, isFallback } = useThemeImageFallback();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const {
    setValue,
    reset,
    clearErrors,
    handleSubmit,
    formState: { errors },
  } = useForm<IActivityFormValues>({
    resolver: yupResolver(itineraryActivitySchema),
    defaultValues: {
      title: activityModal.title,
      time: activityModal.time,

      location: activityModal.location,
      mapUrl: activityModal.mapUrl,
      description: activityModal.description,
      image: activityModal.image,
    },
  });

  useEffect(() => {
    if (activityModal.open) {
      reset({
        title: activityModal.title,
        time: activityModal.time,

        location: activityModal.location,
        mapUrl: activityModal.mapUrl,
        description: activityModal.description,
        image: activityModal.image,
      });
      clearErrors();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activityModal.open, reset, clearErrors]);

  const handleClose = () => {
    clearErrors();
    setActivityModal((prev) => ({ ...prev, open: false }));
  };

  const handleConfirmClick = handleSubmit(() => {
    handleSaveActivity();
  });

  return (
    <Dialog
      open={activityModal.open}
      onClose={handleClose}
      fullScreen={isMobile}
      maxWidth="sm"
      fullWidth
      sx={
        isMobile
          ? undefined
          : {
              "& .MuiDialog-container": {
                alignItems: "center",
                justifyContent: "center",
                px: 2,
                py: 2,
              },
            }
      }
      slotProps={{
        paper: {
          sx: isMobile
            ? {
                borderRadius: 0,
                width: "100%",
                height: "100dvh",
                maxHeight: "100dvh",
                m: 0,
                display: "flex",
                flexDirection: "column",
                bgcolor: "background.paper",
              }
            : {
                borderRadius: "14px",
                overflow: "hidden",
                maxWidth: "sm",
                m: 0,
                maxHeight: {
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
          px: { xs: 2, sm: 3 },
          pt: {
            xs: "calc(12px + env(safe-area-inset-top, 0px))",
            sm: 2,
          },
          pb: { xs: 1.25, sm: 1 },
        }}
      >
        <Typography
          variant="h6"
          component="h2"
          sx={{
            fontWeight: 700,
            color: "text.primary",
            fontSize: { xs: "1rem", sm: "1.25rem" },
          }}
        >
          {activityModal.activityIndex !== null
            ? "Chỉnh sửa hoạt động"
            : "Thêm hoạt động mới"}
        </Typography>
        <IconButton
          size="small"
          aria-label="Đóng"
          onClick={handleClose}
          sx={
            isMobile
              ? {
                  width: 36,
                  height: 36,
                  borderRadius: "8px",
                  border: "1px solid",
                  borderColor: "divider",
                }
              : undefined
          }
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent
        dividers
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: { xs: 2, sm: 2.25 },
          px: { xs: 2, sm: 3 },
          py: { xs: 2, sm: 2.5 },
        }}
      >
        {/* Row 1: Tên hoạt động (Full width) */}
        <TextField
          label="Tên hoạt động"
          placeholder="Ví dụ: Ăn sáng tại chợ địa phương"
          value={activityModal.title}
          onChange={(e) => {
            const val = e.target.value;
            setActivityModal((prev) => ({ ...prev, title: val }));
            setValue("title", val);
            if (errors.title) clearErrors("title");
          }}
          slotProps={{ htmlInput: { maxLength: 200 } }}
          required
          fullWidth
          error={Boolean(errors.title)}
          helperText={errors.title?.message}
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: { xs: 1.5, sm: 2 },
          }}
        >
          <TimePicker
            label="Giờ bắt đầu"
            ampm={false}
            format="HH:mm"
            value={
              activityModal.time &&
              dayjs(`2000-01-01T${activityModal.time}`).isValid()
                ? dayjs(`2000-01-01T${activityModal.time}`)
                : null
            }
            onChange={(newValue) => {
              const formattedTime =
                newValue && newValue.isValid()
                  ? newValue.format("HH:mm")
                  : "";
              setActivityModal((prev) => ({
                ...prev,
                time: formattedTime,
              }));
              setValue("time", formattedTime);
              if (errors.time) clearErrors("time");
            }}
            slotProps={{
              actionBar: {
                actions: ["clear", "accept"],
              },
              textField: {
                fullWidth: true,
                error: Boolean(errors.time),
                helperText: errors.time?.message,
              },
            }}
          />

        </Box>

        {/* Row 3: Địa điểm cụ thể */}
        <TextField
          label="Địa điểm cụ thể"
          placeholder="Ví dụ: Nhà thờ Con Gà, đường Trần Phú"
          value={activityModal.location}
          onChange={(e) =>
            setActivityModal((prev) => ({
              ...prev,
              location: e.target.value,
            }))
          }
          fullWidth
        />

        {/* Row 4: Link Google Maps (Không bắt buộc) */}
        <TextField
          label="Link Google Maps (Không bắt buộc)"
          placeholder="Ví dụ: https://maps.app.goo.gl/... hoặc https://google.com/maps/..."
          value={activityModal.mapUrl}
          onChange={(e) => {
            const val = e.target.value;
            setActivityModal((prev) => ({
              ...prev,
              mapUrl: val,
            }));
            setValue("mapUrl", val);
            if (errors.mapUrl) clearErrors("mapUrl");
          }}
          error={Boolean(errors.mapUrl)}
          helperText={
            errors.mapUrl?.message ||
            "Dán link chia sẻ đúng địa điểm từ Google Maps để xác định vị trí và tạo cung đường chính xác hơn."
          }
          fullWidth
        />

        {/* Description */}
        <RichTextEditor
          label="Mô tả / Chi tiết"
          value={activityModal.description}
          characterLimit={500}
          onChange={(value) => {
            setActivityModal((prev) => ({ ...prev, description: value }));
            setValue("description", value, { shouldDirty: true, shouldValidate: true });
          }}
        />

        {/* Activity Image */}
        <Box>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              color: "text.secondary",
              mb: 1,
              display: "block",
            }}
          >
            Ảnh minh họa hoạt động (Tùy chọn)
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {activityModal.image && (
              <Box
                component="img"
                src={resolveSrc(activityModal.image)}
                alt="Ảnh hoạt động"
                onError={() => markFailed(activityModal.image)}
                sx={{
                  width: 64,
                  height: 52,
                  borderRadius: "8px",
                  objectFit: isFallback(activityModal.image) ? "contain" : "cover",
                }}
              />
            )}
            <input
              type="file"
              ref={activityImageInputRef}
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleActivityImageUpload}
            />
            <Button
              variant="outlined"
              size="small"
              startIcon={<CloudUploadOutlinedIcon />}
              onClick={() => activityImageInputRef.current?.click()}
              sx={{ borderRadius: "8px", textTransform: "none" }}
            >
              Tải ảnh lên
            </Button>
            {activityModal.image && (
              <Button
                size="small"
                color="error"
                onClick={() =>
                  setActivityModal((prev) => ({
                    ...prev,
                    image: "",
                    imageFile: null,
                    imagePath: null,
                  }))
                }
                sx={{ textTransform: "none" }}
              >
                Gỡ ảnh
              </Button>
            )}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: { xs: 2, sm: 3 },
          pt: { xs: 1.5, sm: 2 },
          pb: {
            xs: "calc(12px + env(safe-area-inset-bottom, 0px))",
            sm: 2,
          },
          gap: 1.25,
          flexDirection: "row",
        }}
      >
        <Button
          variant={isMobile ? "outlined" : "text"}
          onClick={handleClose}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "8px",
            borderColor: "divider",
            color: isMobile ? "text.primary" : "text.secondary",
            flex: { xs: 1, sm: "none" },
            minHeight: 42,
          }}
        >
          Hủy
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleConfirmClick}
          sx={{
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 600,
            boxShadow: "none",
            px: 2.5,
            flex: { xs: 1.5, sm: "none" },
            minHeight: 42,
          }}
        >
          {isMobile ? "Lưu hoạt động" : "Xác nhận"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
