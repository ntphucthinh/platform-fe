import React, { useCallback, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Grid,
  IconButton,
  LinearProgress,
  Tooltip,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import MonetizationOnOutlinedIcon from "@mui/icons-material/MonetizationOnOutlined";
import PercentOutlinedIcon from "@mui/icons-material/PercentOutlined";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { formatVndCurrency } from "@/utils/financeUtils";
import { FinanceBudgetDialog } from "@/components/pages/finance/budget/financeBudgetDialog";
import { BudgetHealthStatus } from "@/constants/finance";
import { useCreateFinanceBudget } from "@/hooks/finance/useCreateFinanceBudget";
import { useUpdateFinanceBudget } from "@/hooks/finance/useUpdateFinanceBudget";
import { useDeleteFinanceBudget } from "@/hooks/finance/useDeleteFinanceBudget";
import { useFinanceBudget } from "@/hooks/finance/useFinanceBudget";
import type {
  IFinanceMonthlySummary,
  IMonthlyBudget,
  IMonthlyBudgetFormData,
  IMonthlyBudgetHistoryItem,
} from "@/types/pages/finance/finance";

export interface FinanceBudgetsTabProps {
  selectedMonth: string;
  activeMemberId: number | null;
  onChangeMonth: (delta: number) => void;
  currentMonthBudget: IMonthlyBudget;
  monthlySummary: IFinanceMonthlySummary;
  monthlyBudgetHistory: IMonthlyBudgetHistoryItem[];
  onSaveMonthlyBudget: (data: IMonthlyBudgetFormData) => void;
  onSelectMonth: (month: string) => void;
}

function getBudgetStatusTokens(
  status: BudgetHealthStatus,
  usagePercentage: number,
) {
  if (status === BudgetHealthStatus.None) {
    return {
      label: "Chưa có ngân sách",
      shortLabel: "Chưa cài đặt",
      color: "#64748B",
      bg: "#F1F5F9",
      borderColor: "#E2E8F0",
      advice:
        "Tháng này chưa có hạn mức chi tiêu. Hãy thêm ngân sách để theo dõi tiến độ.",
    };
  }
  if (status === BudgetHealthStatus.Exceeded) {
    return {
      label: `Vượt hạn mức · ${usagePercentage}%`,
      shortLabel: "Vượt mức",
      color: "#DC2626",
      bg: "#FEF2F2",
      borderColor: "#FECACA",
      advice:
        "Tổng chi đã vượt hạn mức tháng. Hãy ưu tiên các khoản thiết yếu và tạm hoãn chi tiêu phát sinh.",
    };
  }
  if (status === BudgetHealthStatus.Warning) {
    return {
      label: `Cảnh báo >80% · ${usagePercentage}%`,
      shortLabel: "Sắp chạm trần",
      color: "#D97706",
      bg: "#FFFBEB",
      borderColor: "#FDE68A",
      advice:
        "Ngân sách tháng đã sử dụng trên 80%. Hãy kiểm soát các khoản chi không cấp thiết trong những ngày cuối tháng.",
    };
  }
  return {
    label: `An toàn · ${usagePercentage}%`,
    shortLabel: "Trong hạn mức",
    color: "#10B981",
    bg: "#ECFDF5",
    borderColor: "#A7F3D0",
    advice:
      "Tốc độ chi tiêu hiện tại đang nằm trong vùng an toàn của ngân sách tháng.",
  };
}

export const FinanceBudgetsTab: React.FC<FinanceBudgetsTabProps> = ({
  selectedMonth,
  activeMemberId,
  onChangeMonth,
  currentMonthBudget,
  monthlySummary,
  monthlyBudgetHistory,
  onSaveMonthlyBudget,
  onSelectMonth,
}) => {
  const {
    budget: apiBudget,
    summary: apiSummary,
    isLoading: isLoadingBudget,
    error: budgetFetchError,
    refetch: refetchBudget,
  } = useFinanceBudget({
    month: selectedMonth,
    memberId: activeMemberId,
  });

  const activeBudget = apiBudget.hasBudget ? apiBudget : currentMonthBudget;

  // Budget dialog states
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [budgetModalMode, setBudgetModalMode] = useState<"add" | "edit">(
    "edit",
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const [modalInitialData, setModalInitialData] =
    useState<IMonthlyBudgetFormData>({
      month: activeBudget.month,
      monthlyLimit: activeBudget.monthlyLimit,
    });

  const { createFinanceBudget, isLoading: isCreating } =
    useCreateFinanceBudget();
  const { updateFinanceBudget, isLoading: isUpdating } =
    useUpdateFinanceBudget();
  const { deleteFinanceBudget, isLoading: isDeleting } =
    useDeleteFinanceBudget();
  const isMutating = isCreating || isUpdating || isDeleting;

  // Check if selected month has a configured budget
  const hasBudget = Boolean(
    activeBudget.hasBudget && activeBudget.monthlyLimit > 0,
  );

  const handleOpenAddBudgetModal = useCallback(() => {
    setBudgetModalMode("add");
    setModalInitialData({
      month: selectedMonth,
      monthlyLimit: 15000000,
    });
    setIsBudgetModalOpen(true);
  }, [selectedMonth]);

  const handleOpenEditBudgetModal = useCallback(() => {
    setBudgetModalMode("edit");
    setModalInitialData({
      month: activeBudget.month,
      monthlyLimit: activeBudget.monthlyLimit,
    });
    setIsBudgetModalOpen(true);
  }, [activeBudget.month, activeBudget.monthlyLimit]);

  const handleBudgetModalSubmit = useCallback(
    async (data: IMonthlyBudgetFormData) => {
      setActionError(null);
      const memberId = data.memberId ?? activeMemberId ?? 1;

      const result =
        budgetModalMode === "edit" && activeBudget.id
          ? await updateFinanceBudget(activeBudget.id, {
              memberId,
              monthlyLimit: data.monthlyLimit,
            })
          : await createFinanceBudget({
              memberId,
              month: data.month,
              monthlyLimit: data.monthlyLimit,
            });

      if (!result.success) {
        setActionError(result.error);
        return;
      }

      await refetchBudget();
      onSaveMonthlyBudget(data);
      onSelectMonth(data.month);
    },
    [
      activeBudget.id,
      activeMemberId,
      budgetModalMode,
      createFinanceBudget,
      onSaveMonthlyBudget,
      onSelectMonth,
      refetchBudget,
      updateFinanceBudget,
    ],
  );

  const handleDeleteBudget = useCallback(async () => {
    if (!activeBudget.id) return;

    setActionError(null);
    const memberId = activeBudget.memberId ?? activeMemberId ?? 1;
    const result = await deleteFinanceBudget(activeBudget.id, memberId);

    if (!result.success) {
      setActionError(result.error);
      return;
    }

    await refetchBudget();
    onSaveMonthlyBudget({
      memberId,
      month: selectedMonth,
      monthlyLimit: 0,
    });
  }, [
    activeBudget.id,
    activeBudget.memberId,
    activeMemberId,
    deleteFinanceBudget,
    onSaveMonthlyBudget,
    refetchBudget,
    selectedMonth,
  ]);

  const totalExpense = apiSummary.totalExpense;
  const totalIncome = apiSummary.totalIncome;
  const monthlyLimit = activeBudget.monthlyLimit;
  const remainingBudget = hasBudget ? monthlyLimit - totalExpense : 0;
  const budgetUsagePercentage =
    hasBudget && monthlyLimit > 0
      ? Math.round((totalExpense / monthlyLimit) * 1000) / 10
      : 0;

  const budgetStatus = !hasBudget
    ? BudgetHealthStatus.None
    : budgetUsagePercentage > 100
    ? BudgetHealthStatus.Exceeded
    : budgetUsagePercentage >= 80
    ? BudgetHealthStatus.Warning
    : BudgetHealthStatus.Safe;

  const statusConfig = getBudgetStatusTokens(
    budgetStatus,
    budgetUsagePercentage,
  );

  const selectedDate = dayjs(`${selectedMonth}-01`);
  const totalDaysInMonth = selectedDate.isValid()
    ? selectedDate.daysInMonth()
    : monthlySummary.totalDaysInMonth || 30;

  const estimatedDailyCap =
    totalDaysInMonth > 0 ? Math.round(monthlyLimit / totalDaysInMonth) : 0;

  const budgetIncomeRatio =
    totalIncome > 0 ? Math.round((monthlyLimit / totalIncome) * 100) : 0;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {/* Unified Top Month Toolbar */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 1.5, sm: 2 },
          borderRadius: "12px",
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          boxShadow:
            "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "stretch", sm: "center" },
          justifyContent: "space-between",
          gap: { xs: 1.25, sm: 2 },
        }}
      >
        {/* Left: Month Navigator (< Tháng MM/YYYY >) */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.75,
            width: { xs: "100%", sm: "auto" },
            minWidth: 0,
          }}
        >
          <Tooltip title="Tháng trước">
            <IconButton
              size="small"
              onClick={() => onChangeMonth(-1)}
              sx={{
                width: 40,
                height: 40,
                minWidth: 40,
                minHeight: 40,
                maxHeight: 40,
                boxSizing: "border-box",
                borderRadius: "8px",
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "background.default",
                p: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <ChevronLeftIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <DatePicker
            views={["year", "month"]}
            openTo="month"
            format="[Tháng] MM/YYYY"
            value={dayjs(`${selectedMonth}-01`)}
            onChange={(newVal) => {
              if (newVal && newVal.isValid()) {
                onSelectMonth(newVal.format("YYYY-MM"));
              }
            }}
            sx={{
              flex: 1,
              minWidth: 0,
              maxWidth: { xs: "100%", sm: 220 },
              height: 40,
              minHeight: 40,
              maxHeight: 40,
              boxSizing: "border-box",
              "& .MuiPickersOutlinedInput-root, & .MuiPickersOutlinedInput-root:not(.MuiPickersInputBase-multiline), & .MuiPickersInputBase-root, & .MuiOutlinedInput-root, & .MuiOutlinedInput-root:not(.MuiInputBase-multiline), & .MuiInputBase-root":
                {
                  height: "40px !important",
                  minHeight: "40px !important",
                  maxHeight: "40px !important",
                  boxSizing: "border-box",
                  borderRadius: "8px",
                  bgcolor: "background.default",
                  pl: { xs: 1, sm: 1.25 },
                  pr: { xs: 0.5, sm: 0.75 },
                  display: "flex !important",
                  alignItems: "center !important",
                },
              "& .MuiPickersInputBase-sectionsContainer, & .MuiPickersSectionList-root":
                {
                  display: "flex !important",
                  alignItems: "center !important",
                  justifyContent: "flex-start !important",
                  height: "100% !important",
                  py: "0 !important",
                },
              "& .MuiPickersSectionList-section, & .MuiPickersSectionList-sectionContent, & .MuiPickersSectionList-sectionSeparator":
                {
                  display: "inline-flex !important",
                  alignItems: "center !important",
                  height: "100% !important",
                  lineHeight: "1 !important",
                  fontWeight: 700,
                  color: "primary.main",
                  fontSize: { xs: "0.8125rem", sm: "0.875rem" },
                  fontVariantNumeric: "tabular-nums",
                },
              "& .MuiInputAdornment-root, & .MuiInputAdornment-positionEnd": {
                height: "100% !important",
                maxHeight: "none !important",
                m: "0 !important",
                display: "flex !important",
                alignItems: "center !important",
              },
            }}
            slotProps={{
              openPickerButton: {
                size: "small",
                sx: {
                  p: 0,
                  width: 28,
                  height: 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  "& .MuiSvgIcon-root": { fontSize: 18 },
                },
              },
              textField: {
                size: "small",
                sx: {
                  flex: 1,
                  minWidth: 0,
                  maxWidth: { xs: "100%", sm: 220 },
                  height: 40,
                  minHeight: 40,
                  maxHeight: 40,
                  boxSizing: "border-box",
                  "& .MuiPickersOutlinedInput-root, & .MuiPickersOutlinedInput-root:not(.MuiPickersInputBase-multiline), & .MuiPickersInputBase-root, & .MuiOutlinedInput-root, & .MuiOutlinedInput-root:not(.MuiInputBase-multiline), & .MuiInputBase-root":
                    {
                      height: "40px !important",
                      minHeight: "40px !important",
                      maxHeight: "40px !important",
                      boxSizing: "border-box",
                      borderRadius: "8px",
                      bgcolor: "background.default",
                      pl: { xs: 1, sm: 1.25 },
                      pr: { xs: 0.5, sm: 0.75 },
                      display: "flex !important",
                      alignItems: "center !important",
                    },
                  "& .MuiPickersInputBase-sectionsContainer, & .MuiPickersSectionList-root":
                    {
                      display: "flex !important",
                      alignItems: "center !important",
                      justifyContent: "flex-start !important",
                      height: "100% !important",
                      py: "0 !important",
                    },
                  "& .MuiPickersSectionList-section, & .MuiPickersSectionList-sectionContent, & .MuiPickersSectionList-sectionSeparator":
                    {
                      display: "inline-flex !important",
                      alignItems: "center !important",
                      height: "100% !important",
                      lineHeight: "1 !important",
                      fontWeight: 700,
                      color: "primary.main",
                      fontSize: { xs: "0.8125rem", sm: "0.875rem" },
                      fontVariantNumeric: "tabular-nums",
                    },
                  "& .MuiInputAdornment-root, & .MuiInputAdornment-positionEnd":
                    {
                      height: "100% !important",
                      maxHeight: "none !important",
                      m: "0 !important",
                      display: "flex !important",
                      alignItems: "center !important",
                    },
                },
              },
            }}
          />

          <Tooltip title="Tháng sau">
            <IconButton
              size="small"
              onClick={() => onChangeMonth(1)}
              sx={{
                width: 40,
                height: 40,
                minWidth: 40,
                minHeight: 40,
                maxHeight: 40,
                boxSizing: "border-box",
                borderRadius: "8px",
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "background.default",
                p: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <ChevronRightIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Right: Primary Add / Edit / Delete Budget CTA */}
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
      </Card>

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
                borderColor: "divider",
                bgcolor: "background.default",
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
                  bgcolor: "rgba(25, 118, 210, 0.08)",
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
                    fontSize: "0.75rem",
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
                borderColor: "divider",
                bgcolor: "background.default",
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
                  bgcolor: "rgba(217, 119, 6, 0.1)",
                  color: "#D97706",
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
                    fontSize: "0.75rem",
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
                borderColor: remainingBudget >= 0 ? "#A7F3D0" : "#FECACA",
                bgcolor: remainingBudget >= 0 ? "#ECFDF5" : "#FEF2F2",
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
                  color: remainingBudget >= 0 ? "#10B981" : "#DC2626",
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
                    color: "text.secondary",
                    fontWeight: 600,
                    fontSize: "0.75rem",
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
                    color: remainingBudget >= 0 ? "#10B981" : "#DC2626",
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
        <Box
          sx={{
            p: { xs: 1.5, sm: 2 },
            borderRadius: "10px",
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.default",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              mb: 1,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <BarChartOutlinedIcon
                sx={{ fontSize: 18, color: "primary.main" }}
              />
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  fontSize: "0.9rem",
                }}
              >
                Tình hình sử dụng ngân sách
              </Typography>
            </Box>

            <Chip
              label={statusConfig.label}
              size="small"
              sx={{
                bgcolor: statusConfig.bg,
                color: statusConfig.color,
                border: "1px solid",
                borderColor: statusConfig.borderColor,
                fontWeight: 700,
                fontSize: "0.72rem",
                borderRadius: "8px",
                fontVariantNumeric: "tabular-nums",
              }}
            />
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "baseline",
              gap: 0.75,
              mb: 1.5,
              flexWrap: "wrap",
            }}
          >
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: statusConfig.color,
                fontSize: { xs: "1.2rem", sm: "1.35rem" },
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatVndCurrency(totalExpense)}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                fontWeight: 500,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              / {formatVndCurrency(monthlyLimit)}
            </Typography>
          </Box>

          <Box sx={{ position: "relative", mb: 0.75 }}>
            <LinearProgress
              variant="determinate"
              value={Math.min(budgetUsagePercentage, 100)}
              sx={{
                height: 10,
                borderRadius: 5,
                bgcolor: "action.hover",
                "& .MuiLinearProgress-bar": {
                  borderRadius: 5,
                  bgcolor: statusConfig.color,
                },
              }}
            />
            <Box
              sx={{
                position: "absolute",
                left: "80%",
                top: -2,
                bottom: -2,
                width: "2px",
                bgcolor: "#F59E0B",
                zIndex: 1,
                borderRadius: "1px",
              }}
            />
          </Box>

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", fontSize: "0.7rem" }}
            >
              0%
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: "#D97706",
                fontWeight: 600,
                fontSize: "0.7rem",
              }}
            >
              Cảnh báo 80%
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", fontSize: "0.7rem" }}
            >
              100%
            </Typography>
          </Box>
        </Box>

        {/* Bottom KPI Row: Daily Average & Income Ratio */}
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: "10px",
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "background.default",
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
                  bgcolor: "rgba(25, 118, 210, 0.08)",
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
                    fontSize: "0.75rem",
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
                borderColor: "divider",
                bgcolor: "background.default",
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
                  bgcolor: "rgba(25, 118, 210, 0.08)",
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
                    fontSize: "0.75rem",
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
            bgcolor: statusConfig.bg,
            border: "1px solid",
            borderColor: statusConfig.borderColor,
            display: "flex",
            alignItems: "center",
            gap: 1.25,
          }}
        >
          {budgetStatus === BudgetHealthStatus.Exceeded ? (
            <ErrorOutlinedIcon
              sx={{
                fontSize: 20,
                color: statusConfig.color,
                flexShrink: 0,
              }}
            />
          ) : budgetStatus === BudgetHealthStatus.Warning ? (
            <WarningAmberIcon
              sx={{
                fontSize: 20,
                color: statusConfig.color,
                flexShrink: 0,
              }}
            />
          ) : (
            <CheckCircleOutlinedIcon
              sx={{
                fontSize: 20,
                color: statusConfig.color,
                flexShrink: 0,
              }}
            />
          )}
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="subtitle2"
              sx={{
                color: statusConfig.color,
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
                color: "text.secondary",
                fontWeight: 500,
                fontSize: "0.76rem",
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
        monthlyBudgetHistory={monthlyBudgetHistory}
        onSubmit={handleBudgetModalSubmit}
      />
    </Box>
  );
};
