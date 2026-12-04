import { useCallback, useMemo, useState } from "react";
import dayjs from "dayjs";
import {
  TRANSACTION_CATEGORY_OPTIONS,
  TransactionCategory,
  TransactionType,
  BudgetHealthStatus,
} from "@/constants/finance";
import type { IFinanceMemberSelectionItem } from "@/hooks/selections/useFinanceMemberSelection";
import type {
  ICategoryBreakdownItem,
  IDailyTransactionGroup,
  IFinanceMember,
  IFinanceMonthlySummary,
  IFinanceTransaction,
  IMonthlyBudget,
  IMonthlyBudgetFormData,
  IMonthlyBudgetHistoryItem,
} from "@/types/pages/finance/finance";

function computeBudgetStatus(usagePercentage: number): BudgetHealthStatus {
  if (usagePercentage >= 100) return BudgetHealthStatus.Exceeded;
  if (usagePercentage >= 80) return BudgetHealthStatus.Warning;
  return BudgetHealthStatus.Safe;
}

export interface UseFinanceOptions {
  memberSelections: IFinanceMemberSelectionItem[];
  isLoadingMembers: boolean;
  activeMemberId: number | null;
  selectedMonth: string;
  monthTransactions: IFinanceTransaction[];
  monthlyStats?: {
    totalExpense: number;
    totalIncome: number;
  };
}

