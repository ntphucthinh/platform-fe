import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { TransactionType } from "@/constants/finance";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useCreateFinanceTransaction } from "@/hooks/finance/useCreateFinanceTransaction";
import { useDeleteFinanceTransaction } from "@/hooks/finance/useDeleteFinanceTransaction";
import { useFinanceTransactionList } from "@/hooks/finance/useFinanceTransactionList";
import { useUpdateFinanceTransaction } from "@/hooks/finance/useUpdateFinanceTransaction";
import type {
  IFinanceCalendarCell,
  IFinanceQuickFormData,
  IFinanceTransaction,
} from "@/types/pages/finance/finance";
import { formatVndCurrency } from "@/utils/financeUtils";
import type { IFinanceWorkspaceOptions } from "@/types/pages/finance/finance";
export function useFinanceTransactionsWorkspace({
  selectedMonth,
  activeMemberId,
  onSelectMonth,
}: IFinanceWorkspaceOptions) {
  const { transactions, refetch: refetchTransactions } =
    useFinanceTransactionList({
      yearMonth: selectedMonth,
      memberId: activeMemberId,
    });
  const [activeDateOverride, setActiveDateOverride] = useState<string | null>(
    null,
  );
  const [itemToDelete, setItemToDelete] = useState<IFinanceTransaction | null>(
    null,
  );
  const [editingTransaction, setEditingTransaction] =
    useState<IFinanceTransaction | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState<boolean>(false);

  const { showSuccess, handleShowError } = useCustomOpenNotification();
  const { createFinanceTransaction, isLoading: isCreatingTransaction } =
    useCreateFinanceTransaction();
  const { updateFinanceTransaction, isLoading: isUpdatingTransaction } =
    useUpdateFinanceTransaction();
  const { deleteFinanceTransaction } = useDeleteFinanceTransaction();

  const handleAddTransaction = async (formData: IFinanceQuickFormData) => {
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
      await refetchTransactions();
    }

    const label =
      formData.type === TransactionType.Expense ? "khoản chi" : "khoản thu";
    const noteSuffix = formData.note.trim() ? `: ${formData.note.trim()}` : "";
    showSuccess(
      `Đã ghi nhận ${label}${noteSuffix} (${formatVndCurrency(
        Number(formData.amount),
      )})`,
    );
    setIsAddDialogOpen(false);
  };

  const handleDeleteTransaction = async (id: number) => {
    if (!activeMemberId) {
      handleShowError("Vui lòng chọn thành viên.");
      return;
    }
    const res = await deleteFinanceTransaction(id, activeMemberId);
    if (!res.success) {
      handleShowError(res.error || "Không thể xóa giao dịch.");
      return;
    }
    await refetchTransactions();
    showSuccess("Đã xóa giao dịch khỏi sổ chi tiêu.");
  };

  const handleUpdateTransaction = async (formData: IFinanceQuickFormData) => {
    if (!editingTransaction) return;
    const targetMemberId =
      formData.memberId ?? editingTransaction.memberId ?? activeMemberId;
    if (!targetMemberId) {
      handleShowError("Vui lòng chọn thành viên.");
      return;
    }

    const res = await updateFinanceTransaction(editingTransaction.id, {
      memberId: targetMemberId,
      type: formData.type,
      amount: Number(formData.amount),
      category: formData.category,
      transactionDate: formData.date,
      note: formData.note.trim(),
    });
    if (!res.success) {
      handleShowError(res.error || "Không thể cập nhật giao dịch.");
      return;
    }

    const txMonth = formData.date.slice(0, 7);
    setActiveDateOverride(formData.date);
    if (txMonth && txMonth !== selectedMonth) {
      onSelectMonth(txMonth);
    } else {
      await refetchTransactions();
    }

    showSuccess("Đã cập nhật giao dịch thành công.");
    setEditingTransaction(null);
  };

  const todayStr = dayjs().format("YYYY-MM-DD");

  const activeCalendarDate = useMemo(() => {
    if (activeDateOverride && activeDateOverride.startsWith(selectedMonth)) {
      return activeDateOverride;
    }
    return todayStr.startsWith(selectedMonth)
      ? todayStr
      : `${selectedMonth}-01`;
  }, [activeDateOverride, selectedMonth, todayStr]);

  // Calendar cells generation for 7-column monthly view
  const calendarCells = useMemo(() => {
    const firstDay = dayjs(`${selectedMonth}-01`);
    const daysInMonth = firstDay.daysInMonth();
    const startWeekday = (firstDay.day() + 6) % 7; // Monday = 0, Sunday = 6

    const txByDate = new Map<string, IFinanceTransaction[]>();
    transactions.forEach((tx) => {
      const arr = txByDate.get(tx.date) ?? [];
      arr.push(tx);
      txByDate.set(tx.date, arr);
    });

    const cells: IFinanceCalendarCell[] = [];

    // Leading days from previous month
    const prevMonth = firstDay.subtract(1, "month");
    const prevMonthDays = prevMonth.daysInMonth();
    for (let i = startWeekday - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      const dateStr = prevMonth.date(dayNum).format("YYYY-MM-DD");
      cells.push({
        date: dateStr,
        dayNumber: dayNum,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        totalExpense: 0,
        totalIncome: 0,
        transactions: [],
      });
    }

    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = firstDay.date(d).format("YYYY-MM-DD");
      const dayTxs = txByDate.get(dateStr) ?? [];
      let exp = 0;
      let inc = 0;
      dayTxs.forEach((tx) => {
        if (tx.type === TransactionType.Expense) exp += tx.amount;
        else inc += tx.amount;
      });

      cells.push({
        date: dateStr,
        dayNumber: d,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
        totalExpense: exp,
        totalIncome: inc,
        transactions: dayTxs,
      });
    }

    // Trailing days from next month
    const trailingDays = (7 - (cells.length % 7)) % 7;
    const nextMonth = firstDay.add(1, "month");
    for (let d = 1; d <= trailingDays; d++) {
      const dateStr = nextMonth.date(d).format("YYYY-MM-DD");
      cells.push({
        date: dateStr,
        dayNumber: d,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        totalExpense: 0,
        totalIncome: 0,
        transactions: [],
      });
    }

    return cells;
  }, [selectedMonth, transactions, todayStr]);

  const selectedCalendarTransactions = useMemo(() => {
    return transactions.filter((tx) => tx.date === activeCalendarDate);
  }, [transactions, activeCalendarDate]);

  const selectedCalendarTotals = useMemo(() => {
    let expense = 0;
    let income = 0;
    selectedCalendarTransactions.forEach((tx) => {
      if (tx.type === TransactionType.Expense) expense += tx.amount;
      else income += tx.amount;
    });
    return { expense, income };
  }, [selectedCalendarTransactions]);

  const monthlyTotals = useMemo(() => {
    let expense = 0;
    let income = 0;
    transactions.forEach((tx) => {
      if (tx.type === TransactionType.Expense) expense += tx.amount;
      else income += tx.amount;
    });
    return { expense, income, net: income - expense };
  }, [transactions]);

  const activeDateObj = dayjs(activeCalendarDate);
  const activeDateFormatted = activeDateObj.isValid()
    ? activeDateObj.format("DD/MM/YYYY")
    : activeCalendarDate;

  return {
    setActiveDateOverride,
    itemToDelete,
    setItemToDelete,
    editingTransaction,
    setEditingTransaction,
    isAddDialogOpen,
    setIsAddDialogOpen,
    isCreatingTransaction,
    isUpdatingTransaction,
    handleAddTransaction,
    handleDeleteTransaction,
    handleUpdateTransaction,
    todayStr,
    activeCalendarDate,
    calendarCells,
    selectedCalendarTransactions,
    selectedCalendarTotals,
    monthlyTotals,
    activeDateFormatted,
  };
}
