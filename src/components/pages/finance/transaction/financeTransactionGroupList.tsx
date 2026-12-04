import React from "react";
import {
  alpha,
  Box,
  Card,
  Chip,
  IconButton,
  LinearProgress,
  Tooltip,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { FinanceCategoryIcon } from "@/components/pages/finance/common/financeCategoryIcon";
import {
  TransactionCategory,
  TransactionType,
  TRANSACTION_CATEGORY_OPTIONS,
} from "@/constants/finance";
import { formatVndCurrency } from "@/utils/financeUtils";
import type {
  IDailyTransactionGroup,
  IFinanceTransaction,
} from "@/types/pages/finance/finance";

const VIETNAMESE_WEEKDAYS: Record<number, string> = {
  0: "Chủ Nhật",
  1: "Thứ Hai",
  2: "Thứ Ba",
  3: "Thứ Tư",
  4: "Thứ Năm",
  5: "Thứ Sáu",
  6: "Thứ Bảy",
};

function formatVietnameseDayHeader(dateStr: string): {
  dayNumber: string;
  monthNumber: string;
  weekdayLabel: string;
  fullDateLabel: string;
  isToday: boolean;
} {
  const parsed = dayjs(dateStr);
  if (!parsed.isValid()) {
    return {
      dayNumber: "--",
      monthNumber: "--",
      weekdayLabel: "Ngày",
      fullDateLabel: dateStr,
      isToday: false,
    };
  }
  const weekdayLabel = VIETNAMESE_WEEKDAYS[parsed.day()] ?? "Ngày";
  return {
    dayNumber: parsed.format("DD"),
    monthNumber: parsed.format("MM"),
    weekdayLabel,
    fullDateLabel: parsed.format("DD/MM/YYYY"),
    isToday: dateStr === dayjs().format("YYYY-MM-DD"),
  };
}

export interface FinanceTransactionGroupListProps {
  groups: IDailyTransactionGroup[];
  monthlyTotalExpense: number;
  getTransactionCategory(
    category: TransactionCategory,
  ): (typeof TRANSACTION_CATEGORY_OPTIONS)[number];
  onRequestDelete: (tx: IFinanceTransaction) => void;
  onSelectCategoryFilter?: (category: TransactionCategory) => void;
}

export const FinanceTransactionGroupList: React.FC<
  FinanceTransactionGroupListProps
> = ({
  groups,
  monthlyTotalExpense,
  getTransactionCategory,
  onRequestDelete,
  onSelectCategoryFilter,
}) => {
  if (groups.length === 0) {
    return (
      <Card
        elevation={0}
        sx={{
          py: 6,
          px: 2,
          borderRadius: "12px",
          border: "1px dashed",
          borderColor: "divider",
          bgcolor: "background.paper",
          textAlign: "center",
        }}
      >
        <ReceiptLongOutlinedIcon
          sx={{ fontSize: 40, color: "text.disabled", mb: 1 }}
        />
        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: "text.primary" }}
        >
          Không tìm thấy giao dịch phù hợp
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
          Hãy thử đổi từ khóa tìm kiếm hoặc chọn danh mục khác ở thanh bộ lọc.
        </Typography>
      </Card>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {groups.map((group) => {
        const dateMeta = formatVietnameseDayHeader(group.date);

        return (
          <Card
            key={group.date}
            elevation={0}
            sx={{
              borderRadius: "12px",
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              boxShadow:
                "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
              overflow: "hidden",
              transition: "border-color 0.18s ease",
              "&:hover": {
                borderColor: "#CBD5E1",
              },
            }}
          >
            {/* Day Group Header */}
            <Box
              sx={{
                px: { xs: 2, sm: 2.5 },
                py: 1.35,
                bgcolor: "background.default",
                borderBottom: "1px solid",
                borderColor: "divider",
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "flex-start", sm: "center" },
                justifyContent: "space-between",
                gap: 1.25,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                {/* Date Badge */}
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: "8px",
                    bgcolor: dateMeta.isToday
                      ? "primary.main"
                      : "background.paper",
                    color: dateMeta.isToday
                      ? "primary.contrastText"
                      : "text.primary",
                    border: dateMeta.isToday ? "none" : "1px solid",
                    borderColor: "divider",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    boxShadow: dateMeta.isToday
                      ? "0 2px 6px rgba(25, 118, 210, 0.25)"
                      : "none",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.925rem",
                      lineHeight: 1.1,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {dateMeta.dayNumber}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: "0.65rem",
                      fontWeight: 600,
                      lineHeight: 1,
                      mt: 0.15,
                      opacity: dateMeta.isToday ? 0.92 : 0.72,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    T{dateMeta.monthNumber}
                  </Typography>
                </Box>

                <Box>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 1,
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{
                        fontWeight: 700,
                        color: "text.primary",
                        fontSize: "0.925rem",
                      }}
                    >
                      {dateMeta.weekdayLabel}, {dateMeta.fullDateLabel}
                    </Typography>
                    {dateMeta.isToday && (
                      <Chip
                        label="Hôm nay"
                        size="small"
                        sx={{
                          height: 20,
                          borderRadius: "4px",
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          bgcolor: "action.selected",
                          color: "primary.main",
                        }}
                      />
                    )}
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      display: "block",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {group.transactions.length} giao dịch phát sinh trong ngày
                  </Typography>
                </Box>
              </Box>

              {/* Daily Totals on Right */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                  pl: { xs: 7, sm: 0 },
                }}
              >
                {group.totalIncome > 0 && (
                  <Box
                    sx={{
                      px: 1.25,
                      py: 0.4,
                      borderRadius: "8px",
                      bgcolor: "#ECFDF5",
                      border: "1px solid #A7F3D0",
                      color: "#10B981",
                      fontSize: "0.775rem",
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    Thu: +{formatVndCurrency(group.totalIncome)}
                  </Box>
                )}
                {group.totalExpense > 0 && (
                  <Box
                    sx={{
                      px: 1.25,
                      py: 0.4,
                      borderRadius: "8px",
                      bgcolor: "#FEF2F2",
                      border: "1px solid #FECACA",
                      color: "#DC2626",
                      fontSize: "0.775rem",
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    Chi: -{formatVndCurrency(group.totalExpense)}
                  </Box>
                )}
              </Box>
            </Box>

            {/* Transactions Inside Day Group */}
            <Box sx={{ display: "flex", flexDirection: "column" }}>
              {group.transactions.map((tx, idx, arr) => {
                const cat = getTransactionCategory(tx.category);
                const isExpense = tx.type === TransactionType.Expense;
                const shareOfMonth =
                  isExpense && monthlyTotalExpense > 0
                    ? Math.round((tx.amount / monthlyTotalExpense) * 1000) / 10
                    : 0;

                return (
                  <Box
                    key={tx.id}
                    sx={{
                      px: { xs: 2, sm: 2.5 },
                      py: { xs: 1.35, sm: 1.5 },
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1.5,
                      borderBottom: idx < arr.length - 1 ? "1px solid" : "none",
                      borderColor: "divider",
                      transition: "background-color 0.15s ease",
                      "&:hover": {
                        bgcolor: "action.hover",
                        "& .tx-delete-btn": {
                          borderColor: "#FECACA",
                          bgcolor: "#FEF2F2",
                          color: "#DC2626",
                        },
                      },
                    }}
                  >
                    {/* Left: Category Icon + Note + Category Metadata */}
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: { xs: 1.25, sm: 1.5 },
                        minWidth: 0,
                        flex: 1,
                      }}
                    >
                      <FinanceCategoryIcon
                        category={cat.value}
                        color={cat.color}
                        size="medium"
                      />

                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            color: "text.primary",
                            fontSize: { xs: "0.85rem", sm: "0.9rem" },
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            mb: 0.4,
                          }}
                        >
                          {tx.note}
                        </Typography>

                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: 1,
                          }}
                        >
                          <Tooltip
                            title={
                              onSelectCategoryFilter
                                ? `Nhấn để lọc theo danh mục "${cat.label}"`
                                : ""
                            }
                          >
                            <Chip
                              label={cat.label}
                              size="small"
                              onClick={
                                onSelectCategoryFilter
                                  ? () => onSelectCategoryFilter(cat.value)
                                  : undefined
                              }
                              sx={{
                                height: 22,
                                fontSize: "0.725rem",
                                fontWeight: 600,
                                bgcolor: alpha(cat.color, 0.12),
                                color: cat.color,
                                borderRadius: "4px",
                                cursor: onSelectCategoryFilter
                                  ? "pointer"
                                  : "default",
                              }}
                            />
                          </Tooltip>

                          <Chip
                            label={isExpense ? "Khoản chi" : "Khoản thu"}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: "0.7rem",
                              fontWeight: 600,
                              bgcolor: isExpense ? "#FEF2F2" : "#ECFDF5",
                              color: isExpense ? "#DC2626" : "#10B981",
                              borderRadius: "4px",
                              display: { xs: "none", md: "inline-flex" },
                            }}
                          />

                          {isExpense && shareOfMonth > 0 && (
                            <Box
                              sx={{
                                display: { xs: "none", sm: "inline-flex" },
                                alignItems: "center",
                                gap: 0.75,
                              }}
                            >
                              <Box sx={{ width: 44 }}>
                                <LinearProgress
                                  variant="determinate"
                                  value={Math.min(shareOfMonth, 100)}
                                  sx={{
                                    height: 4,
                                    borderRadius: "4px",
                                    bgcolor: "background.default",
                                    "& .MuiLinearProgress-bar": {
                                      bgcolor: cat.color,
                                      borderRadius: "4px",
                                    },
                                  }}
                                />
                              </Box>
                              <Typography
                                variant="caption"
                                sx={{
                                  color: "text.secondary",
                                  fontWeight: 500,
                                  fontSize: "0.725rem",
                                  fontVariantNumeric: "tabular-nums",
                                }}
                              >
                                {shareOfMonth}% chi tháng
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Box>
                    </Box>

                    {/* Right: Amount & Delete Button */}
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: { xs: 1, sm: 1.5 },
                        flexShrink: 0,
                      }}
                    >
                      <Box sx={{ textAlign: "right" }}>
                        <Typography
                          variant="body1"
                          sx={{
                            fontWeight: 700,
                            color: isExpense ? "#DC2626" : "#10B981",
                            fontSize: { xs: "0.875rem", sm: "0.95rem" },
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {isExpense ? "-" : "+"}
                          {formatVndCurrency(tx.amount)}
                        </Typography>
                      </Box>

                      <Tooltip title="Xóa giao dịch">
                        <IconButton
                          className="tx-delete-btn"
                          size="small"
                          color="error"
                          onClick={() => onRequestDelete(tx)}
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: "8px",
                            border: "1px solid transparent",
                            color: "text.secondary",
                            transition:
                              "background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease",
                            "&:hover": {
                              color: "#DC2626",
                              bgcolor: "#FEF2F2",
                              borderColor: "#FECACA",
                            },
                          }}
                        >
                          <DeleteOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Card>
        );
      })}
    </Box>
  );
};
