import AddIcon from "@mui/icons-material/Add";
import CheckIcon from "@mui/icons-material/Check";
import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import React from "react";
import { Controller } from "react-hook-form";
import { FinanceCategoryIcon } from "@/components/pages/finance/common/financeCategoryIcon";
import { FinanceTransactionAmountField } from "@/components/pages/finance/common/financeTransactionAmountField";
import { FinanceTransactionTypeField } from "@/components/pages/finance/common/financeTransactionTypeField";
import { TransactionType } from "@/constants/finance";
import { useFinanceTransactionForm } from "@/hooks/finance/useFinanceTransactionForm";
import type { IFinanceTransactionFormOptions } from "@/types/pages/finance/finance";

export interface FinanceTransactionFormProps
  extends IFinanceTransactionFormOptions {
  onCancel?: () => void;
  layout?: "card" | "dialog";
  isSubmitting?: boolean;
}

export const FinanceTransactionForm: React.FC<FinanceTransactionFormProps> = ({
  defaultDate,
  initialValues,
  mode = "create",
  onSubmit,
  onCancel,
  layout = "card",
  isSubmitting = false,
}) => {
  const {
    control,
    register,
    handleSubmit,
    setValue,
    errors,
    activeType,
    activeCategory,
    availableCategories,
    handleTypeChange,
    handleSelectCategory,
    handleQuickAddAmount,
    handleFormSubmit,
  } = useFinanceTransactionForm({ defaultDate, initialValues, mode, onSubmit });
  const isDialog = layout === "dialog";

  const formFieldsContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      {/* Amount input & Quick add suggestions */}
      <FinanceTransactionAmountField
        control={control}
        errors={errors}
        activeType={activeType}
        handleQuickAddAmount={handleQuickAddAmount}
        setValue={setValue}
      />

      {/* Transaction Type Selector (Khoản chi / Khoản thu) */}
      <FinanceTransactionTypeField
        handleTypeChange={handleTypeChange}
        activeType={activeType}
        errors={errors}
      />

      {/* Category Grid Selector */}
      <Box>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            color: "text.primary",
            fontSize: "0.825rem",
            mb: 0.85,
          }}
        >
          Danh mục phân loại
        </Typography>

        <Grid
          container
          spacing={0.85}
          sx={{
            minHeight: { xs: "auto", sm: isDialog ? 142 : 134 },
            alignContent: "flex-start",
          }}
        >
          {availableCategories.map((cat) => {
            const isSelected = activeCategory === cat.value;
            return (
              <Grid
                key={cat.value}
                size={{
                  xs: 6,
                  sm: 4,
                }}
              >
                <Box
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectCategory(cat.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectCategory(cat.value);
                    }
                  }}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 0.75,
                    px: 1,
                    py: 0.7,
                    height: "auto",
                    minHeight: 48,

                    boxSizing: "border-box",
                    borderRadius: "8px",
                    border: "1px solid",
                    borderColor: isSelected ? "primary.main" : "transparent",
                    bgcolor: isSelected
                      ? "action.selected"
                      : "surface.subtle",
                    cursor: "pointer",
                    transition:
                      "border-color 0.15s ease, background-color 0.15s ease",
                    "&:hover": {
                      borderColor: isSelected
                        ? "primary.main"
                        : "primary.light",
                      bgcolor: isSelected ? "action.selected" : "action.hover",
                    },
                    "&:focus-visible": {
                      outline: "2px solid",
                      outlineColor: "primary.main",
                      outlineOffset: 1,
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.85,
                      minWidth: 0,
                    }}
                  >
                    <FinanceCategoryIcon
                      category={cat.value}
                      color={cat.color}
                      size="small"
                    />
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: isSelected ? 700 : 500,
                        color: isSelected ? "primary.main" : "text.primary",
                        fontSize: "0.8125rem",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "normal",
                        lineHeight: 1.35,
                      }}
                    >
                      {cat.label}
                    </Typography>
                  </Box>

                  {isSelected && (
                    <CheckIcon
                      sx={{
                        fontSize: 14,
                        color: "primary.main",
                        flexShrink: 0,
                      }}
                    />
                  )}
                </Box>
              </Grid>
            );
          })}
        </Grid>

        <Box sx={{ minHeight: 20, mt: 0.5 }}>
          <Typography
            variant="caption"
            sx={{
              color: "error.main",
              fontSize: "0.8125rem",
              lineHeight: "20px",
              display: "block",
              visibility: errors.category ? "visible" : "hidden",
            }}
          >
            {errors.category?.message || " "}
          </Typography>
        </Box>
      </Box>

      {/* Note & Date (2 columns) */}
      <Grid container spacing={1.5}>
        <Grid size={{ xs: 12, sm: 7 }}>
          <TextField
            fullWidth
            label="Ghi chú chi tiết"
            placeholder="Ví dụ: Ăn sáng, mua rau củ siêu thị..."
            {...register("note")}
            error={Boolean(errors.note)}
            helperText={errors.note?.message || " "}
            slotProps={{
              formHelperText: {
                sx: {
                  minHeight: 20,
                  m: 0,
                  mt: 0.5,
                  visibility: errors.note ? "visible" : "hidden",
                },
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 5 }}>
          <Controller
            control={control}
            name="date"
            render={({ field }) => (
              <DatePicker
                label="Ngày giao dịch"
                format="DD/MM/YYYY"
                value={
                  field.value && dayjs(field.value).isValid()
                    ? dayjs(field.value)
                    : null
                }
                onChange={(newVal) => {
                  field.onChange(
                    newVal && newVal.isValid()
                      ? newVal.format("YYYY-MM-DD")
                      : "",
                  );
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: Boolean(errors.date),
                    helperText: errors.date?.message || " ",
                    sx: {
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "8px",
                      },
                      "& .MuiFormHelperText-root": {
                        minHeight: 20,
                        m: 0,
                        mt: 0.5,
                        visibility: errors.date ? "visible" : "hidden",
                      },
                    },
                  },
                }}
              />
            )}
          />
        </Grid>
      </Grid>
    </Box>
  );

  if (isDialog) {
    return (
      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit(handleFormSubmit)}
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        <DialogContent
          sx={{
            p: { xs: 2, sm: 2.5 },
            overflowY: "auto",
            flex: 1,
          }}
        >
          {formFieldsContent}
        </DialogContent>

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
            onClick={onCancel}
            disabled={isSubmitting}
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
            startIcon={mode === "edit" ? <CheckIcon /> : <AddIcon />}
            disabled={isSubmitting}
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
            {isSubmitting
              ? "Đang lưu..."
              : mode === "edit"
              ? "Cập nhật giao dịch"
              : activeType === TransactionType.Expense
              ? "Lưu khoản chi tiêu"
              : activeType === TransactionType.Income
              ? "Lưu khoản thu nhập"
              : "Lưu giao dịch"}
          </Button>
        </DialogActions>
      </Box>
    );
  }

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(handleFormSubmit)}
      sx={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        gap: 2,
      }}
    >
      {formFieldsContent}

      <Button
        type="submit"
        variant="contained"
        color="primary"
        startIcon={<AddIcon />}
        disabled={isSubmitting}
        sx={{
          mt: "auto",
          height: 44,
          fontWeight: 600,
          fontSize: "0.875rem",
          borderRadius: "8px",
        }}
      >
        {activeType === TransactionType.Expense
          ? "Lưu khoản chi tiêu"
          : activeType === TransactionType.Income
          ? "Lưu khoản thu nhập"
          : "Lưu giao dịch"}
      </Button>
    </Box>
  );
};
