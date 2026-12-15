import React from "react";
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
  Alert,
  CircularProgress,
  LinearProgress,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import type {
  IHomestayFormData,
  IHomestayItem,
} from "@/types/pages/homestay/homestay";
import { useHomestayForm } from "@/hooks/homestays/useHomestayForm";
import { DeleteConfirmDialog } from "@/components/common/deleteConfirmDialog";
import { HomestayGeneralInfoFields } from "@/components/pages/homestay/form/homestayGeneralInfoFields";
import { HomestayRoomCard } from "@/components/pages/homestay/form/homestayRoomCard";

export interface HomestayFormDialogProps {
  open: boolean;
  initialData?: IHomestayItem | null;
  onClose: () => void;
  onSubmit: (
    data: IHomestayFormData,
    onProgress?: (completed: number, total: number) => void,
  ) => Promise<void> | void;
}

export const HomestayFormDialog: React.FC<HomestayFormDialogProps> = ({
  open,
  initialData,
  onClose,
  onSubmit,
}) => {
  const {
    isEdit,
    register,
    handleSubmit,
    errors,
    roomFields,
    rooms,
    setFileInputRef,
    handleTriggerFileInput,
    formError,
    setFormError,
    roomToDeleteIndex,
    setRoomToDeleteIndex,
    isSubmittingAsync,
    uploadProgress,
    draggingRoomKey,
    isRoomExpanded,
    handleAddRoom,
    handleRequestDeleteRoom,
    handleConfirmDeleteRoom,
    handleToggleExpand,
    handleMoveRoom,
    handleRoomFieldChange,
    handleFileSelect,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleRemoveRoomImage,
    handleSetCover,
    handleReorderImage,
    handleFormSubmit,
  } = useHomestayForm({ initialData, onSubmit });

  return (
    <>
      <Dialog
        open={open}
        onClose={isSubmittingAsync ? undefined : onClose}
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
          <Typography
            variant="h6"
            component="h2"
            sx={{
              fontWeight: 700,
              color: "text.primary",
              fontSize: { xs: "1.05rem", sm: "1.25rem" },
            }}
          >
            {isEdit ? "Chỉnh Sửa Homestay" : "Thêm Homestay Mới"}
          </Typography>
          <IconButton
            onClick={onClose}
            disabled={isSubmittingAsync}
            size="small"
            aria-label="close modal"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <Box
          component="form"
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
          sx={{
            display: "flex",
            flexDirection: "column",
            flex: "1 1 auto",
            minHeight: 0,
            overflow: "hidden",
          }}
        >
          <DialogContent
            dividers
            sx={{
              py: 2.5,
              px: { xs: 2, sm: 3 },
              flex: "1 1 auto",
              overflowY: "auto",
              minHeight: 0,
            }}
          >
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <HomestayGeneralInfoFields
                register={register}
                errors={errors}
                disabled={isSubmittingAsync}
              />

              <Divider sx={{ my: 1 }} />

              <Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                    flexWrap: "wrap",
                    gap: 1.5,
                  }}
                >
                  <Box>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 700, color: "text.primary" }}
                    >
                      Danh Sách Loại Phòng
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                      Mỗi loại phòng có tên, giá thuê, mô tả và thư viện hình
                      ảnh riêng biệt.
                    </Typography>
                  </Box>

                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleAddRoom}
                    disabled={isSubmittingAsync}
                    sx={(theme) => ({
                      textTransform: "none",
                      fontWeight: 600,
                      borderRadius: "8px",
                      borderColor: alpha(theme.palette.primary.main, 0.4),
                    })}
                  >
                    + Thêm loại phòng
                  </Button>
                </Box>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                  {roomFields.map((field, index) => (
                    <HomestayRoomCard
                      key={field.fieldKey}
                      index={index}
                      totalRooms={roomFields.length}
                      fieldKey={field.fieldKey}
                      room={rooms[index] ?? field}
                      roomErrors={errors.rooms?.[index]}
                      expanded={isRoomExpanded(field.fieldKey, index)}
                      isDragging={draggingRoomKey === field.fieldKey}
                      disabled={isSubmittingAsync}
                      setFileInputRef={setFileInputRef}
                      onTriggerFileInput={handleTriggerFileInput}
                      onToggleExpand={handleToggleExpand}
                      onMoveRoom={handleMoveRoom}
                      onRequestDeleteRoom={handleRequestDeleteRoom}
                      onFieldChange={handleRoomFieldChange}
                      onFileSelect={handleFileSelect}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onSetCover={handleSetCover}
                      onReorderImage={handleReorderImage}
                      onRemoveImage={handleRemoveRoomImage}
                    />
                  ))}
                </Box>
              </Box>

              {uploadProgress && uploadProgress.total > 0 && (
                <Box
                  sx={(theme) => ({
                    p: 1.5,
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                    borderRadius: "8px",
                    border: "1px solid",
                    borderColor: alpha(theme.palette.primary.main, 0.3),
                  })}
                >
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, color: "primary.main", mb: 0.5 }}
                  >
                    Đang tải ảnh lên... {uploadProgress.completed}/
                    {uploadProgress.total} tệp (
                    {Math.round(
                      (uploadProgress.completed / uploadProgress.total) * 100,
                    )}
                    %)
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={
                      (uploadProgress.completed / uploadProgress.total) * 100
                    }
                    sx={{ height: 6, borderRadius: "4px" }}
                  />
                </Box>
              )}

              {formError && (
                <Alert
                  severity="error"
                  sx={{ borderRadius: "8px", fontSize: "0.85rem" }}
                  onClose={() => setFormError(null)}
                >
                  {formError}
                </Alert>
              )}
            </Box>
          </DialogContent>

          <DialogActions
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2,
              gap: 1,
              flexDirection: { xs: "column-reverse", sm: "row" },
              flexShrink: 0,
            }}
          >
            <Button
              onClick={onClose}
              variant="outlined"
              color="inherit"
              disabled={isSubmittingAsync}
              fullWidth
              sx={{
                width: { xs: "100%", sm: "auto" },
                minHeight: 42,
                borderRadius: "8px",
              }}
            >
              Hủy Bỏ
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={isSubmittingAsync}
              fullWidth
              startIcon={
                isSubmittingAsync ? (
                  <CircularProgress size={16} color="inherit" />
                ) : null
              }
              sx={{
                width: { xs: "100%", sm: "auto" },
                minHeight: 42,
                borderRadius: "8px",
              }}
            >
              {isSubmittingAsync
                ? uploadProgress && uploadProgress.total > 0
                  ? `Đang tải ảnh (${uploadProgress.completed}/${uploadProgress.total})...`
                  : "Đang lưu..."
                : isEdit
                ? "Cập Nhật Homestay"
                : "Tạo Homestay"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <DeleteConfirmDialog
        open={roomToDeleteIndex !== null}
        title="Xóa Loại Phòng"
        message="Bạn có chắc chắn muốn xóa loại phòng này? Hành động này không thể hoàn tác."
        loading={false}
        onClose={() => setRoomToDeleteIndex(null)}
        onConfirm={handleConfirmDeleteRoom}
      />
    </>
  );
};

export default HomestayFormDialog;