export function useFinance(options: UseFinanceOptions) {
  const {
    memberSelections,
    isLoadingMembers,
    activeMemberId,
    selectedMonth,
    monthTransactions,
    monthlyStats,
  } = options;

  const [monthlyBudgets, setMonthlyBudgets] = useState<IMonthlyBudget[]>([]);

  const members = useMemo<IFinanceMember[]>(() => {
    return memberSelections.map((m) => ({
      id: m.id,
      name: m.name,
    }));
  }, [memberSelections]);

  // Active member object
  const activeMember = useMemo<IFinanceMember>(() => {
    if (activeMemberId !== null) {
      const found = members.find((m) => m.id === activeMemberId);
      if (found) return found;
    }
    return (
      members[0] ?? {
        id: 0,
        name: isLoadingMembers ? "Đang tải..." : "Chưa có thành viên",
      }
    );
  }, [members, activeMemberId, isLoadingMembers]);

  // All budgets of the currently selected member
  const memberBudgets = useMemo(() => {
    if (!activeMemberId) return [];
    return monthlyBudgets.filter((b) => (b.memberId ?? 1) === activeMemberId);
  }, [monthlyBudgets, activeMemberId]);

  // Map category ID to category metadata for O(1) lookup
  const categoryMap = useMemo(() => {
    const map = new Map<
      TransactionCategory,
      (typeof TRANSACTION_CATEGORY_OPTIONS)[number]
    >();
    TRANSACTION_CATEGORY_OPTIONS.forEach((cat) => {
      map.set(cat.value, {
        ...cat,
      });
    });
    return map;
  }, []);

  const getTransactionCategory = useCallback(
    (
      category: TransactionCategory,
    ): (typeof TRANSACTION_CATEGORY_OPTIONS)[number] => {
      const found = categoryMap.get(category);
      if (found) {
        return found;
      }
      return {
        value: category,
        label: "Khác",
        type: TransactionType.Expense,
        color: "#64748B",
      };
    },
    [categoryMap],
  );

  // Current month's configured budget object for the active member
  const currentMonthBudget = useMemo<IMonthlyBudget>(() => {
    const found = memberBudgets.find((b) => b.month === selectedMonth);
    if (found) {
      return {
        ...found,
        hasBudget: true,
      };
    }
    return {
      memberId: activeMemberId ?? undefined,
      month: selectedMonth,
      monthlyLimit: 0,
      hasBudget: false,
    };
  }, [memberBudgets, selectedMonth, activeMemberId]);

  // Group month transactions by date (YYYY-MM-DD) descending
  const dailyTransactionGroups = useMemo<IDailyTransactionGroup[]>(() => {
    const groupMap = new Map<string, IDailyTransactionGroup>();

    monthTransactions.forEach((tx) => {
      const existing = groupMap.get(tx.date) ?? {
        date: tx.date,
        totalExpense: 0,
        totalIncome: 0,
        transactions: [],
      };

      if (tx.type === TransactionType.Expense) {
        existing.totalExpense += tx.amount;
      } else {
        existing.totalIncome += tx.amount;
      }
      existing.transactions.push(tx);
      groupMap.set(tx.date, existing);
    });

    return Array.from(groupMap.values()).sort((a, b) =>
      b.date.localeCompare(a.date),
    );
  }, [monthTransactions]);

  // Compute monthly summary KPIs using the single overall monthly budget limit
  const monthlySummary = useMemo<IFinanceMonthlySummary>(() => {
    let totalExpense = 0;
    let totalIncome = 0;
    const dailyExpenseTotals = new Map<string, number>();

    monthTransactions.forEach((tx) => {
      if (tx.type === TransactionType.Expense) {
        totalExpense += tx.amount;
        dailyExpenseTotals.set(
          tx.date,
          (dailyExpenseTotals.get(tx.date) ?? 0) + tx.amount,
        );
      } else {
        totalIncome += tx.amount;
      }
    });

    if (monthlyStats) {
      totalExpense = monthlyStats.totalExpense ?? totalExpense;
      totalIncome = monthlyStats.totalIncome ?? totalIncome;
    }

    const hasBudget = Boolean(
      currentMonthBudget.hasBudget && currentMonthBudget.monthlyLimit > 0,
    );
    const monthlyBudgetLimit = hasBudget ? currentMonthBudget.monthlyLimit : 0;
    const remainingBudget = hasBudget ? monthlyBudgetLimit - totalExpense : 0;
    const budgetUsagePercentage =
      hasBudget && monthlyBudgetLimit > 0
        ? Math.round((totalExpense / monthlyBudgetLimit) * 1000) / 10
        : 0;
    const budgetStatus: BudgetHealthStatus = hasBudget
      ? computeBudgetStatus(budgetUsagePercentage)
      : BudgetHealthStatus.None;

    const monthStart = dayjs(`${selectedMonth}-01`);
    const totalDaysInMonth = monthStart.isValid()
      ? monthStart.daysInMonth()
      : 30;

    let highestExpenseDay: { date: string; amount: number } | null = null;
    dailyExpenseTotals.forEach((amount, date) => {
      if (!highestExpenseDay || amount > highestExpenseDay.amount) {
        highestExpenseDay = { date, amount };
      }
    });

    const daysWithExpenseCount = dailyExpenseTotals.size;
    const averageDailyExpense =
      totalDaysInMonth > 0 ? Math.round(totalExpense / totalDaysInMonth) : 0;

    // Calculate remaining days in month (minimum 1 day) for safe daily allowance
    const remainingDays = Math.max(totalDaysInMonth - 25, 5);
    const recommendedDailyAllowance =
      remainingBudget > 0 ? Math.round(remainingBudget / remainingDays) : 0;

    return {
      month: selectedMonth,
      totalExpense,
      totalIncome,
      netBalance: totalIncome - totalExpense,
      hasBudget,
      monthlyBudgetLimit,
      remainingBudget,
      budgetUsagePercentage,
      budgetStatus,
      averageDailyExpense,
      recommendedDailyAllowance,
      highestExpenseDay,
      totalDaysInMonth,
      daysWithExpenseCount,
      transactionCount: monthTransactions.length,
    };
  }, [
    monthTransactions,
    currentMonthBudget,
    selectedMonth,
    monthlyStats,
  ]);

  // Compute category breakdowns for expenses in the selected month
  const categoryBreakdowns = useMemo<ICategoryBreakdownItem[]>(() => {
    const totalsByCat = new Map<
      TransactionCategory,
      { amount: number; count: number }
    >();

    // Initialize all expense categories so even categories with 0 transactions appear
    TRANSACTION_CATEGORY_OPTIONS.forEach((cat) => {
      if (cat.type === TransactionType.Expense) {
        totalsByCat.set(cat.value, { amount: 0, count: 0 });
      }
    });

    monthTransactions.forEach((tx) => {
      if (tx.type !== TransactionType.Expense) return;
      const current = totalsByCat.get(tx.category) ?? { amount: 0, count: 0 };
      totalsByCat.set(tx.category, {
        amount: current.amount + tx.amount,
        count: current.count + 1,
      });
    });

    const totalExpense = monthlySummary.totalExpense;
    const items: ICategoryBreakdownItem[] = [];

    totalsByCat.forEach((val, categoryKey) => {
      const category = getTransactionCategory(categoryKey);
      const percentageOfTotal =
        totalExpense > 0
          ? Math.round((val.amount / totalExpense) * 1000) / 10
          : 0;

      items.push({
        category,
        totalAmount: val.amount,
        transactionCount: val.count,
        percentageOfTotal,
      });
    });

    return items.sort((a, b) => {
      if (b.totalAmount !== a.totalAmount) {
        return b.totalAmount - a.totalAmount;
      }
      return b.transactionCount - a.transactionCount;
    });
  }, [monthTransactions, monthlySummary.totalExpense, getTransactionCategory]);

  // Compute monthly budget history across all configured or active months for this member
  const monthlyBudgetHistory = useMemo<IMonthlyBudgetHistoryItem[]>(() => {
    const monthSet = new Set<string>();
    memberBudgets.forEach((b) => monthSet.add(b.month));
    monthTransactions.forEach((tx) => monthSet.add(tx.date.slice(0, 7)));
    monthSet.add(selectedMonth);

    const sortedMonths = Array.from(monthSet).sort((a, b) =>
      b.localeCompare(a),
    );

    return sortedMonths.map((monthStr) => {
      const budgetObj = memberBudgets.find((b) => b.month === monthStr);
      const hasBudget = Boolean(budgetObj && budgetObj.monthlyLimit > 0);
      const monthlyLimit = hasBudget ? budgetObj!.monthlyLimit : 0;

      let spentAmount = 0;
      let incomeAmount = 0;
      let transactionCount = 0;

      monthTransactions.forEach((tx) => {
        if (!tx.date.startsWith(monthStr)) return;
        transactionCount += 1;
        if (tx.type === TransactionType.Expense) {
          spentAmount += tx.amount;
        } else {
          incomeAmount += tx.amount;
        }
      });

      const remainingAmount = hasBudget ? monthlyLimit - spentAmount : 0;
      const usagePercentage =
        hasBudget && monthlyLimit > 0
          ? Math.round((spentAmount / monthlyLimit) * 1000) / 10
          : 0;

      return {
        month: monthStr,
        monthlyLimit,
        hasBudget,
        spentAmount,
        incomeAmount,
        remainingAmount,
        usagePercentage,
        status: hasBudget
          ? computeBudgetStatus(usagePercentage)
          : BudgetHealthStatus.None,
        transactionCount,
      };
    });
  }, [memberBudgets, monthTransactions, selectedMonth]);

  const upsertMonthlyBudget = useCallback(
    (data: IMonthlyBudgetFormData) => {
      const targetMemberId = data.memberId ?? activeMemberId ?? 1;
      setMonthlyBudgets((prev) => {
        const exists = prev.some(
          (item) =>
            (item.memberId ?? 1) === targetMemberId &&
            item.month === data.month,
        );
        if (exists) {
          return prev.map((item) =>
            (item.memberId ?? 1) === targetMemberId &&
            item.month === data.month
              ? {
                  memberId: targetMemberId,
                  month: data.month,
                  monthlyLimit: Number(data.monthlyLimit),
                }
              : item,
          );
        }
        return [
          ...prev,
          {
            memberId: targetMemberId,
            month: data.month,
            monthlyLimit: Number(data.monthlyLimit),
          },
        ];
      });
    },
    [activeMemberId],
  );

  return {
    members,
    activeMember,
    dailyTransactionGroups,
    monthlyBudgets,
    currentMonthBudget,
    monthlyBudgetHistory,
    monthlySummary,
    categoryBreakdowns,
    getTransactionCategory,
    upsertMonthlyBudget,
  };
}
