import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import AddIcon from "@mui/icons-material/Add";
import { DeleteConfirmDialog } from "@/components/common/deleteConfirmDialog";
import { FinanceCategoryIcon } from "@/components/pages/finance/common/financeCategoryIcon";
import { FinanceTransactionDialog } from "@/components/pages/finance/transaction/financeTransactionDialog";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useCreateFinanceTransaction } from "@/hooks/finance/useCreateFinanceTransaction";
import { useDeleteFinanceTransaction } from "@/hooks/finance/useDeleteFinanceTransaction";
import { useUpdateFinanceTransaction } from "@/hooks/finance/useUpdateFinanceTransaction";
import { formatCompactVnd, formatVndCurrency } from "@/utils/financeUtils";
import {
  TransactionCategory,
  TransactionType,
  TRANSACTION_CATEGORY_OPTIONS,
} from "@/constants/finance";
import type {
  IFinanceQuickFormData,
  IFinanceTransaction,
} from "@/types/pages/finance/finance";

const WEEKDAY_LABELS = [
  { id: "mon", label: "T2" },
  { id: "tue", label: "T3" },
  { id: "wed", label: "T4" },
  { id: "thu", label: "T5" },
  { id: "fri", label: "T6" },
  { id: "sat", label: "T7" },
  { id: "sun", label: "CN" },
];

export interface FinanceTransactionsTabProps {
  transactions: IFinanceTransaction[];
  monthlyTotalExpense: number;
  selectedMonth: string;
  activeMemberId: number | null;
  onChangeMonth: (delta: number) => void;
  onSelectMonth: (month: string) => void;
  getTransactionCategory(
    category: TransactionCategory,
  ): (typeof TRANSACTION_CATEGORY_OPTIONS)[number];
  onTransactionMutated?: () => void | Promise<void>;
  externalCategoryFilter?: TransactionCategory | null;
  onClearExternalCategoryFilter?: () => void;
}

const pickerRootSx = {
  flex: 1,
  minWidth: 0,
  maxWidth: { xs: "100%", sm: 220 },
  height: 40,
  minHeight: 40,
  maxHeight: 40,
  boxSizing: "border-box",
  "& .MuiPickersOutlinedInput-root, & .MuiPickersOutlinedInput-root:not(.MuiPickersInputBase-multiline), & .MuiPickersInputBase-root, & .MuiOutlinedInput-root, & .MuiOutlinedInput-root:not(.MuiInputBase-multiline), & .MuiInputBase-root":
    {
      height: "40px !important",
      minHeight: "40px !important",
      maxHeight: "40px !important",
      boxSizing: "border-box",
      borderRadius: "8px",
      bgcolor: "background.default",
      pl: { xs: 1, sm: 1.25 },
      pr: { xs: 0.5, sm: 0.75 },
      display: "flex !important",
      alignItems: "center !important",
    },
  "& .MuiPickersInputBase-sectionsContainer, & .MuiPickersSectionList-root": {
    display: "flex !important",
    alignItems: "center !important",
    justifyContent: "flex-start !important",
    height: "100% !important",
    py: "0 !important",
  },
  "& .MuiPickersSectionList-section, & .MuiPickersSectionList-sectionContent, & .MuiPickersSectionList-sectionSeparator":
    {
      display: "inline-flex !important",
      alignItems: "center !important",
      height: "100% !important",
      lineHeight: "1 !important",
      fontWeight: 700,
      color: "primary.main",
      fontSize: { xs: "0.8125rem", sm: "0.875rem" },
      fontVariantNumeric: "tabular-nums",
    },
  "& .MuiInputAdornment-root, & .MuiInputAdornment-positionEnd": {
    height: "100% !important",
    maxHeight: "none !important",
    m: "0 !important",
    display: "flex !important",
    alignItems: "center !important",
  },
};

const pickerSlotProps = {
  openPickerButton: {
    size: "small" as const,
    sx: {
      p: 0,
      width: 28,
      height: 28,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      "& .MuiSvgIcon-root": { fontSize: 18 },
    },
  },
  textField: {
    size: "small" as const,
    sx: pickerRootSx,
  },
};

