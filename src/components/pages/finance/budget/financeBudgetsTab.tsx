import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import AddIcon from "@mui/icons-material/Add";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";
import MonetizationOnOutlinedIcon from "@mui/icons-material/MonetizationOnOutlined";
import PercentOutlinedIcon from "@mui/icons-material/PercentOutlined";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import {
  Alert,
  Box,
  Button,
  Card,
  Grid,
  Tooltip,
  Typography,
} from "@mui/material";
import React from "react";
import { getSemanticColors } from "@/theme/semanticColors";
import { FinanceBudgetDialog } from "@/components/pages/finance/budget/financeBudgetDialog";
import { BudgetUsageCard } from "@/components/pages/finance/budget/financeBudgetUsageCard";
import { FinanceMonthToolbar } from "@/components/pages/finance/common/financeMonthToolbar";
import { BudgetHealthStatus } from "@/constants/finance";
import { useFinanceBudgetWorkspace } from "@/hooks/finance/useFinanceBudgetWorkspace";
import type { IFinanceWorkspaceOptions } from "@/types/pages/finance/finance";
import { formatVndCurrency } from "@/utils/financeUtils";

export interface FinanceBudgetsTabProps extends IFinanceWorkspaceOptions {
  onChangeMonth: (delta: number) => void;
}

