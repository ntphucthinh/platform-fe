import dayjs from "dayjs";
import { useCallback, useState } from "react";
import { BudgetHealthStatus } from "@/constants/finance";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useCreateFinanceBudget } from "@/hooks/finance/useCreateFinanceBudget";
import { useDeleteFinanceBudget } from "@/hooks/finance/useDeleteFinanceBudget";
import { useFinanceBudget } from "@/hooks/finance/useFinanceBudget";
import { useUpdateFinanceBudget } from "@/hooks/finance/useUpdateFinanceBudget";
import type { IMonthlyBudgetFormData } from "@/types/pages/finance/finance";
import {
  formatVndCurrency,
  getBudgetStatusTokens,
} from "@/utils/financeUtils";
import type { IFinanceWorkspaceOptions } from "@/types/pages/finance/finance";

export function useFinanceBudgetWorkspace({
  selectedMonth,
  activeMemberId,
  onSelectMonth,
}: IFinanceWorkspaceOptions) {
  const { showSuccess } = useCustomOpenNotification();
  const {
    budget: activeBudget,
    summary: apiSummary,
    isLoading: isLoadingBudget,
    error: budgetFetchError,
    refetch: refetchBudget,
  } = useFinanceBudget({
    month: selectedMonth,
    memberId: activeMemberId,
  });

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
      const monthLabel = dayjs(`${data.month}-01`).isValid()
        ? `Tháng ${dayjs(`${data.month}-01`).format("MM/YYYY")}`
        : data.month;
      showSuccess(
        `Đã lưu hạn mức chung ${monthLabel}: ${formatVndCurrency(
          data.monthlyLimit,
        )}.`,
      );
      onSelectMonth(data.month);
    },
    [
      activeBudget.id,
      activeMemberId,
      budgetModalMode,
      createFinanceBudget,
      onSelectMonth,
      refetchBudget,
      showSuccess,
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
    showSuccess("Đã xóa ngân sách của tháng.");
  }, [
    activeBudget.id,
    activeBudget.memberId,
    activeMemberId,
    deleteFinanceBudget,
    refetchBudget,
    showSuccess,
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
    : 30;

  const estimatedDailyCap =
    totalDaysInMonth > 0 ? Math.round(monthlyLimit / totalDaysInMonth) : 0;

  const budgetIncomeRatio =
    totalIncome > 0 ? Math.round((monthlyLimit / totalIncome) * 100) : 0;

  return {
    activeBudget,
    isLoadingBudget,
    budgetFetchError,
    isBudgetModalOpen,
    setIsBudgetModalOpen,
    budgetModalMode,
    actionError,
    setActionError,
    modalInitialData,
    isMutating,
    hasBudget,
    handleOpenAddBudgetModal,
    handleOpenEditBudgetModal,
    handleBudgetModalSubmit,
    handleDeleteBudget,
    totalExpense,
    monthlyLimit,
    remainingBudget,
    budgetStatus,
    statusConfig,
    estimatedDailyCap,
    budgetIncomeRatio,
  };
}
