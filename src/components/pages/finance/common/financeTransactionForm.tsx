import React, { useEffect } from "react";
import {
  Box,
  Button,
  Chip,
  DialogActions,
  DialogContent,
  Grid,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { Controller, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import AddIcon from "@mui/icons-material/Add";
import SouthWestIcon from "@mui/icons-material/SouthWest";
import NorthEastIcon from "@mui/icons-material/NorthEast";
import CheckIcon from "@mui/icons-material/Check";
import {
  TRANSACTION_CATEGORY_OPTIONS,
  TransactionCategory,
  TransactionType,
  QUICK_AMOUNT_SUGGESTIONS,
} from "@/constants/finance";
import { financeQuickFormSchema } from "@/schemas/finance/financeSchema";
import { FinanceCategoryIcon } from "@/components/pages/finance/common/financeCategoryIcon";
import type { IFinanceQuickFormData } from "@/types/pages/finance/finance";

export interface FinanceTransactionFormProps {
  defaultDate?: string;
  initialValues?: Partial<IFinanceQuickFormData>;
  mode?: "create" | "edit";
  onSubmit: (formData: IFinanceQuickFormData) => void;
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
    getValues,
    setValue,
    reset,
    formState: { errors },
  } = useForm<IFinanceQuickFormData>({
    resolver: yupResolver(financeQuickFormSchema),
    defaultValues: {
      memberId: initialValues?.memberId,
      type: initialValues?.type,
      amount: initialValues?.amount,
      category: initialValues?.category,
      note: initialValues?.note ?? "",
      date: initialValues?.date ?? defaultDate,
    },
  });

  const watchedType = useWatch({ control, name: "type" });
  const watchedCategory = useWatch({ control, name: "category" });
  const activeType = (watchedType || null) as TransactionType | null;
  const activeCategory = (watchedCategory || null) as TransactionCategory | null;

  useEffect(() => {
    if (initialValues) {
      reset({
        memberId: initialValues.memberId,
        type: initialValues.type,
        amount: initialValues.amount,
        category: initialValues.category,
        note: initialValues.note ?? "",
        date: initialValues.date ?? defaultDate,
      });
    } else if (defaultDate) {
      setValue("date", defaultDate);
    }
  }, [initialValues, defaultDate, reset, setValue]);

  const availableCategories = activeType
    ? TRANSACTION_CATEGORY_OPTIONS.filter((cat) => cat.type === activeType)
    : TRANSACTION_CATEGORY_OPTIONS;

  const handleTypeChange = (nextType: TransactionType) => {
    if (activeType === nextType) {
      setValue("type", "" as unknown as TransactionType, {
        shouldValidate: true,
      });
      setValue("category", "" as unknown as TransactionCategory, {
        shouldValidate: false,
      });
      return;
    }
    setValue("type", nextType, { shouldValidate: true });
    const currentCat = TRANSACTION_CATEGORY_OPTIONS.find(
      (cat) => cat.value === activeCategory,
    );
    if (currentCat && currentCat.type !== nextType) {
      setValue("category", "" as unknown as TransactionCategory, {
        shouldValidate: false,
      });
    }
  };

  const handleSelectCategory = (catValue: TransactionCategory) => {
    if (activeCategory === catValue) {
      setValue("category", "" as unknown as TransactionCategory, {
        shouldValidate: true,
      });
      return;
    }
    const matchedCat = TRANSACTION_CATEGORY_OPTIONS.find(
      (cat) => cat.value === catValue,
    );
    if (matchedCat) {
      setValue("type", matchedCat.type, { shouldValidate: true });
    }
    setValue("category", catValue, { shouldValidate: true });
  };

  const handleQuickAddAmount = (delta: number) => {
    const base = Number(getValues("amount")) || 0;
    setValue("amount", base + delta, { shouldValidate: true });
  };

  const handleFormSubmit = (formData: IFinanceQuickFormData) => {
    onSubmit(formData);
    if (mode === "create") {
      reset({
        amount: "" as unknown as number,
        category: "" as unknown as TransactionCategory,
        type: "" as unknown as TransactionType,
        note: "",
        date: defaultDate,
      });
    }
  };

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
      <Box>
        <Controller
          control={control}
          name="amount"
          render={({ field }) => (
            <TextField
              fullWidth
              type="number"
              label="Số tiền giao dịch (VNĐ)"
              placeholder="Ví dụ: 55000"
              value={
                field.value === undefined || field.value === null
                  ? ""
                  : field.value
              }
              onChange={(e) => {
                const val = e.target.value;
                field.onChange(val === "" ? "" : Number(val));
              }}
              error={Boolean(errors.amount)}
              helperText={errors.amount?.message}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 700,
                          color:
                            activeType === TransactionType.Expense
                              ? "#DC2626"
                              : activeType === TransactionType.Income
                              ? "#10B981"
                              : "text.secondary",
                        }}
                      >
                        VNĐ
                      </Typography>
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                "& input": {
                  fontWeight: 700,
                  fontSize: "1.05rem",
                  fontVariantNumeric: "tabular-nums",
                },
              }}
            />
          )}
        />

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 0.75,
            mt: 1,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontWeight: 600,
              fontSize: "0.75rem",
              mr: 0.25,
              flexShrink: 0,
            }}
          >
            Cộng nhanh:
          </Typography>
          {QUICK_AMOUNT_SUGGESTIONS.map((val) => (
            <Chip
              key={val}
              label={`+${val / 1000}k`}
              size="small"
              onClick={() => handleQuickAddAmount(val)}
              sx={{
                height: 30,
                px: 0.5,
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "0.8rem",
                bgcolor: "background.default",
                border: "1px solid",
                borderColor: "divider",
                color: "text.primary",
                fontVariantNumeric: "tabular-nums",
                flexShrink: 0,
                "&:hover": {
                  bgcolor: "action.selected",
                  borderColor: "primary.light",
                  color: "primary.main",
                },
              }}
            />
          ))}
          <Chip
            label="Đặt về 0"
            size="small"
            onClick={() => setValue("amount", 0, { shouldValidate: false })}
            sx={{
              height: 24,
              borderRadius: "8px",
              fontWeight: 500,
              fontSize: "0.75rem",
              bgcolor: "transparent",
              color: "text.secondary",
              flexShrink: 0,
              "&:hover": {
                bgcolor: "action.hover",
                color: "text.primary",
              },
            }}
          />
        </Box>
      </Box>

      {/* Transaction Type Selector (Khoản chi / Khoản thu) */}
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
          Loại giao dịch
        </Typography>

        <Grid container spacing={0.85}>
          <Grid size={{ xs: 6, sm: 6 }}>
            <Box
              role="button"
              tabIndex={0}
              onClick={() => handleTypeChange(TransactionType.Expense)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleTypeChange(TransactionType.Expense);
                }
              }}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 0.75,
                px: 1,
                py: 0.7,
                height: 40,
                minHeight: 40,
                maxHeight: 40,
                boxSizing: "border-box",
                borderRadius: "8px",
                border: "1px solid",
                borderColor:
                  activeType === TransactionType.Expense ? "#DC2626" : "divider",
                bgcolor:
                  activeType === TransactionType.Expense
                    ? "action.selected"
                    : "background.paper",
                cursor: "pointer",
                transition:
                  "border-color 0.15s ease, background-color 0.15s ease",
                "&:hover": {
                  borderColor:
                    activeType === TransactionType.Expense ? "#DC2626" : "primary.light",
                  bgcolor:
                    activeType === TransactionType.Expense
                      ? "action.selected"
                      : "action.hover",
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
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: "8px",
                    bgcolor: "#FEE2E2",
                    color: "#DC2626",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <SouthWestIcon sx={{ fontSize: 16 }} />
                </Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: activeType === TransactionType.Expense ? 700 : 500,
                    color:
                      activeType === TransactionType.Expense ? "#DC2626" : "text.primary",
                    fontSize: "0.775rem",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  Khoản chi
                </Typography>
              </Box>

              {activeType === TransactionType.Expense && (
                <CheckIcon
                  sx={{
                    fontSize: 14,
                    color: "#DC2626",
                    flexShrink: 0,
                  }}
                />
              )}
            </Box>
          </Grid>

          <Grid size={{ xs: 6, sm: 6 }}>
            <Box
              role="button"
              tabIndex={0}
              onClick={() => handleTypeChange(TransactionType.Income)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleTypeChange(TransactionType.Income);
                }
              }}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 0.75,
                px: 1,
                py: 0.7,
                height: 40,
                minHeight: 40,
                maxHeight: 40,
                boxSizing: "border-box",
                borderRadius: "8px",
                border: "1px solid",
                borderColor:
                  activeType === TransactionType.Income ? "#10B981" : "divider",
                bgcolor:
                  activeType === TransactionType.Income
                    ? "action.selected"
                    : "background.paper",
                cursor: "pointer",
                transition:
                  "border-color 0.15s ease, background-color 0.15s ease",
                "&:hover": {
                  borderColor:
                    activeType === TransactionType.Income ? "#10B981" : "primary.light",
                  bgcolor:
                    activeType === TransactionType.Income
                      ? "action.selected"
                      : "action.hover",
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
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: "8px",
                    bgcolor: "#DCFCE7",
                    color: "#10B981",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <NorthEastIcon sx={{ fontSize: 16 }} />
                </Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: activeType === TransactionType.Income ? 700 : 500,
                    color:
                      activeType === TransactionType.Income ? "#10B981" : "text.primary",
                    fontSize: "0.775rem",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  Khoản thu
                </Typography>
              </Box>

              {activeType === TransactionType.Income && (
                <CheckIcon
                  sx={{
                    fontSize: 14,
                    color: "#10B981",
                    flexShrink: 0,
                  }}
                />
              )}
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ minHeight: 20, mt: 0.5 }}>
          <Typography
            variant="caption"
            sx={{
              color: "error.main",
              fontSize: "0.75rem",
              lineHeight: "20px",
              display: "block",
              visibility: errors.type ? "visible" : "hidden",
            }}
          >
            {errors.type?.message || " "}
          </Typography>
        </Box>
      </Box>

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
                  sm: isDialog ? 4 : 3,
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
                    height: 40,
                    minHeight: 40,
                    maxHeight: 40,
                    boxSizing: "border-box",
                    borderRadius: "8px",
                    border: "1px solid",
                    borderColor: isSelected ? "primary.main" : "divider",
                    bgcolor: isSelected
                      ? "action.selected"
                      : "background.paper",
                    cursor: "pointer",
                    transition:
                      "border-color 0.15s ease, background-color 0.15s ease",
                    "&:hover": {
                      borderColor: isSelected
                        ? "primary.main"
                        : "primary.light",
                      bgcolor: isSelected
                        ? "action.selected"
                        : "action.hover",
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
                        fontSize: "0.775rem",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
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
              fontSize: "0.75rem",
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
