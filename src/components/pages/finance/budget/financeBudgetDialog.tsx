import React, { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import CloseIcon from "@mui/icons-material/Close";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { QUICK_BUDGET_PRESETS } from "@/constants/finance";
import { monthlyBudgetSchema } from "@/schemas/finance/financeSchema";
import { formatCompactVnd } from "@/utils/financeUtils";
import type {
  IMonthlyBudgetFormData,
  IMonthlyBudgetHistoryItem,
} from "@/types/pages/finance/finance";

export interface FinanceBudgetDialogProps {
  open: boolean;
  onClose: () => void;
  mode: "add" | "edit";
  selectedMonth: string;
  initialData: IMonthlyBudgetFormData;
  monthlyBudgetHistory: IMonthlyBudgetHistoryItem[];
  onSubmit: (data: IMonthlyBudgetFormData) => void;
}

interface FinanceBudgetDialogFormProps {
  onClose: () => void;
  mode: "add" | "edit";
  selectedMonth: string;
  initialData: IMonthlyBudgetFormData;
  monthlyBudgetHistory: IMonthlyBudgetHistoryItem[];
  onSubmit: (data: IMonthlyBudgetFormData) => void;
}

const FinanceBudgetDialogForm: React.FC<FinanceBudgetDialogFormProps> = ({
  onClose,
  mode,
  selectedMonth,
  initialData,
  monthlyBudgetHistory,
  onSubmit,
}) => {
  const [activePreset, setActivePreset] = useState<number>(
    initialData.monthlyLimit || 15000000,
  );
  const [dialogMode, setDialogMode] = useState<"add" | "edit">(mode);
  const [currentMonthVal, setCurrentMonthVal] = useState<string>(
    initialData.month || selectedMonth,
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<IMonthlyBudgetFormData>({
    resolver: yupResolver(monthlyBudgetSchema),
    defaultValues: {
      month: initialData.month || selectedMonth,
      monthlyLimit: initialData.monthlyLimit || 15000000,
    },
  });

  const handleMonthChange = (newMonth: string) => {
    if (dialogMode === "edit") return;
    setCurrentMonthVal(newMonth);
    setValue("month", newMonth, { shouldValidate: true });
    // Check if the newly selected month already has a budget
    const existing = monthlyBudgetHistory.find((item) => item.month === newMonth);
    if (existing) {
      setDialogMode("edit");
      setValue("monthlyLimit", existing.monthlyLimit, { shouldValidate: true });
      setActivePreset(existing.monthlyLimit);
    } else {
      setDialogMode("add");
    }
  };

  const handleSelectPreset = (amount: number) => {
    setActivePreset(amount);
    setValue("monthlyLimit", amount, { shouldValidate: true });
  };

  const handleFormSubmit = (data: IMonthlyBudgetFormData) => {
    onSubmit(
      dialogMode === "edit"
        ? { ...data, month: initialData.month || selectedMonth }
        : data,
    );
    onClose();
  };

  const formattedMonth = dayjs(`${currentMonthVal}-01`).isValid()
    ? `Tháng ${dayjs(`${currentMonthVal}-01`).format("MM/YYYY")}`
    : currentMonthVal;

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(handleFormSubmit)}
      sx={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <DialogTitle
        id="finance-budget-dialog-title"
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
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {dialogMode === "add" ? (
              <AddIcon color="primary" sx={{ fontSize: 20 }} />
            ) : (
              <EditOutlinedIcon color="primary" sx={{ fontSize: 20 }} />
            )}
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
              {dialogMode === "add" ? "Thêm ngân sách" : "Sửa ngân sách"}
            </Typography>
          </Box>
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              fontSize: "0.8125rem",
              mt: 0.35,
            }}
          >
            {dialogMode === "add"
              ? `Thiết lập hạn mức chi tiêu mới cho ${formattedMonth}`
              : `Cập nhật hạn mức chi tiêu áp dụng cho ${formattedMonth}`}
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

      {/* Content Body */}
      <DialogContent
        sx={{
          p: { xs: 2, sm: 2.5 },
          display: "flex",
          flexDirection: "column",
          gap: 2.25,
          overflowY: "auto",
        }}
      >
        {/* Month Picker */}
        <Box>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              fontSize: "0.8rem",
              mb: 0.75,
              display: "block",
            }}
          >
            {dialogMode === "edit" ? "Tháng áp dụng" : "Tháng áp dụng *"}
          </Typography>
          <DatePicker
            views={["year", "month"]}
            openTo="month"
            format="[Tháng] MM/YYYY"
            readOnly={dialogMode === "edit"}
            value={dayjs(`${currentMonthVal}-01`)}
            onChange={(newVal) => {
              if (dialogMode === "edit") return;
              if (newVal && newVal.isValid()) {
                handleMonthChange(newVal.format("YYYY-MM"));
              }
            }}
            slotProps={{
              textField: {
                fullWidth: true,
                size: "small",
                error: Boolean(errors.month),
                helperText: errors.month?.message,
                sx: {
                  pointerEvents: dialogMode === "edit" ? "none" : "auto",
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "8px",
                    bgcolor: "background.default",
                  },
                  "& .MuiOutlinedInput-input": {
                    fontWeight: 700,
                    color: "primary.main",
                    fontSize: "0.9rem",
                  },
                },
              },
            }}
          />
        </Box>

        {/* Monthly Budget Limit Input */}
        <Box>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              fontSize: "0.8rem",
              mb: 0.75,
              display: "block",
            }}
          >
            Hạn mức chi tiêu cả tháng (VNĐ) *
          </Typography>
          <TextField
            fullWidth
            size="medium"
            type="number"
            placeholder="VD: 15000000"
            {...register("monthlyLimit", {
              onChange: (e) => {
                const val = Number(e.target.value);
                if (!Number.isNaN(val)) setActivePreset(val);
              },
            })}
            error={Boolean(errors.monthlyLimit)}
            helperText={errors.monthlyLimit?.message}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 700,
                        color: "primary.main",
                      }}
                    >
                      VNĐ
                    </Typography>
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              "& .MuiInputBase-input": {
                fontWeight: 700,
                fontSize: "1.15rem",
                fontVariantNumeric: "tabular-nums",
              },
              "& .MuiOutlinedInput-root": {
                borderRadius: "8px",
              },
            }}
          />
        </Box>

        {/* Quick Preset Buttons */}
        <Box>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              color: "text.secondary",
              fontSize: "0.75rem",
              mb: 0.85,
              display: "block",
            }}
          >
            Chọn nhanh mức ngân sách phổ biến:
          </Typography>
          <Grid container spacing={0.85}>
            {QUICK_BUDGET_PRESETS.map((preset) => {
              const isPresetActive = activePreset === preset;
              return (
                <Grid key={preset} size={{ xs: 4, sm: 4 }}>
                  <Box
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectPreset(preset)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectPreset(preset);
                      }
                    }}
                    sx={{
                      py: 0.75,
                      px: 1,
                      borderRadius: "8px",
                      border: "1px solid",
                      borderColor: isPresetActive
                        ? "primary.main"
                        : "divider",
                      bgcolor: isPresetActive
                        ? "action.selected"
                        : "background.default",
                      color: isPresetActive
                        ? "primary.main"
                        : "text.primary",
                      fontWeight: isPresetActive ? 700 : 600,
                      fontSize: "0.8rem",
                      textAlign: "center",
                      cursor: "pointer",
                      fontVariantNumeric: "tabular-nums",
                      transition:
                        "border-color 0.15s ease, background-color 0.15s ease",
                      "&:hover": {
                        borderColor: "primary.main",
                        bgcolor: "action.selected",
                        color: "primary.main",
                      },
                      "&:focus-visible": {
                        outline: "2px solid",
                        outlineColor: "primary.main",
                        outlineOffset: 1,
                      },
                    }}
                  >
                    {formatCompactVnd(preset)}
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </Box>

      </DialogContent>

      {/* Footer Actions */}
      <DialogActions
        sx={{
          px: { xs: 2, sm: 2.5 },
          py: 1.5,
          borderTop: "1px solid",
          borderColor: "divider",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 1.25,
          bgcolor: "background.paper",
          flexShrink: 0,
        }}
      >
        <Button
          variant="outlined"
          color="inherit"
          onClick={onClose}
          sx={{
            height: 38,
            px: 2.25,
            borderRadius: "8px",
            fontWeight: 600,
            fontSize: "0.85rem",
            textTransform: "none",
            borderColor: "divider",
            color: "text.secondary",
            "&:hover": {
              bgcolor: "action.hover",
              borderColor: "text.disabled",
            },
          }}
        >
          Hủy
        </Button>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          startIcon={<SaveOutlinedIcon />}
          sx={{
            height: 38,
            px: 2.5,
            borderRadius: "8px",
            fontWeight: 600,
            fontSize: "0.85rem",
            textTransform: "none",
            boxShadow: "0 1px 3px 0 rgba(25, 118, 210, 0.25)",
          }}
        >
          Lưu ngân sách
        </Button>
      </DialogActions>
    </Box>
  );
};

export const FinanceBudgetDialog: React.FC<FinanceBudgetDialogProps> = (props) => {
  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      fullWidth
      maxWidth="sm"
      scroll="paper"
      aria-labelledby="finance-budget-dialog-title"
      sx={{
        "& .MuiDialog-paper": {
          width: "100%",
          maxWidth: 540,
          borderRadius: "12px",
          m: { xs: 1.5, sm: 2 },
          display: "flex",
          flexDirection: "column",
          boxShadow:
            "0 10px 25px -5px rgba(23, 32, 51, 0.1), 0 8px 10px -6px rgba(23, 32, 51, 0.06)",
        },
      }}
    >
      {props.open && (
        <FinanceBudgetDialogForm
          onClose={props.onClose}
          mode={props.mode}
          selectedMonth={props.selectedMonth}
          initialData={props.initialData}
          monthlyBudgetHistory={props.monthlyBudgetHistory}
          onSubmit={props.onSubmit}
        />
      )}
    </Dialog>
  );
};
