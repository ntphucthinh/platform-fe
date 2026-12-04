import { useCallback, useMemo } from "react";
import { useCustom } from "@refinedev/core";
import dayjs from "dayjs";
import { AppResource } from "@/constants/resources";
import {
  BudgetHealthStatus,
  TRANSACTION_CATEGORY_OPTIONS,
  TransactionCategory,
  TransactionType,
} from "@/constants/finance";
import type {
  ICategoryBreakdownItem,
  IFinanceMonthlySummary,
  IFinanceOverviewApiData,
  IFinanceTransaction,
} from "@/types/pages/finance/finance";
import { getErrorMessage } from "@/utils/apiResponseUtil";

const DEFAULT_ERROR_MESSAGE = "Không thể tải dữ liệu tổng quan tài chính.";

function computeBudgetStatus(
  hasBudget: boolean,
  usagePercentage: number,
): BudgetHealthStatus {
  if (!hasBudget) return BudgetHealthStatus.None;
  if (usagePercentage >= 100) return BudgetHealthStatus.Exceeded;
  if (usagePercentage >= 80) return BudgetHealthStatus.Warning;
  return BudgetHealthStatus.Safe;
}

export interface UseFinanceOverviewOptions {
  month: string;
  memberId: number | null;
  enabled?: boolean;
}

export interface UseFinanceOverviewResult {
  monthlySummary: IFinanceMonthlySummary;
  categoryBreakdowns: ICategoryBreakdownItem[];
  recentTransactions: IFinanceTransaction[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useFinanceOverview(
  options: UseFinanceOverviewOptions,
): UseFinanceOverviewResult {
  const { month, memberId, enabled: isEnabled = true } = options;
  const enabled = Boolean(
    isEnabled && month && memberId !== null && memberId > 0,
  );

  const { query, result } = useCustom<IFinanceOverviewApiData>({
    url: AppResource.FinanceOverview,
    method: "get",
    meta: {
      query: enabled
        ? {
            month,
            memberId: String(memberId),
          }
        : undefined,
    },
    queryOptions: {
      enabled,
    },
  });

  const apiData = useMemo<IFinanceOverviewApiData | undefined>(() => {
    const response = (result?.data ?? query.data?.data) as
      | IFinanceOverviewApiData
      | { data?: IFinanceOverviewApiData }
      | undefined;

    if (!response) return undefined;

    if ("summary" in response && "budget" in response) {
      return response as IFinanceOverviewApiData;
    }

    return response.data;
  }, [query.data?.data, result?.data]);

  const categoryMap = useMemo(() => {
    const map = new Map<
      TransactionCategory,
      (typeof TRANSACTION_CATEGORY_OPTIONS)[number]
    >();
    TRANSACTION_CATEGORY_OPTIONS.forEach((cat) => {
      map.set(cat.value, cat);
    });
    return map;
  }, []);

  const monthlySummary = useMemo<IFinanceMonthlySummary>(() => {
    const targetMonth = apiData?.month || month;
    const totalDaysInMonth = dayjs(`${targetMonth}-01`).isValid()
      ? dayjs(`${targetMonth}-01`).daysInMonth()
      : 30;

    const totalExpense = apiData?.summary?.totalExpense ?? 0;
    const totalIncome = apiData?.summary?.totalIncome ?? 0;
    const netBalance = apiData?.summary?.netBalance ?? totalIncome - totalExpense;
    const transactionCount = apiData?.summary?.transactionCount ?? 0;

    const hasBudget = Boolean(apiData?.budget?.hasBudget);
    const monthlyBudgetLimit = apiData?.budget?.monthlyLimit ?? 0;
    const spentAmount = apiData?.budget?.spentAmount ?? totalExpense;
    const remainingBudget =
      apiData?.budget?.remainingAmount ??
      (hasBudget ? monthlyBudgetLimit - spentAmount : 0);

    const budgetUsagePercentage =
      hasBudget && monthlyBudgetLimit > 0
        ? Math.round((spentAmount / monthlyBudgetLimit) * 1000) / 10
        : 0;

    return {
      month: targetMonth,
      totalExpense,
      totalIncome,
      netBalance,
      hasBudget,
      monthlyBudgetLimit,
      remainingBudget,
      budgetUsagePercentage,
      budgetStatus: computeBudgetStatus(hasBudget, budgetUsagePercentage),
      averageDailyExpense:
        totalDaysInMonth > 0 ? totalExpense / totalDaysInMonth : 0,
      recommendedDailyAllowance: 0,
      highestExpenseDay: null,
      totalDaysInMonth,
      daysWithExpenseCount: 0,
      transactionCount,
    };
  }, [apiData, month]);

  const categoryBreakdowns = useMemo<ICategoryBreakdownItem[]>(() => {
    const rawList = apiData?.categoryBreakdown ?? [];
    const totalExpense = monthlySummary.totalExpense;

    return rawList
      .map((item) => {
        const meta = categoryMap.get(item.category) ?? {
          value: item.category,
          label: "Khác",
          type: TransactionType.Expense,
          color: "#64748B",
        };
        const percentageOfTotal =
          totalExpense > 0
            ? Math.round((item.totalAmount / totalExpense) * 1000) / 10
            : 0;

        return {
          category: meta,
          totalAmount: item.totalAmount,
          transactionCount: item.transactionCount,
          percentageOfTotal,
        };
      })
      .sort((a, b) => b.totalAmount - a.totalAmount);
  }, [apiData, categoryMap, monthlySummary.totalExpense]);

  const recentTransactions = useMemo<IFinanceTransaction[]>(() => {
    const rawList = apiData?.recentTransactions ?? [];
    return rawList.map((tx, idx) => ({
      id: tx.id ?? idx + 1,
      memberId: memberId ?? undefined,
      type: tx.type,
      amount: tx.amount,
      category: tx.category,
      note: tx.note ?? "",
      date: tx.date,
      createdAt: tx.createdAt,
    }));
  }, [apiData, memberId]);

  const refetchQuery = query.refetch;

  const refetch = useCallback(async () => {
    await refetchQuery();
  }, [refetchQuery]);

  return {
    monthlySummary,
    categoryBreakdowns,
    recentTransactions,
    isLoading: query.isLoading,
    error: query.error
      ? getErrorMessage(query.error, DEFAULT_ERROR_MESSAGE)
      : null,
    refetch,
  };
}
