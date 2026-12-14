import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  Chip,
  Collapse,
  Grid,
  LinearProgress,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import dayjs from "dayjs";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import AddIcon from "@mui/icons-material/Add";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";
import MonetizationOnOutlinedIcon from "@mui/icons-material/MonetizationOnOutlined";
import PieChartOutlinedIcon from "@mui/icons-material/PieChartOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import RemoveCircleOutlinedIcon from "@mui/icons-material/RemoveCircleOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import TrackChangesOutlinedIcon from "@mui/icons-material/TrackChangesOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { FinanceCategoryIcon } from "@/components/pages/finance/common/financeCategoryIcon";
import {
  TransactionType,
  FinanceViewTab,
  BudgetHealthStatus,
} from "@/constants/finance";
import {
  formatVndCurrency,
  getTransactionCategory,
} from "@/utils/financeUtils";
import type {
  ICategoryBreakdownItem,
  IFinanceMonthlySummary,
  IFinanceTransaction,
} from "@/types/pages/finance/finance";

const overviewCardSx = {
  p: { xs: 1.5, sm: 2.5 },
  borderRadius: "12px",
  border: "1px solid",
  borderColor: "divider",
  bgcolor: "background.paper",
  boxShadow:
    "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
};

export interface FinanceCategoryBreakdownCardProps {
  totalExpense: number;
  categoryBreakdowns: ICategoryBreakdownItem[];
}

export const FinanceCategoryBreakdownCard: React.FC<
  FinanceCategoryBreakdownCardProps
> = ({ totalExpense, categoryBreakdowns }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  const initialItems = categoryBreakdowns.slice(0, 3);
  const remainingItems = categoryBreakdowns.slice(3);

  const renderCategoryItem = (item: ICategoryBreakdownItem) => (
    <Box
      key={item.category.value}
      sx={{
        p: 1,
        borderRadius: "8px",
        bgcolor: "background.paper",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.25,
          mb: 0.6,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.1,
            minWidth: 0,
          }}
        >
          <FinanceCategoryIcon
            category={item.category.value}
            color={item.category.color}
            size="small"
          />
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: "text.primary",
                fontSize: "0.825rem",
                lineHeight: 1.25,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {item.category.label}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontSize: "0.72rem",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {item.transactionCount} giao dịch
            </Typography>
          </Box>
        </Box>

        <Box sx={{ textAlign: "right", flexShrink: 0 }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              color: "text.primary",
              fontSize: "0.84rem",
              lineHeight: 1.25,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {formatVndCurrency(item.totalAmount)}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: item.category.color,
              fontWeight: 700,
              fontSize: "0.72rem",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {item.percentageOfTotal}%
          </Typography>
        </Box>
      </Box>

      {/* Individual Proportion Bar */}
      <LinearProgress
        variant="determinate"
        value={Math.min(item.percentageOfTotal, 100)}
        sx={{
          height: 4,
          borderRadius: "4px",
          bgcolor: "background.default",
          "& .MuiLinearProgress-bar": {
            bgcolor: item.category.color,
            borderRadius: "4px",
          },
        }}
      />
    </Box>
  );

  return (
    <Card elevation={0} sx={overviewCardSx}>
      <Box>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.25,
            pb: 1.5,
            mb: 2,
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
            <PieChartOutlinedIcon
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
                Cơ cấu chi tiêu theo danh mục
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.75rem",
                  lineHeight: 1.35,
                  mt: 0.25,
                  display: "block",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                Tổng chi: {formatVndCurrency(totalExpense)}
              </Typography>
            </Box>
          </Box>
          <Chip
            label={`${categoryBreakdowns.length} nhóm`}
            size="small"
            sx={{
              height: 24,
              borderRadius: "8px",
              bgcolor: "action.selected",
              color: "primary.main",
              fontWeight: 600,
              fontSize: "0.75rem",
              flexShrink: 0,
            }}
          />
        </Box>

        {/* Proportional Distribution Bar */}
        {categoryBreakdowns.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Box
              sx={{
                display: "flex",
                width: "100%",
                height: 14,
                borderRadius: "8px",
                overflow: "hidden",
                bgcolor: "background.default",
                p: "2px",
                gap: "3px",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              {categoryBreakdowns
                .filter((item) => item.totalAmount > 0)
                .map((item) => (
                  <Tooltip
                    key={item.category.value}
                    title={`${item.category.label}: ${formatVndCurrency(
                      item.totalAmount,
                    )} (${item.percentageOfTotal}%)`}
                    arrow
                  >
                    <Box
                      sx={{
                        width: `${Math.max(item.percentageOfTotal, 4)}%`,
                        bgcolor: item.category.color,
                        height: "100%",
                        borderRadius: "4px",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </Tooltip>
                ))}
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mt: 0.85,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.725rem",
                }}
              >
                Tỷ trọng chi tiêu
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontWeight: 600,
                  fontSize: "0.725rem",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                100%
              </Typography>
            </Box>
          </Box>
        )}

        {/* Category Breakdown List */}
        {categoryBreakdowns.length === 0 ? (
          <Box
            sx={{
              py: 5,
              textAlign: "center",
              color: "text.secondary",
            }}
          >
            <Typography variant="body2">
              Chưa có khoản chi tiêu nào trong tháng này.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 0.85,
              }}
            >
              {initialItems.map(renderCategoryItem)}
            </Box>

            {remainingItems.length > 0 && (
              <Collapse in={!isMobile || isMobileExpanded} timeout={250}>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.85,
                    pt: 0.85,
                  }}
                >
                  {remainingItems.map(renderCategoryItem)}
                </Box>
              </Collapse>
            )}

            {remainingItems.length > 0 && (
              <Box
                sx={{
                  display: { xs: "flex", sm: "none" },
                  justifyContent: "center",
                  pt: 1.25,
                }}
              >
                <Button
                  variant="text"
                  size="small"
                  onClick={() => setIsMobileExpanded((prev) => !prev)}
                  endIcon={
                    isMobileExpanded ? (
                      <KeyboardArrowUpIcon
                        sx={{ fontSize: "16px !important" }}
                      />
                    ) : (
                      <KeyboardArrowDownIcon
                        sx={{ fontSize: "16px !important" }}
                      />
                    )
                  }
                  sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "0.78rem",
                    color: "primary.main",
                    py: 0.25,
                    px: 1,
                    borderRadius: "8px",
                    "&:hover": {
                      bgcolor: "action.hover",
                    },
                  }}
                >
                  {isMobileExpanded
                    ? "Thu gọn"
                    : `Xem thêm ${remainingItems.length} nhóm còn lại`}
                </Button>
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Card>
  );
};

