import CheckIcon from "@mui/icons-material/Check";
import NorthEastIcon from "@mui/icons-material/NorthEast";
import SouthWestIcon from "@mui/icons-material/SouthWest";
import { Box, Grid, Typography } from "@mui/material";
import type { FieldErrors } from "react-hook-form";
import { getSemanticColors } from "@/theme/semanticColors";
import { TransactionType } from "@/constants/finance";
import type { IFinanceQuickFormData } from "@/types/pages/finance/finance";

interface FinanceTransactionTypeFieldProps {
  handleTypeChange: (nextType: TransactionType) => void;
  activeType: TransactionType | null;
  errors: FieldErrors<IFinanceQuickFormData>;
}

export function FinanceTransactionTypeField({
  handleTypeChange,
  activeType,
  errors,
}: FinanceTransactionTypeFieldProps) {
  return (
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
                activeType === TransactionType.Expense
                  ? "error.main"
                  : "transparent",
              bgcolor:
                activeType === TransactionType.Expense
                  ? "action.selected"
                  : "surface.subtle",
              cursor: "pointer",
              transition:
                "border-color 0.15s ease, background-color 0.15s ease",
              "&:hover": {
                borderColor:
                  activeType === TransactionType.Expense
                    ? "error.main"
                    : "primary.light",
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
                  bgcolor: (theme) =>
                    getSemanticColors(theme, "error").backgroundColor,
                  color: (theme) => getSemanticColors(theme, "error").color,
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
                  fontWeight:
                    activeType === TransactionType.Expense ? 700 : 500,
                  color: (theme) =>
                    activeType === TransactionType.Expense
                      ? getSemanticColors(theme, "error").color
                      : theme.palette.text.primary,
                  fontSize: "0.8125rem",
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
                  color: (theme) => getSemanticColors(theme, "error").color,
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
                activeType === TransactionType.Income
                  ? "success.main"
                  : "transparent",
              bgcolor:
                activeType === TransactionType.Income
                  ? "action.selected"
                  : "surface.subtle",
              cursor: "pointer",
              transition:
                "border-color 0.15s ease, background-color 0.15s ease",
              "&:hover": {
                borderColor:
                  activeType === TransactionType.Income
                    ? "success.main"
                    : "primary.light",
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
                  bgcolor: (theme) =>
                    getSemanticColors(theme, "success").backgroundColor,
                  color: (theme) => getSemanticColors(theme, "success").color,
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
                  color: (theme) =>
                    activeType === TransactionType.Income
                      ? getSemanticColors(theme, "success").color
                      : theme.palette.text.primary,
                  fontSize: "0.8125rem",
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
                  color: (theme) => getSemanticColors(theme, "success").color,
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
            fontSize: "0.8125rem",
            lineHeight: "20px",
            display: "block",
            visibility: errors.type ? "visible" : "hidden",
          }}
        >
          {errors.type?.message || " "}
        </Typography>
      </Box>
    </Box>
  );
}
