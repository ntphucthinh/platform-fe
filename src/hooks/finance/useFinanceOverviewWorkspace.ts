import { useState } from "react";
import { TransactionType } from "@/constants/finance";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useCreateFinanceTransaction } from "@/hooks/finance/useCreateFinanceTransaction";
import { useFinanceOverview } from "@/hooks/finance/useFinanceOverview";
import type { IFinanceQuickFormData } from "@/types/pages/finance/finance";
import {
  formatVndCurrency,
  getDefaultTransactionDate,
} from "@/utils/financeUtils";
import type { IFinanceWorkspaceOptions } from "@/types/pages/finance/finance";

export function useFinanceOverviewWorkspace({
  selectedMonth,
  activeMemberId,
  onSelectMonth,
}: IFinanceWorkspaceOptions) {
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

  return {
    isQuickLogOpen,
    setIsQuickLogOpen,
    monthlySummary,
    categoryBreakdowns,
    recentExpenses,
    recentIncomes,
    isCreatingTransaction,
    defaultDate,
    handleQuickAddTransaction,
  };
}