export interface FinanceOverviewBottomRowProps {
  monthlySummary: IFinanceMonthlySummary;
  recentExpenses: IFinanceTransaction[];
  recentIncomes: IFinanceTransaction[];
  onNavigateTab: (tab: FinanceViewTab) => void;
}

export const FinanceOverviewBottomRow: React.FC<
  FinanceOverviewBottomRowProps
> = ({
  monthlySummary,
  recentExpenses,
  recentIncomes,
  onNavigateTab,
}) => {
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
    items: IFinanceTransaction[],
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
              fontSize: "0.75rem",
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
                  key={`${type}-${tx.id}-${idx}`}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                    py: 1.25,
                    borderBottom:
                      idx < items.length - 1 ? "1px solid" : "none",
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
                          fontSize: "0.75rem",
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
      <Grid size={{ xs: 12 }}>
        <Card
          elevation={0}
          sx={{
            ...overviewCardSx,
            p: { xs: 1.75, sm: 2.25 },
            height: "auto",
            justifyContent: "flex-start",
            containerType: "inline-size",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.25,
              pb: 1.5,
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
              <TrackChangesOutlinedIcon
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
                  Theo dõi ngân sách
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    fontSize: "0.75rem",
                    lineHeight: 1.35,
                    mt: 0.25,
                    display: "block",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  Tình hình sử dụng ngân sách tháng {formattedMonthCode}
                </Typography>
              </Box>
            </Box>

            <Chip
              icon={
                !monthlySummary.hasBudget ? (
                  <RemoveCircleOutlinedIcon
                    sx={{ fontSize: "14px !important", color: "inherit !important" }}
                  />
                ) : isExceeded ? (
                  <ErrorOutlinedIcon
                    sx={{ fontSize: "14px !important", color: "inherit !important" }}
                  />
                ) : (
                  <CheckCircleIcon
                    sx={{ fontSize: "14px !important", color: "inherit !important" }}
                  />
                )
              }
              label={
                !monthlySummary.hasBudget
                  ? "Chưa thiết lập"
                  : isExceeded
                    ? "Vượt hạn mức"
                    : "Đang theo dõi"
              }
              size="small"
              sx={(theme) => ({
                height: 26,
                px: 0.5,
                fontWeight: 600,
                fontSize: "0.75rem",
                flexShrink: 0,
                bgcolor: !monthlySummary.hasBudget
                  ? theme.palette.action.hover
                  : isExceeded
                    ? alpha(theme.palette.error.main, 0.1)
                    : alpha(theme.palette.success.main, 0.12),
                color: !monthlySummary.hasBudget
                  ? theme.palette.text.secondary
                  : isExceeded
                    ? theme.palette.mode === "dark"
                      ? theme.palette.error.light
                      : theme.palette.error.dark
                    : theme.palette.mode === "dark"
                      ? theme.palette.success.light
                      : theme.palette.success.dark,
                "& .MuiChip-icon": {
                  ml: 0.5,
                  mr: -0.25,
                },
              })}
            />
          </Box>

          {/* Body: 3 Metrics or Empty State */}
          {monthlySummary.hasBudget ? (
            <>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: { xs: 1, sm: 2 },
                  py: { xs: 1.5, sm: 1.75 },
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
              >
                {/* Metric 1: Hạn mức */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    minWidth: 0,
                    "@container (max-width: 420px)": {
                      gap: 0.75,
                    },
                    "@container (max-width: 325px)": {
                      flexDirection: "column",
                      alignItems: "flex-start",
                      gap: 0.5,
                    },
                  }}
                >
                  <Box
                    sx={(theme) => ({
                      width: 36,
                      height: 36,
                      borderRadius: "8px",
                      bgcolor: alpha(theme.palette.primary.main, 0.08),
                      color: "primary.main",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      "@container (max-width: 420px)": {
                        width: 28,
                        height: 28,
                      },
                    })}
                  >
                    <AccountBalanceWalletOutlinedIcon sx={{ fontSize: 18 }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: "text.secondary",
                        fontWeight: 500,
                        fontSize: "0.75rem",
                        lineHeight: 1.3,
                        display: "block",
                        whiteSpace: "nowrap",
                        "@container (max-width: 420px)": {
                          fontSize: "0.6875rem",
                        },
                      }}
                    >
                      Hạn mức
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        lineHeight: 1.35,
                        color: "text.primary",
                        fontVariantNumeric: "tabular-nums",
                        letterSpacing: "-0.01em",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        "@container (max-width: 460px)": {
                          fontSize: "0.85rem",
                        },
                        "@container (max-width: 400px)": {
                          fontSize: "0.775rem",
                        },
                      }}
                    >
                      {formatVndCurrency(monthlySummary.monthlyBudgetLimit)}
                    </Typography>
                  </Box>
                </Box>

                {/* Metric 2: Đã chi */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    minWidth: 0,
                    "@container (max-width: 420px)": {
                      gap: 0.75,
                    },
                    "@container (max-width: 325px)": {
                      flexDirection: "column",
                      alignItems: "flex-start",
                      gap: 0.5,
                    },
                  }}
                >
                  <Box
                    sx={(theme) => ({
                      width: 36,
                      height: 36,
                      borderRadius: "8px",
                      bgcolor: alpha(theme.palette.warning.main, 0.12),
                      color: "warning.main",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      "@container (max-width: 420px)": {
                        width: 28,
                        height: 28,
                      },
                    })}
                  >
                    <MonetizationOnOutlinedIcon sx={{ fontSize: 18 }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: "text.secondary",
                        fontWeight: 500,
                        fontSize: "0.75rem",
                        lineHeight: 1.3,
                        display: "block",
                        whiteSpace: "nowrap",
                        "@container (max-width: 420px)": {
                          fontSize: "0.6875rem",
                        },
                      }}
                    >
                      Đã chi
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        lineHeight: 1.35,
                        color: "text.primary",
                        fontVariantNumeric: "tabular-nums",
                        letterSpacing: "-0.01em",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        "@container (max-width: 460px)": {
                          fontSize: "0.85rem",
                        },
                        "@container (max-width: 400px)": {
                          fontSize: "0.775rem",
                        },
                      }}
                    >
                      {formatVndCurrency(monthlySummary.totalExpense)}
                    </Typography>
                  </Box>
                </Box>

                {/* Metric 3: Còn lại */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    minWidth: 0,
                    "@container (max-width: 420px)": {
                      gap: 0.75,
                    },
                    "@container (max-width: 325px)": {
                      flexDirection: "column",
                      alignItems: "flex-start",
                      gap: 0.5,
                    },
                  }}
                >
                  <Box
                    sx={(theme) => ({
                      width: 36,
                      height: 36,
                      borderRadius: "8px",
                      bgcolor: isExceeded
                        ? alpha(theme.palette.error.main, 0.1)
                        : alpha(theme.palette.success.main, 0.12),
                      color: isExceeded ? "error.main" : "success.dark",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      "@container (max-width: 420px)": {
                        width: 28,
                        height: 28,
                      },
                    })}
                  >
                    <PieChartOutlinedIcon sx={{ fontSize: 18 }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: "text.secondary",
                        fontWeight: 500,
                        fontSize: "0.75rem",
                        lineHeight: 1.3,
                        display: "block",
                        whiteSpace: "nowrap",
                        "@container (max-width: 420px)": {
                          fontSize: "0.6875rem",
                        },
                      }}
                    >
                      Còn lại
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={(theme) => ({
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        lineHeight: 1.35,
                        color: isExceeded
                          ? theme.palette.mode === "dark"
                            ? theme.palette.error.light
                            : theme.palette.error.main
                          : theme.palette.mode === "dark"
                            ? theme.palette.success.light
                            : theme.palette.success.dark,
                        fontVariantNumeric: "tabular-nums",
                        letterSpacing: "-0.01em",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        "@container (max-width: 460px)": {
                          fontSize: "0.85rem",
                        },
                        "@container (max-width: 400px)": {
                          fontSize: "0.775rem",
                        },
                      })}
                    >
                      {monthlySummary.remainingBudget < 0
                        ? `-${formatVndCurrency(Math.abs(monthlySummary.remainingBudget))}`
                        : formatVndCurrency(monthlySummary.remainingBudget)}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Button
                variant="outlined"
                fullWidth
                onClick={() => onNavigateTab(FinanceViewTab.Budgets)}
                sx={(theme) => ({
                  mt: 1.5,
                  height: 38,
                  px: 1.75,
                  borderRadius: "8px",
                  bgcolor: alpha(theme.palette.primary.main, 0.06),
                  borderColor: alpha(theme.palette.primary.main, 0.2),
                  color:
                    theme.palette.mode === "dark"
                      ? theme.palette.primary.light
                      : theme.palette.primary.dark,
                  fontWeight: 600,
                  fontSize: "0.825rem",
                  textTransform: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transition:
                    "background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease",
                  "&:hover": {
                    bgcolor: alpha(theme.palette.primary.main, 0.12),
                    borderColor: alpha(theme.palette.primary.main, 0.35),
                  },
                  "&:active": {
                    bgcolor: alpha(theme.palette.primary.main, 0.18),
                    transform: "scale(0.996)",
                  },
                  "&:focus-visible": {
                    outline: `2px solid ${theme.palette.primary.main}`,
                    outlineOffset: 2,
                  },
                })}
              >
                <Box sx={{ width: 18, flexShrink: 0 }} />
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                  <SettingsOutlinedIcon sx={{ fontSize: 17 }} />
                  <span>Quản lý ngân sách</span>
                </Box>
                <ChevronRightIcon sx={{ fontSize: 18, flexShrink: 0 }} />
              </Button>
            </>
          ) : (
            <>
              <Box
                sx={{
                  py: 2,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  textAlign: "center",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 500,
                    fontSize: "0.85rem",
                  }}
                >
                  Bạn chưa thiết lập ngân sách tháng này
                </Typography>
              </Box>

              <Button
                variant="outlined"
                fullWidth
                onClick={() => onNavigateTab(FinanceViewTab.Budgets)}
                sx={(theme) => ({
                  mt: 1.5,
                  height: 38,
                  px: 1.75,
                  borderRadius: "8px",
                  bgcolor: alpha(theme.palette.primary.main, 0.06),
                  borderColor: alpha(theme.palette.primary.main, 0.2),
                  color:
                    theme.palette.mode === "dark"
                      ? theme.palette.primary.light
                      : theme.palette.primary.dark,
                  fontWeight: 600,
                  fontSize: "0.825rem",
                  textTransform: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transition:
                    "background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease",
                  "&:hover": {
                    bgcolor: alpha(theme.palette.primary.main, 0.12),
                    borderColor: alpha(theme.palette.primary.main, 0.35),
                  },
                  "&:active": {
                    bgcolor: alpha(theme.palette.primary.main, 0.18),
                    transform: "scale(0.996)",
                  },
                  "&:focus-visible": {
                    outline: `2px solid ${theme.palette.primary.main}`,
                    outlineOffset: 2,
                  },
                })}
              >
                <Box sx={{ width: 18, flexShrink: 0 }} />
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                  <AddIcon sx={{ fontSize: 18 }} />
                  <span>Cài đặt ngân sách</span>
                </Box>
                <ChevronRightIcon sx={{ fontSize: 18, flexShrink: 0 }} />
              </Button>
            </>
          )}
        </Card>
      </Grid>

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
                      fontSize: "0.75rem",
                      lineHeight: 1.35,
                      mt: 0.25,
                      display: "block",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    Hiển thị {displayedRecentCount} /{" "}
                    {monthlySummary.transactionCount || totalRecentCount} giao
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
                  bgcolor: "background.default",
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
