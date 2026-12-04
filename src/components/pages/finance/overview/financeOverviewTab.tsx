import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  Grid,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import AddIcon from "@mui/icons-material/Add";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import PostAddOutlinedIcon from "@mui/icons-material/PostAddOutlined";
import { FinanceOverviewSummary } from "@/components/pages/finance/overview/financeOverviewSummary";
import {
  FinanceCategoryBreakdownCard,
  FinanceOverviewBottomRow,
} from "@/components/pages/finance/overview/financeOverviewInsights";
import { FinanceTransactionForm } from "@/components/pages/finance/common/financeTransactionForm";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useCreateFinanceTransaction } from "@/hooks/finance/useCreateFinanceTransaction";
import { formatVndCurrency } from "@/utils/financeUtils";
import { TransactionType } from "@/constants/finance";
import type {
  FinanceViewTab,
  TransactionCategory,
  TRANSACTION_CATEGORY_OPTIONS,
} from "@/constants/finance";
import type {
  ICategoryBreakdownItem,
  IFinanceMonthlySummary,
  IFinanceQuickFormData,
  IFinanceTransaction,
} from "@/types/pages/finance/finance";

export interface FinanceOverviewTabProps {
  defaultDate: string;
  selectedMonth: string;
  activeMemberId: number | null;
  onChangeMonth: (delta: number) => void;
  onSelectMonth: (month: string) => void;
  monthlySummary: IFinanceMonthlySummary;
  categoryBreakdowns: ICategoryBreakdownItem[];
  recentTransactions: IFinanceTransaction[];
  getTransactionCategory(
    category: TransactionCategory,
  ): (typeof TRANSACTION_CATEGORY_OPTIONS)[number];
  onTransactionCreated?: () => void | Promise<void>;
  onNavigateTab: (tab: FinanceViewTab) => void;
  onDrilldownCategory?: (category: TransactionCategory) => void;
}

export const FinanceOverviewTab: React.FC<FinanceOverviewTabProps> = ({
  defaultDate,
  selectedMonth,
  activeMemberId,
  onChangeMonth,
  onSelectMonth,
  monthlySummary,
  categoryBreakdowns,
  recentTransactions,
  getTransactionCategory,
  onTransactionCreated,
  onNavigateTab,
  onDrilldownCategory,
}) => {
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const { showSuccess, handleShowError } = useCustomOpenNotification();
  const {
    createFinanceTransaction,
    isLoading: isCreatingTransaction,
  } = useCreateFinanceTransaction();

  const handleQuickAddTransaction = async (formData: IFinanceQuickFormData) => {
    const targetMemberId = formData.memberId ?? activeMemberId;
    if (!targetMemberId) {
      handleShowError("Vui lòng chọn thành viên.");
      return;
    }

    const res = await createFinanceTransaction({
      memberId: targetMemberId,
      type: formData.type,
      amount: Number(formData.amount),
      category: formData.category,
      transactionDate: formData.date,
      note: formData.note.trim(),
    });
    if (!res.success) {
      handleShowError(res.error || "Không thể thêm giao dịch.");
      return;
    }

    const txMonth = formData.date.slice(0, 7);
    if (txMonth && txMonth !== selectedMonth) {
      onSelectMonth(txMonth);
    } else {
      await onTransactionCreated?.();
    }

    const label =
      formData.type === TransactionType.Expense ? "khoản chi" : "khoản thu";
    showSuccess(
      `Đã ghi nhận ${label}: ${formData.note.trim()} (${formatVndCurrency(
        Number(formData.amount),
      )})`,
    );
    setIsQuickLogOpen(false);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 1.5, sm: 2.5 },
      }}
    >
      {/* Tab 1 Month Switcher Header */}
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
          alignItems: "center",
          justifyContent: "space-between",
          gap: { xs: 1.25, sm: 2 },
        }}
      >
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
                maxWidth: { xs: 165, sm: 210 },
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
                  "&:hover": { bgcolor: "action.hover" },
                }}
              >
                <ChevronRightIcon fontSize="small" />
              </IconButton>
            </Tooltip>
        </Box>
      </Card>

      {/* SECTION: 4 KPI Financial Summary Strip */}
      <FinanceOverviewSummary monthlySummary={monthlySummary} />

      {/* ROW 1: Quick Log (7 cols) + Category Breakdown (5 cols) */}
      <Grid
        container
        spacing={{ xs: 1.5, sm: 2.5 }}
        sx={{ alignItems: "stretch" }}
      >
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card
            elevation={0}
            sx={{
              p: { xs: 1.75, sm: 2.5 },
              borderRadius: "12px",
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              boxShadow:
                "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box>
              <Box
                sx={{
                  pb: { xs: isQuickLogOpen ? 1.5 : 0, lg: 1.75 },
                  mb: { xs: isQuickLogOpen ? 1.75 : 0, lg: 2 },
                  borderBottom: {
                    xs: isQuickLogOpen ? "1px solid" : "none",
                    lg: "1px solid",
                  },
                  borderColor: "divider",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    minWidth: 0,
                  }}
                >
                  <PostAddOutlinedIcon
                    sx={{
                      fontSize: 22,
                      color: "primary.main",
                      flexShrink: 0,
                    }}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        color: "text.primary",
                        fontSize: { xs: "0.925rem", sm: "1rem" },
                        lineHeight: 1.25,
                      }}
                    >
                      Ghi nhanh khoản thu / chi
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: "text.secondary",
                        fontSize: "0.75rem",
                        lineHeight: 1.35,
                        mt: 0.25,
                        display: {
                          xs: isQuickLogOpen ? "block" : "none",
                          sm: "block",
                        },
                      }}
                    >
                      Chọn danh mục và nhập số tiền để cập nhật ngay vào sổ giao
                      dịch
                    </Typography>
                  </Box>
                </Box>

                <Button
                  variant={isQuickLogOpen ? "outlined" : "contained"}
                  size="small"
                  startIcon={isQuickLogOpen ? <ExpandLessIcon /> : <AddIcon />}
                  onClick={() => setIsQuickLogOpen((prev) => !prev)}
                  sx={{
                    display: { xs: "inline-flex", lg: "none" },
                    height: 34,
                    px: 1.5,
                    borderRadius: "8px",
                    fontSize: "0.775rem",
                    fontWeight: 600,
                    textTransform: "none",
                    flexShrink: 0,
                    boxShadow: isQuickLogOpen
                      ? "none"
                      : "0 1px 3px 0 rgba(25, 118, 210, 0.25)",
                  }}
                >
                  {isQuickLogOpen ? "Thu gọn" : "Ghi chép"}
                </Button>
              </Box>
            </Box>

            <Box
              sx={{
                display: { xs: isQuickLogOpen ? "block" : "none", lg: "block" },
              }}
            >
              <FinanceTransactionForm
                layout="card"
                defaultDate={defaultDate}
                isSubmitting={isCreatingTransaction}
                onSubmit={handleQuickAddTransaction}
              />
            </Box>
          </Card>
        </Grid>

        {/* Right: Category Breakdown */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <FinanceCategoryBreakdownCard
            totalExpense={monthlySummary.totalExpense}
            categoryBreakdowns={categoryBreakdowns}
            onDrilldownCategory={onDrilldownCategory}
          />
        </Grid>
      </Grid>

      {/* ROW 2: Overall Monthly Budget Status + Recent Transactions */}
      <FinanceOverviewBottomRow
        monthlySummary={monthlySummary}
        recentTransactions={recentTransactions}
        getTransactionCategory={getTransactionCategory}
        onNavigateTab={onNavigateTab}
      />
    </Box>
  );
};
