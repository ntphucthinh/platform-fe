import React from "react";
import {
  Box,
  Dialog,
  DialogTitle,
  IconButton,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { FinanceTransactionForm } from "@/components/pages/finance/common/financeTransactionForm";
import type { IFinanceQuickFormData } from "@/types/pages/finance/finance";

export interface FinanceTransactionDialogProps {
  open: boolean;
  onClose: () => void;
  defaultDate?: string;
  initialValues?: Partial<IFinanceQuickFormData>;
  mode?: "create" | "edit";
  onSubmit: (formData: IFinanceQuickFormData) => void;
  isSubmitting?: boolean;
}

export const FinanceTransactionDialog: React.FC<FinanceTransactionDialogProps> = ({
  open,
  onClose,
  defaultDate,
  initialValues,
  mode = "create",
  onSubmit,
  isSubmitting = false,
}) => {
  const isEdit = mode === "edit";
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      scroll="paper"
      aria-labelledby="finance-transaction-dialog-title"
      sx={{
        "& .MuiDialog-container": {
          height: "100dvh",
        },
        "& .MuiDialog-paper": {
          width: "100%",
          maxWidth: 560,
          maxHeight: { xs: "calc(100dvh - 32px)", sm: "85dvh" },
          borderRadius: "12px",
          m: { xs: 1.5, sm: 2 },
          display: "flex",
          flexDirection: "column",
          boxShadow:
            "0 10px 25px -5px rgba(23, 32, 51, 0.1), 0 8px 10px -6px rgba(23, 32, 51, 0.06)",
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        id="finance-transaction-dialog-title"
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          px: { xs: 2, sm: 2.5 },
          py: 2,
          borderBottom: "1px solid",
          borderColor: "divider",
          flexShrink: 0,
        }}
      >
        <Box sx={{ pr: 1 }}>
          <Typography
            variant="h6"
            component="div"
            sx={{
              fontWeight: 700,
              fontSize: "1.05rem",
              color: "text.primary",
              lineHeight: 1.3,
            }}
          >
            {isEdit ? "Chỉnh sửa giao dịch" : "Thêm giao dịch"}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              fontSize: "0.8125rem",
              mt: 0.35,
            }}
          >
            {isEdit
              ? "Cập nhật thông tin khoản thu hoặc chi đã ghi nhận."
              : "Ghi nhận khoản thu hoặc chi mới vào sổ giao dịch."}
          </Typography>
        </Box>
        <IconButton
          size="small"
          onClick={onClose}
          aria-label="Đóng"
          sx={{
            color: "text.secondary",
            p: 0.5,
            mt: -0.5,
            mr: -0.5,
            "&:hover": {
              bgcolor: "action.hover",
              color: "text.primary",
            },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      {/* Body & Footer (Handled inside FinanceTransactionForm with layout="dialog") */}
      <FinanceTransactionForm
        layout="dialog"
        mode={mode}
        defaultDate={defaultDate}
        initialValues={initialValues}
        onSubmit={onSubmit}
        onCancel={onClose}
        isSubmitting={isSubmitting}
      />
    </Dialog>
  );
};