export const FinanceTransactionsTab: React.FC<FinanceTransactionsTabProps> = ({
  transactions,
  selectedMonth,
  activeMemberId,
  onChangeMonth,
  onSelectMonth,
  getTransactionCategory,
  onTransactionMutated,
}) => {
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
  const {
    createFinanceTransaction,
    isLoading: isCreatingTransaction,
  } = useCreateFinanceTransaction();
  const {
    updateFinanceTransaction,
    isLoading: isUpdatingTransaction,
  } = useUpdateFinanceTransaction();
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
      await onTransactionMutated?.();
    }

    const label =
      formData.type === TransactionType.Expense ? "khoản chi" : "khoản thu";
    showSuccess(
      `Đã ghi nhận ${label}: ${formData.note.trim()} (${formatVndCurrency(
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
    await onTransactionMutated?.();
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
      await onTransactionMutated?.();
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

    const cells: Array<{
      date: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      totalExpense: number;
      totalIncome: number;
      transactions: IFinanceTransaction[];
    }> = [];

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

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {/* Streamlined Single-Row Month Toolbar */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 1.5, sm: 2 },
          borderRadius: "12px",
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          boxShadow:
            "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "stretch", sm: "center" },
          justifyContent: "space-between",
          gap: { xs: 1.25, sm: 2 },
        }}
      >
        {/* Left: Month Navigator (< Tháng MM/YYYY >) */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.75,
            width: { xs: "100%", sm: "auto" },
            minWidth: 0,
          }}
        >
          <Tooltip title="Tháng trước">
            <IconButton
              size="small"
              onClick={() => onChangeMonth(-1)}
              sx={{
                width: 40,
                height: 40,
                minWidth: 40,
                minHeight: 40,
                maxHeight: 40,
                boxSizing: "border-box",
                borderRadius: "8px",
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "background.default",
                p: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <ChevronLeftIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <DatePicker
            views={["year", "month"]}
            openTo="month"
            format="[Tháng] MM/YYYY"
            value={dayjs(`${selectedMonth}-01`)}
            onChange={(newVal) => {
              if (newVal && newVal.isValid()) {
                onSelectMonth(newVal.format("YYYY-MM"));
              }
            }}
            sx={pickerRootSx}
            slotProps={pickerSlotProps}
          />

          <Tooltip title="Tháng sau">
            <IconButton
              size="small"
              onClick={() => onChangeMonth(1)}
              sx={{
                width: 40,
                height: 40,
                minWidth: 40,
                minHeight: 40,
                maxHeight: 40,
                boxSizing: "border-box",
                borderRadius: "8px",
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "background.default",
                p: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <ChevronRightIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Right: Primary Add CTA */}
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setIsAddDialogOpen(true)}
          sx={{
            display: { xs: "none", sm: "inline-flex" },
            width: "auto",
            height: 40,
            minHeight: 40,
            maxHeight: 40,
            px: 2,
            borderRadius: "8px",
            fontWeight: 600,
            fontSize: "0.85rem",
            textTransform: "none",
            whiteSpace: "nowrap",
            flexShrink: 0,
            boxShadow: "0 1px 3px 0 rgba(25, 118, 210, 0.25)",
            "&:hover": {
              boxShadow: "0 2px 6px 0 rgba(25, 118, 210, 0.35)",
            },
          }}
        >
          Thêm giao dịch
        </Button>
      </Card>

      {/* Main Content Area: Monthly Calendar + Selected Day Detail */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "6fr 4fr" },
          gap: 2,
          alignItems: "stretch",
          height: { xs: "auto", lg: "calc(100vh - 235px)" },
          minHeight: { lg: 480 },
        }}
      >
        {/* Monthly Calendar Grid Card (60%) */}
        <Card
          elevation={0}
          sx={{
            p: { xs: 1.5, sm: 2.25 },
            borderRadius: "12px",
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            boxShadow:
              "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
            display: "flex",
            flexDirection: "column",
            height: { lg: "100%" },
            minHeight: 0,
          }}
        >
          {/* Calendar Header: Title + Monthly Totals */}
          <Box
            sx={{
              pb: 1.25,
              mb: 1.5,
              borderBottom: "1px solid",
              borderColor: "divider",
              display: "flex",
              flexDirection: "column",
              gap: 0.75,
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 700,
                color: "text.primary",
                fontSize: { xs: "0.875rem", sm: "0.95rem" },
              }}
            >
              Lịch chi tiêu tháng{" "}
              {dayjs(`${selectedMonth}-01`).isValid()
                ? dayjs(`${selectedMonth}-01`).format("MM/YYYY")
                : selectedMonth}
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: { xs: 1.5, sm: 2 },
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: "#DC2626",
                  fontWeight: 700,
                  fontSize: { xs: "0.8rem", sm: "0.825rem" },
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                Tổng chi: -{formatVndCurrency(monthlyTotals.expense)}
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: "#10B981",
                  fontWeight: 700,
                  fontSize: { xs: "0.8rem", sm: "0.825rem" },
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                Tổng thu: +{formatVndCurrency(monthlyTotals.income)}
              </Typography>
            </Box>
          </Box>

          {/* Weekday Header Row */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
              gap: { xs: 0.25, sm: 0.75 },
              mb: 0.75,
              textAlign: "center",
            }}
          >
            {WEEKDAY_LABELS.map((day) => (
              <Typography
                key={day.id}
                variant="caption"
                sx={{
                  fontWeight: 700,
                  color:
                    day.id === "sun"
                      ? "#DC2626"
                      : day.id === "sat"
                      ? "primary.main"
                      : "text.secondary",
                  py: 0.25,
                  fontSize: { xs: "0.7rem", sm: "0.75rem" },
                }}
              >
                {day.label}
              </Typography>
            ))}
          </Box>

          {/* 7-Column Calendar Grid Cells */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
              gridAutoRows: { lg: "minmax(0, 1fr)" },
              gap: { xs: 0.35, sm: 0.75 },
              flex: 1,
              minHeight: 0,
            }}
          >
            {calendarCells.map((cell) => {
              const isSelected = cell.date === activeCalendarDate;
              const hasTransactions = cell.transactions.length > 0;

              return (
                <Box
                  key={cell.date}
                  role="button"
                  tabIndex={cell.isCurrentMonth ? 0 : -1}
                  onClick={() => {
                    if (cell.isCurrentMonth) {
                      setActiveDateOverride(cell.date);
                    }
                  }}
                  sx={{
                    minHeight: { xs: 52, sm: 68 },
                    p: { xs: "3px 2px", sm: 0.75 },
                    borderRadius: "8px",
                    border: "1px solid",
                    borderColor: isSelected
                      ? "primary.main"
                      : cell.isToday
                      ? "primary.light"
                      : "divider",
                    bgcolor: !cell.isCurrentMonth
                      ? "background.default"
                      : isSelected
                      ? "action.selected"
                      : "background.paper",
                    opacity: cell.isCurrentMonth ? 1 : 0.35,
                    cursor: cell.isCurrentMonth ? "pointer" : "default",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    transition:
                      "border-color 0.15s ease, background-color 0.15s ease",
                    "&:hover": cell.isCurrentMonth
                      ? {
                          borderColor: "primary.main",
                          bgcolor: isSelected
                            ? "action.selected"
                            : "action.hover",
                        }
                      : {},
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: cell.isToday || isSelected ? 700 : 600,
                        width: { xs: 18, sm: 20 },
                        height: { xs: 18, sm: 20 },
                        borderRadius: "50%",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: cell.isToday ? "primary.main" : "transparent",
                        color: cell.isToday
                          ? "primary.contrastText"
                          : isSelected
                          ? "primary.main"
                          : "text.primary",
                        fontVariantNumeric: "tabular-nums",
                        fontSize: { xs: "0.7rem", sm: "0.75rem" },
                      }}
                    >
                      {cell.dayNumber}
                    </Typography>

                    {hasTransactions && (
                      <Box
                        sx={{
                          width: 5,
                          height: 5,
                          borderRadius: "50%",
                          bgcolor:
                            cell.totalExpense > 0 ? "#DC2626" : "success.main",
                        }}
                      />
                    )}
                  </Box>

                  {cell.isCurrentMonth && (
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 0.2,
                        mt: 0.25,
                        overflow: "hidden",
                      }}
                    >
                      {cell.totalIncome > 0 && (
                        <Box
                          sx={{
                            px: { xs: "1px", sm: 0.5 },
                            py: 0.1,
                            borderRadius: "4px",
                            bgcolor: "#ECFDF5",
                            color: "#059669",
                            fontSize: { xs: "0.55rem", sm: "0.65rem" },
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            fontVariantNumeric: "tabular-nums",
                            lineHeight: 1.1,
                            textAlign: "center",
                          }}
                        >
                          +{formatCompactVnd(cell.totalIncome)}
                        </Box>
                      )}
                      {cell.totalExpense > 0 && (
                        <Box
                          sx={{
                            px: { xs: "1px", sm: 0.5 },
                            py: 0.1,
                            borderRadius: "4px",
                            bgcolor: "#FEF2F2",
                            color: "#DC2626",
                            fontSize: { xs: "0.55rem", sm: "0.65rem" },
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            fontVariantNumeric: "tabular-nums",
                            lineHeight: 1.1,
                            textAlign: "center",
                          }}
                        >
                          -{formatCompactVnd(cell.totalExpense)}
                        </Box>
                      )}
                    </Box>
                  )}
                </Box>
              );
            })}
          </Box>
        </Card>

        {/* Mobile-only Add Transaction CTA between calendar and daily transactions */}
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setIsAddDialogOpen(true)}
          sx={{
            display: { xs: "inline-flex", sm: "none" },
            width: "100%",
            height: 40,
            minHeight: 40,
            maxHeight: 40,
            px: 2,
            borderRadius: "8px",
            fontWeight: 600,
            fontSize: "0.85rem",
            textTransform: "none",
            whiteSpace: "nowrap",
            boxShadow: "0 1px 3px 0 rgba(25, 118, 210, 0.25)",
            "&:hover": {
              boxShadow: "0 2px 6px 0 rgba(25, 118, 210, 0.35)",
            },
          }}
        >
          Thêm giao dịch
        </Button>

        {/* Selected Day Transaction Details (Inspector) (40%) */}
        <Card
          elevation={0}
          sx={{
            p: { xs: 1.75, sm: 2.25 },
            borderRadius: "12px",
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            boxShadow:
              "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
            display: "flex",
            flexDirection: "column",
            height: "100%",
            minHeight: 0,
          }}
        >
          <Box
            sx={{
              pb: 1.25,
              mb: 1.5,
              borderBottom: "1px solid",
              borderColor: "divider",
              display: "flex",
              flexDirection: "column",
              gap: 0.75,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 0.75,
              }}
            >
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  fontSize: { xs: "0.875rem", sm: "0.95rem" },
                }}
              >
                Giao dịch ngày {activeDateFormatted}
              </Typography>
              {activeCalendarDate === todayStr && (
                <Chip
                  label="Hôm nay"
                  size="small"
                  sx={{
                    height: 20,
                    borderRadius: "4px",
                    bgcolor: "action.selected",
                    color: "primary.main",
                    fontWeight: 600,
                    fontSize: "0.7rem",
                  }}
                />
              )}
              <Chip
                label={`${selectedCalendarTransactions.length} giao dịch`}
                size="small"
                sx={{
                  height: 20,
                  borderRadius: "4px",
                  bgcolor: "background.default",
                  color: "text.secondary",
                  fontSize: "0.7rem",
                  fontWeight: 600,
                }}
              />
            </Box>

            {(selectedCalendarTotals.expense > 0 ||
              selectedCalendarTotals.income > 0) && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  flexWrap: "wrap",
                }}
              >
                {selectedCalendarTotals.expense > 0 && (
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#DC2626",
                      fontWeight: 700,
                      fontSize: "0.825rem",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    Tổng chi: -
                    {formatVndCurrency(selectedCalendarTotals.expense)}
                  </Typography>
                )}
                {selectedCalendarTotals.income > 0 && (
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#10B981",
                      fontWeight: 700,
                      fontSize: "0.825rem",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    Tổng thu: +
                    {formatVndCurrency(selectedCalendarTotals.income)}
                  </Typography>
                )}
              </Box>
            )}
          </Box>

          {/* List of transactions for this selected date */}
          {selectedCalendarTransactions.length > 0 ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 1,
                overflowY: "auto",
                pr: 0.5,
                maxHeight: { xs: 360, lg: "none" },
                flex: { xs: "none", lg: 1 },
                minHeight: { xs: "auto", lg: 0 },
              }}
            >
              {selectedCalendarTransactions.map((tx) => {
                const cat = getTransactionCategory(tx.category);
                const isExpense = tx.type === TransactionType.Expense;

                return (
                  <Box
                    key={tx.id}
                    sx={{
                      p: 1.25,
                      borderRadius: "8px",
                      border: "1px solid",
                      borderColor: "divider",
                      bgcolor: "background.default",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1.25,
                      transition:
                        "background-color 0.15s ease, border-color 0.15s ease",
                      "&:hover": {
                        bgcolor: "action.hover",
                        borderColor: "primary.light",
                      },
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
                        size="small"
                      />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            color: "text.primary",
                            fontSize: "0.825rem",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {tx.note?.trim() ? tx.note : cat.label}
                        </Typography>
                        {tx.note?.trim() && (
                          <Typography
                            variant="caption"
                            sx={{
                              color: "text.secondary",
                              fontSize: "0.725rem",
                              display: "block",
                              mt: 0.15,
                            }}
                          >
                            {cat.label}
                          </Typography>
                        )}
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexShrink: 0,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.875rem",
                          color: isExpense ? "#DC2626" : "#10B981",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {isExpense ? "-" : "+"}
                        {formatVndCurrency(tx.amount)}
                      </Typography>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                        <Tooltip title="Chỉnh sửa giao dịch này">
                          <IconButton
                            size="small"
                            aria-label="Chỉnh sửa giao dịch"
                            onClick={() => setEditingTransaction(tx)}
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: "8px",
                              border: "1px solid",
                              borderColor: "primary.light",
                              bgcolor: "action.selected",
                              color: "primary.main",
                              "&:hover": {
                                color: "#ffffff",
                                bgcolor: "primary.main",
                                borderColor: "primary.main",
                              },
                            }}
                          >
                            <EditOutlinedIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Xóa giao dịch này">
                          <IconButton
                            size="small"
                            color="error"
                            aria-label="Xóa giao dịch"
                            onClick={() => setItemToDelete(tx)}
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: "8px",
                              border: "1px solid",
                              borderColor: "#FECACA",
                              bgcolor: "#FEF2F2",
                              color: "#DC2626",
                              "&:hover": {
                                color: "#ffffff",
                                bgcolor: "#DC2626",
                                borderColor: "#DC2626",
                              },
                            }}
                          >
                            <DeleteOutlinedIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          ) : (
            <Box
              sx={{
                py: 4,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                flex: 1,
                textAlign: "center",
                color: "text.secondary",
                fontSize: "0.85rem",
              }}
            >
              <ReceiptLongOutlinedIcon
                sx={{ fontSize: 36, color: "text.disabled", mb: 1 }}
              />
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: "text.secondary" }}
              >
                Không có giao dịch phát sinh
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: "text.disabled", mt: 0.5, mb: 1.5 }}
              >
                Ngày {activeDateFormatted} chưa có khoản chi tiêu hoặc thu nhập
                nào.
              </Typography>
              <Button
                variant="outlined"
                size="small"
                startIcon={<AddIcon />}
                onClick={() => setIsAddDialogOpen(true)}
                sx={{
                  borderRadius: "8px",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  textTransform: "none",
                }}
              >
                Thêm vào ngày này
              </Button>
            </Box>
          )}
        </Card>
      </Box>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={Boolean(itemToDelete)}
        title="Xóa giao dịch chi tiêu"
        message={
          itemToDelete
            ? `Bạn có chắc chắn muốn xóa giao dịch "${
                itemToDelete.note
              }" (${formatVndCurrency(itemToDelete.amount)}) không?`
            : undefined
        }
        onClose={() => setItemToDelete(null)}
        onConfirm={() => {
          if (itemToDelete) {
            void handleDeleteTransaction(itemToDelete.id);
            setItemToDelete(null);
          }
        }}
      />

      {/* Add Transaction Dialog */}
      <FinanceTransactionDialog
        open={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        defaultDate={activeCalendarDate}
        onSubmit={handleAddTransaction}
        isSubmitting={isCreatingTransaction}
      />

      {/* Edit Transaction Dialog */}
      <FinanceTransactionDialog
        open={Boolean(editingTransaction)}
        mode="edit"
        onClose={() => setEditingTransaction(null)}
        initialValues={
          editingTransaction
            ? {
                memberId: editingTransaction.memberId ?? activeMemberId ?? undefined,
                type: editingTransaction.type,
                amount: editingTransaction.amount,
                category: editingTransaction.category,
                note: editingTransaction.note,
                date: editingTransaction.date,
              }
            : undefined
        }
        onSubmit={handleUpdateTransaction}
        isSubmitting={isUpdatingTransaction}
      />
    </Box>
  );
};
