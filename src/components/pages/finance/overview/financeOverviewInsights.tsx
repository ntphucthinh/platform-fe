import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { Box, Card, Chip, Grid, Typography } from "@mui/material";
import dayjs from "dayjs";
import React from "react";
import { FinanceCategoryIcon } from "@/components/pages/finance/common/financeCategoryIcon";
import { FinanceOverviewBudgetCard } from "@/components/pages/finance/overview/financeOverviewBudgetCard";
import {
  BudgetHealthStatus,
  overviewCardSx,
  FinanceViewTab,
  TransactionType,
} from "@/constants/finance";
import type {
  IFinanceMonthlySummary,
  IFinanceOverviewRecentTransactionApiItem,
} from "@/types/pages/finance/finance";
import {
  formatVndCurrency,
  getTransactionCategory,
} from "@/utils/financeUtils";

export interface FinanceOverviewBottomRowProps {
  monthlySummary: IFinanceMonthlySummary;
  recentExpenses: IFinanceOverviewRecentTransactionApiItem[];
  recentIncomes: IFinanceOverviewRecentTransactionApiItem[];
  onNavigateTab: (tab: FinanceViewTab) => void;
}

export const FinanceOverviewBottomRow: React.FC<
  FinanceOverviewBottomRowProps
> = ({ monthlySummary, recentExpenses, recentIncomes, onNavigateTab }) => {
  const parsedMonth = dayjs(`${monthlySummary.month}-01`);
  const formattedMonthCode = parsedMonth.isValid()
    ? parsedMonth.format("MM/YYYY")
    : monthlySummary.month;

  const isExceeded =
    monthlySummary.hasBudget &&
    (monthlySummary.budgetStatus === BudgetHealthStatus.Exceeded ||
      monthlySummary.remainingBudget < 0);

  const visibleExpenses = recentExpenses.slice(0, 5);
  const visibleIncomes = recentIncomes.slice(0, 5);
  const totalRecentCount = recentExpenses.length + recentIncomes.length;
  const displayedRecentCount = visibleExpenses.length + visibleIncomes.length;

  const renderRecentTransactionColumn = (
    items: IFinanceOverviewRecentTransactionApiItem[],
    type: TransactionType,
  ) => {
    const isExpense = type === TransactionType.Expense;
    const columnTitle = isExpense ? "Khoản chi gần đây" : "Khoản thu gần đây";
    const emptyText = isExpense
      ? "Chưa có khoản chi nào trong tháng này."
      : "Chưa có khoản thu nào trong tháng này.";

    return (
      <Box
        sx={{
          height: "100%",
          borderRadius: "12px",
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          px: { xs: 1.5, sm: 2 },
          py: { xs: 1.25, sm: 1.5 },
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pb: 1,
            mb: 0.5,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.85 }}>
            <Box
              sx={(theme) => ({
                width: 8,
                height: 8,
                borderRadius: "4px",
                bgcolor: isExpense
                  ? theme.palette.error.main
                  : theme.palette.success.main,
                flexShrink: 0,
              })}
            />
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 700,
                fontSize: "0.825rem",
                color: "text.primary",
              }}
            >
              {columnTitle}
            </Typography>
          </Box>
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontWeight: 600,
              fontSize: "0.8125rem",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {items.length} giao dịch
          </Typography>
        </Box>

        {items.length === 0 ? (
          <Box
            sx={{
              flex: 1,
              py: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {emptyText}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            {items.map((tx, idx) => {
              const cat = getTransactionCategory(tx.category);
              const formattedDate = dayjs(tx.date).isValid()
                ? dayjs(tx.date).format("DD/MM/YYYY")
                : tx.date;
              const titleText = tx.note?.trim() ? tx.note : cat.label;

              return (
                <Box
                  key={`${type}-${tx.createdAt}-${idx}`}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                    py: 1.25,
                    borderBottom: idx < items.length - 1 ? "1px solid" : "none",
                    borderColor: "divider",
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
                    <FinanceCategoryIcon
                      category={cat.value}
                      color={cat.color}
                      size="medium"
                    />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 700,
                          color: "text.primary",
                          fontSize: { xs: "0.84rem", sm: "0.875rem" },
                          lineHeight: 1.3,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {titleText}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          fontSize: "0.8125rem",
                          lineHeight: 1.35,
                          mt: 0.2,
                          display: "block",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {cat.label} • {formattedDate}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography
                    variant="body2"
                    sx={(theme) => ({
                      fontWeight: 700,
                      fontSize: { xs: "0.85rem", sm: "0.925rem" },
                      color: isExpense
                        ? theme.palette.error.main
                        : theme.palette.mode === "dark"
                        ? theme.palette.success.light
                        : theme.palette.success.dark,
                      fontVariantNumeric: "tabular-nums",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    })}
                  >
                    {isExpense ? "-" : "+"}
                    {formatVndCurrency(tx.amount)}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>
    );
  };

  return (
    <Grid container spacing={2.5} sx={{ alignItems: "flex-start" }}>
      {/* Single Overall Monthly Budget Monitor */}
      <FinanceOverviewBudgetCard
        formattedMonthCode={formattedMonthCode}
        monthlySummary={monthlySummary}
        isExceeded={isExceeded}
        onNavigateTab={onNavigateTab}
      />

      {/* Recent Transactions */}
      <Grid size={{ xs: 12 }}>
        <Card elevation={0} sx={overviewCardSx}>
          <Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.25,
                pb: 1.5,
                mb: 1.5,
                borderBottom: "1px solid",
                borderColor: "divider",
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
                <ReceiptLongOutlinedIcon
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
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Giao dịch vừa phát sinh
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      fontSize: "0.8125rem",
                      lineHeight: 1.35,
                      mt: 0.25,
                      display: "block",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    Hiển thị {displayedRecentCount} /{" "}
                    {monthlySummary.transactionCount} giao
                    dịch trong tháng
                  </Typography>
                </Box>
              </Box>
              <Chip
                label="Mới nhất"
                size="small"
                sx={{
                  height: 24,
                  borderRadius: "8px",
                  bgcolor: "surface.subtle",
                  color: "text.secondary",
                  fontWeight: 600,
                  fontSize: "0.75rem",
                  border: "1px solid",
                  borderColor: "divider",
                }}
              />
            </Box>

            {totalRecentCount === 0 ? (
              <Box
                sx={{
                  py: 5,
                  textAlign: "center",
                  color: "text.secondary",
                }}
              >
                <CheckCircleOutlinedIcon
                  sx={{ fontSize: 36, color: "text.disabled", mb: 1 }}
                />
                <Typography variant="body2">
                  Chưa có giao dịch nào được ghi nhận trong kỳ này.
                </Typography>
              </Box>
            ) : (
              <Grid
                container
                spacing={{ xs: 1.5, md: 2 }}
                sx={{ alignItems: "stretch" }}
              >
                <Grid size={{ xs: 12, md: 6 }}>
                  {renderRecentTransactionColumn(
                    visibleExpenses,
                    TransactionType.Expense,
                  )}
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  {renderRecentTransactionColumn(
                    visibleIncomes,
                    TransactionType.Income,
                  )}
                </Grid>
              </Grid>
            )}
          </Box>
        </Card>
      </Grid>
    </Grid>
  );
};
