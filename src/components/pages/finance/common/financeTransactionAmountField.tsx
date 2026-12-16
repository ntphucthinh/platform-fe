import {
  Box,
  Chip,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import type { Control, FieldErrors, UseFormSetValue } from "react-hook-form";
import { Controller } from "react-hook-form";
import { getSemanticColors } from "@/theme/semanticColors";
import { QUICK_AMOUNT_SUGGESTIONS, TransactionType } from "@/constants/finance";
import type { IFinanceQuickFormData } from "@/types/pages/finance/finance";

interface FinanceTransactionAmountFieldProps {
  control: Control<IFinanceQuickFormData>;
  errors: FieldErrors<IFinanceQuickFormData>;
  activeType: TransactionType | null;
  handleQuickAddAmount: (delta: number) => void;
  setValue: UseFormSetValue<IFinanceQuickFormData>;
}

export function FinanceTransactionAmountField({
  control,
  errors,
  activeType,
  handleQuickAddAmount,
  setValue,
}: FinanceTransactionAmountFieldProps) {
  return (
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
                        color: (theme) =>
                          activeType === TransactionType.Expense
                            ? getSemanticColors(theme, "error").color
                            : activeType === TransactionType.Income
                            ? getSemanticColors(theme, "success").color
                            : theme.palette.text.secondary,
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
            fontSize: "0.8125rem",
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
              bgcolor: "surface.subtle",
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
  );
}
