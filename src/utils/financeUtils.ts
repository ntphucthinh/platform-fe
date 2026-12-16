import dayjs from "dayjs";
import {
  BUDGET_STATUS_CONFIG,
  BudgetHealthStatus,
  TRANSACTION_CATEGORY_OPTIONS,
  TransactionCategory,
  TransactionType,
} from "@/constants/finance";

export type FinanceCategoryMeta = (typeof TRANSACTION_CATEGORY_OPTIONS)[number];

const CATEGORY_MAP = new Map<TransactionCategory, FinanceCategoryMeta>(
  TRANSACTION_CATEGORY_OPTIONS.map((cat) => [cat.value, cat]),
);

export function getTransactionCategory(
  category: TransactionCategory,
): FinanceCategoryMeta {
  return (
    CATEGORY_MAP.get(category) ?? {
      value: category,
      label: "Khác",
      type: TransactionType.Expense,
      color: "#64748B",
    }
  );
}

export function getDefaultTransactionDate(selectedMonth: string): string {
  const monthStart = dayjs(`${selectedMonth}-01`);
  if (!monthStart.isValid()) return dayjs().format("YYYY-MM-DD");

  const today = dayjs();
  const day =
    selectedMonth === today.format("YYYY-MM")
      ? today.date()
      : Math.min(today.date(), monthStart.daysInMonth());

  return monthStart.date(day).format("YYYY-MM-DD");
}

export function formatVndCurrency(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN")} ₫`;
}

export function formatCompactVnd(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1000000) {
    const millions = Math.round((amount / 1000000) * 10) / 10;
    return `${millions}M`;
  }
  if (abs >= 1000) {
    return `${Math.round(amount / 1000)}k`;
  }
  return `${amount}`;
}

export function getBudgetStatusTokens(
  status: BudgetHealthStatus,
  usagePercentage: number,
) {
  const config =
    BUDGET_STATUS_CONFIG[status] ??
    BUDGET_STATUS_CONFIG[BudgetHealthStatus.Safe];

  return {
    label: config.showPercentage
      ? `${config.labelPrefix} · ${usagePercentage}%`
      : config.labelPrefix,
    shortLabel: config.shortLabel,
    color: config.color,
    bg: config.bg,
    borderColor: config.borderColor,
    advice: config.advice,
  };
}