export const FinanceBudgetsTab: React.FC<FinanceBudgetsTabProps> = ({
  selectedMonth,
  activeMemberId,
  onChangeMonth,
  onSelectMonth,
}) => {
  const {
    activeBudget,
    isLoadingBudget,
    budgetFetchError,
    isBudgetModalOpen,
    setIsBudgetModalOpen,
    budgetModalMode,
    actionError,
    setActionError,
    modalInitialData,
    isMutating,
    hasBudget,
    handleOpenAddBudgetModal,
    handleOpenEditBudgetModal,
    handleBudgetModalSubmit,
    handleDeleteBudget,
    totalExpense,
    monthlyLimit,
    remainingBudget,
    budgetStatus,
    statusConfig,
    estimatedDailyCap,
    budgetIncomeRatio,
  } = useFinanceBudgetWorkspace({
    selectedMonth,
    activeMemberId,
    onSelectMonth,
  });
  const remainingTone = remainingBudget >= 0 ? "success" : "error";
  const statusTone =
    budgetStatus === BudgetHealthStatus.None
      ? "neutral"
      : budgetStatus === BudgetHealthStatus.Exceeded
      ? "error"
      : budgetStatus === BudgetHealthStatus.Warning
      ? "warning"
      : "success";
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <FinanceMonthToolbar
        selectedMonth={selectedMonth}
        onChangeMonth={onChangeMonth}
        onSelectMonth={onSelectMonth}
        action={
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              width: { xs: "100%", sm: "auto" },
              flexShrink: 0,
            }}
          >
            <Button
              variant="contained"
              color="primary"
              disabled={isMutating || isLoadingBudget}
              startIcon={hasBudget ? <EditOutlinedIcon /> : <AddIcon />}
              onClick={
                hasBudget ? handleOpenEditBudgetModal : handleOpenAddBudgetModal
              }
              sx={{
                flex: { xs: 7, sm: "none" },
                height: 40,
                minHeight: 40,
                maxHeight: 40,
                px: { xs: 1.5, sm: 2 },
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "0.85rem",
                textTransform: "none",
                whiteSpace: "nowrap",
                boxShadow: "0 1px 3px 0 rgba(25, 118, 210, 0.25)",
                "&:hover": {
                  boxShadow: "0 2px 6px 0 rgba(25, 118, 210, 0.35)",
                },
              }}
            >
              {hasBudget ? "Sửa ngân sách" : "Thêm ngân sách"}
            </Button>
            {hasBudget && activeBudget.id && (
              <Tooltip title="Xóa ngân sách">
                <Button
                  variant="contained"
                  color="error"
                  aria-label="Xóa ngân sách"
                  disabled={isMutating || isLoadingBudget}
                  onClick={handleDeleteBudget}
                  sx={{
                    flex: { xs: 3, sm: "none" },
                    minWidth: { xs: 0, sm: 40 },
                    width: { sm: 40 },
                    height: 40,
                    minHeight: 40,
                    maxHeight: 40,
                    px: 0,
                    borderRadius: "8px",
                    boxShadow: "none",
                  }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </Button>
              </Tooltip>
            )}
          </Box>
        }
      />

      {(actionError || budgetFetchError) && (
        <Alert severity="error" onClose={() => setActionError(null)}>
          {actionError || budgetFetchError}
        </Alert>
      )}

      {/* Unified Budget Overview Card */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 1.5, sm: 2.5 },
          borderRadius: "12px",
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          boxShadow:
            "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {/* Top Row: 3 KPI Cards */}
        <Grid container spacing={1.5}>
          {/* 1. Monthly Limit */}
          <Grid size={{ xs: 12, sm: 4 }}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: "10px",
                border: "1px solid",
                borderColor: "transparent",
                bgcolor: "surface.subtle",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                height: "100%",
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  bgcolor: (theme) =>
                    getSemanticColors(theme, "primary").backgroundColor,
                  color: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <AccountBalanceWalletOutlinedIcon sx={{ fontSize: 20 }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 600,
                    fontSize: "0.8125rem",
                    display: "block",
                  }}
                >
                  Hạn mức tháng
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: "primary.main",
                    fontSize: { xs: "1.05rem", sm: "1.15rem" },
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {formatVndCurrency(monthlyLimit)}
                </Typography>
              </Box>
            </Box>
          </Grid>

          {/* 2. Total Spent */}
          <Grid size={{ xs: 12, sm: 4 }}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: "10px",
                border: "1px solid",
                borderColor: "transparent",
                bgcolor: "surface.subtle",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                height: "100%",
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  bgcolor: (theme) =>
                    getSemanticColors(theme, "warning").backgroundColor,
                  color: (theme) => getSemanticColors(theme, "warning").color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <MonetizationOnOutlinedIcon sx={{ fontSize: 20 }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 600,
                    fontSize: "0.8125rem",
                    display: "block",
                  }}
                >
                  Tổng đã chi
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: "text.primary",
                    fontSize: { xs: "1.05rem", sm: "1.15rem" },
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {formatVndCurrency(totalExpense)}
                </Typography>
              </Box>
            </Box>
          </Grid>

          {/* 3. Remaining / Exceeded */}
          <Grid size={{ xs: 12, sm: 4 }}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: "10px",
                border: "1px solid",
                borderColor: (theme) =>
                  getSemanticColors(theme, remainingTone).borderColor,
                bgcolor: (theme) =>
                  getSemanticColors(theme, remainingTone).backgroundColor,
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                height: "100%",
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  bgcolor: "background.paper",
                  color: (theme) =>
                    getSemanticColors(theme, remainingTone).color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <WarningAmberIcon sx={{ fontSize: 20 }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: (theme) =>
                      getSemanticColors(theme, remainingTone).color,
                    fontWeight: 600,
                    fontSize: "0.8125rem",
                    display: "block",
                  }}
                >
                  {remainingBudget >= 0
                    ? "Ngân sách còn lại"
                    : "Số tiền vượt hạn mức"}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: (theme) =>
                      getSemanticColors(theme, remainingTone).color,
                    fontSize: { xs: "1.05rem", sm: "1.15rem" },
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {formatVndCurrency(Math.abs(remainingBudget))}
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        {/* Middle Section: Budget Usage Progress */}
        <BudgetUsageCard
          budget={
            activeBudget.id !== undefined || activeBudget.hasBudget
              ? activeBudget
              : null
          }
          totalExpense={totalExpense}
        />

        {/* Bottom KPI Row: Daily Average & Income Ratio */}
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: "10px",
                border: "1px solid",
                borderColor: "transparent",
                bgcolor: "surface.subtle",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                height: "100%",
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  bgcolor: (theme) =>
                    getSemanticColors(theme, "primary").backgroundColor,
                  color: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <CalendarTodayOutlinedIcon sx={{ fontSize: 19 }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 600,
                    fontSize: "0.8125rem",
                    display: "block",
                  }}
                >
                  Ngân sách trung bình / ngày
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: "primary.main",
                    fontSize: { xs: "1.05rem", sm: "1.1rem" },
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {formatVndCurrency(estimatedDailyCap)}/ngày
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: "10px",
                border: "1px solid",
                borderColor: "transparent",
                bgcolor: "surface.subtle",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                height: "100%",
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  bgcolor: (theme) =>
                    getSemanticColors(theme, "primary").backgroundColor,
                  color: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <PercentOutlinedIcon sx={{ fontSize: 19 }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 600,
                    fontSize: "0.8125rem",
                    display: "block",
                  }}
                >
                  Ngân sách / Thu nhập
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: "text.primary",
                    fontSize: { xs: "1.05rem", sm: "1.1rem" },
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {budgetIncomeRatio}% thu nhập
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        {/* Status Alert Banner */}
        <Box
          sx={{
            p: { xs: 1.25, sm: 1.5 },
            borderRadius: "10px",
            bgcolor: (theme) =>
              getSemanticColors(theme, statusTone).backgroundColor,
            border: "1px solid",
            borderColor: (theme) =>
              getSemanticColors(theme, statusTone).borderColor,
            display: "flex",
            alignItems: "center",
            gap: 1.25,
          }}
        >
          {budgetStatus === BudgetHealthStatus.Exceeded ? (
            <ErrorOutlinedIcon
              sx={{
                fontSize: 20,
                color: (theme) => getSemanticColors(theme, statusTone).color,
                flexShrink: 0,
              }}
            />
          ) : budgetStatus === BudgetHealthStatus.Warning ? (
            <WarningAmberIcon
              sx={{
                fontSize: 20,
                color: (theme) => getSemanticColors(theme, statusTone).color,
                flexShrink: 0,
              }}
            />
          ) : (
            <CheckCircleOutlinedIcon
              sx={{
                fontSize: 20,
                color: (theme) => getSemanticColors(theme, statusTone).color,
                flexShrink: 0,
              }}
            />
          )}
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="subtitle2"
              sx={{
                color: (theme) => getSemanticColors(theme, statusTone).color,
                fontWeight: 700,
                fontSize: "0.82rem",
              }}
            >
              {budgetStatus === BudgetHealthStatus.Exceeded
                ? "Ngân sách đã vượt hạn mức tháng."
                : statusConfig.shortLabel}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: (theme) => getSemanticColors(theme, statusTone).color,
                fontWeight: 500,
                fontSize: "0.8125rem",
                display: "block",
              }}
            >
              {statusConfig.advice}
            </Typography>
          </Box>
        </Box>
      </Card>

      {/* Dialog Thêm / Sửa ngân sách */}
      <FinanceBudgetDialog
        open={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        mode={budgetModalMode}
        selectedMonth={selectedMonth}
        initialData={modalInitialData}
        onSubmit={handleBudgetModalSubmit}
      />
    </Box>
  );
};
