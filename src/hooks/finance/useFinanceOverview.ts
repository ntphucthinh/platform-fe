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
import { getTransactionCategory } from "@/utils/financeUtils";
import type {
  ICategoryBreakdownItem,
  IFinanceMonthlySummary,
  IFinanceOverviewApiData,
  IFinanceTransaction,
} from "@/types/pages/finance/finance";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";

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
  recentExpenses: IFinanceTransaction[];
  recentIncomes: IFinanceTransaction[];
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
      totalDaysInMonth,
      transactionCount,
    };
  }, [apiData, month]);

  const categoryBreakdowns = useMemo<ICategoryBreakdownItem[]>(() => {
    const rawList = apiData?.categoryBreakdown ?? [];
    const totalExpense = monthlySummary.totalExpense;
    const rawMap = new Map<
      TransactionCategory,
      { totalAmount: number; transactionCount: number }
    >();

    rawList.forEach((item) => {
      rawMap.set(item.category, {
        totalAmount: item.totalAmount,
        transactionCount: item.transactionCount,
      });
    });

    const expenseCategories = TRANSACTION_CATEGORY_OPTIONS.filter(
      (cat) => cat.type === TransactionType.Expense,
    );

    const items: ICategoryBreakdownItem[] = expenseCategories.map((cat) => {
      const matched = rawMap.get(cat.value);
      const totalAmount = matched?.totalAmount ?? 0;
      const transactionCount = matched?.transactionCount ?? 0;
      const percentageOfTotal =
        totalExpense > 0
          ? Math.round((totalAmount / totalExpense) * 1000) / 10
          : 0;

      rawMap.delete(cat.value);

      return {
        category: cat,
        totalAmount,
        transactionCount,
        percentageOfTotal,
      };
    });

    rawMap.forEach((val, categoryKey) => {
      const meta = getTransactionCategory(categoryKey);
      const percentageOfTotal =
        totalExpense > 0
          ? Math.round((val.totalAmount / totalExpense) * 1000) / 10
          : 0;
      items.push({
        category: meta,
        totalAmount: val.totalAmount,
        transactionCount: val.transactionCount,
        percentageOfTotal,
      });
    });

    return items.sort((a, b) => {
      if (b.totalAmount !== a.totalAmount) {
        return b.totalAmount - a.totalAmount;
      }
      return b.transactionCount - a.transactionCount;
    });
  }, [apiData, monthlySummary.totalExpense]);

  const recentExpenses = useMemo<IFinanceTransaction[]>(() => {
    const rawList = apiData?.recentExpense ?? [];
    return rawList.map((tx, idx) => ({
      id: idx + 1,
      memberId: memberId ?? undefined,
      type: tx.type || TransactionType.Expense,
      amount: tx.amount,
      category: tx.category,
      note: tx.note ?? "",
      date: tx.date,
      createdAt: tx.createdAt,
    }));
  }, [apiData, memberId]);

  const recentIncomes = useMemo<IFinanceTransaction[]>(() => {
    const rawList = apiData?.recentIncome ?? [];
    return rawList.map((tx, idx) => ({
      id: idx + 1001,
      memberId: memberId ?? undefined,
      type: tx.type || TransactionType.Income,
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
    recentExpenses,
    recentIncomes,
    isLoading: query.isLoading,
    error: query.error
      ? getErrorMessage(query.error, DEFAULT_ERROR_MESSAGE)
      : null,
    refetch,
  };
}
