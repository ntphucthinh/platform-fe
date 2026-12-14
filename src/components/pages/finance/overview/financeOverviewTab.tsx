import React, { useState } from "react";
import { Box, Button, Card, Grid, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import PostAddOutlinedIcon from "@mui/icons-material/PostAddOutlined";
import { FinanceMonthToolbar } from "@/components/pages/finance/common/financeMonthToolbar";
import { FinanceTransactionForm } from "@/components/pages/finance/common/financeTransactionForm";
import { FinanceOverviewSummary } from "@/components/pages/finance/overview/financeOverviewSummary";
import {
  FinanceCategoryBreakdownCard,
  FinanceOverviewBottomRow,
} from "@/components/pages/finance/overview/financeOverviewInsights";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useCreateFinanceTransaction } from "@/hooks/finance/useCreateFinanceTransaction";
import { useFinanceOverview } from "@/hooks/finance/useFinanceOverview";
import {
  formatVndCurrency,
  getDefaultTransactionDate,
} from "@/utils/financeUtils";
import { TransactionType } from "@/constants/finance";
import type { FinanceViewTab } from "@/constants/finance";
import type { IFinanceQuickFormData } from "@/types/pages/finance/finance";

export interface FinanceOverviewTabProps {
  selectedMonth: string;
  activeMemberId: number | null;
  onChangeMonth: (delta: number) => void;
  onSelectMonth: (month: string) => void;
  onNavigateTab: (tab: FinanceViewTab) => void;
}

export const FinanceOverviewTab: React.FC<FinanceOverviewTabProps> = ({
  selectedMonth,
  activeMemberId,
  onChangeMonth,
  onSelectMonth,
  onNavigateTab,
}) => {
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const { showSuccess, handleShowError } = useCustomOpenNotification();
  const {
    monthlySummary,
    categoryBreakdowns,
    recentExpenses,
    recentIncomes,
    refetch: refetchOverview,
  } = useFinanceOverview({
    month: selectedMonth,
    memberId: activeMemberId,
  });
  const { createFinanceTransaction, isLoading: isCreatingTransaction } =
    useCreateFinanceTransaction();

  const defaultDate = getDefaultTransactionDate(selectedMonth);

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
      await refetchOverview();
    }

    const label =
      formData.type === TransactionType.Expense ? "khoản chi" : "khoản thu";
    const noteSuffix = formData.note.trim() ? `: ${formData.note.trim()}` : "";
    showSuccess(
      `Đã ghi nhận ${label}${noteSuffix} (${formatVndCurrency(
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
      <FinanceMonthToolbar
        selectedMonth={selectedMonth}
        onChangeMonth={onChangeMonth}
        onSelectMonth={onSelectMonth}
      />

      <FinanceOverviewSummary monthlySummary={monthlySummary} />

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

        <Grid size={{ xs: 12, lg: 5 }}>
          <FinanceCategoryBreakdownCard
            totalExpense={monthlySummary.totalExpense}
            categoryBreakdowns={categoryBreakdowns}
          />
        </Grid>
      </Grid>

      <FinanceOverviewBottomRow
        monthlySummary={monthlySummary}
        recentExpenses={recentExpenses}
        recentIncomes={recentIncomes}
        onNavigateTab={onNavigateTab}
      />
    </Box>
  );
};
