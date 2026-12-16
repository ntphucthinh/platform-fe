import AddIcon from "@mui/icons-material/Add";
import { Box, Button } from "@mui/material";
import React from "react";
import { DeleteConfirmDialog } from "@/components/common/deleteConfirmDialog";
import { FinanceMonthToolbar } from "@/components/pages/finance/common/financeMonthToolbar";
import { FinanceDailyTransactions } from "@/components/pages/finance/transaction/financeDailyTransactions";
import { FinanceTransactionCalendar } from "@/components/pages/finance/transaction/financeTransactionCalendar";
import { FinanceTransactionDialog } from "@/components/pages/finance/transaction/financeTransactionDialog";
import { useFinanceTransactionsWorkspace } from "@/hooks/finance/useFinanceTransactionsWorkspace";
import type { IFinanceWorkspaceOptions } from "@/types/pages/finance/finance";
import { formatVndCurrency } from "@/utils/financeUtils";

export interface FinanceTransactionsTabProps extends IFinanceWorkspaceOptions {
  onChangeMonth: (delta: number) => void;
}

export const FinanceTransactionsTab: React.FC<FinanceTransactionsTabProps> = ({
  selectedMonth,
  activeMemberId,
  onChangeMonth,
  onSelectMonth,
}) => {
  const {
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
  } = useFinanceTransactionsWorkspace({
    selectedMonth,
    activeMemberId,
    onSelectMonth,
  });
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {/* Streamlined Single-Row Month Toolbar */}
      <FinanceMonthToolbar
        selectedMonth={selectedMonth}
        onChangeMonth={onChangeMonth}
        onSelectMonth={onSelectMonth}
        action={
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
        }
      />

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
        <FinanceTransactionCalendar
          selectedMonth={selectedMonth}
          monthlyTotals={monthlyTotals}
          calendarCells={calendarCells}
          activeCalendarDate={activeCalendarDate}
          setActiveDateOverride={setActiveDateOverride}
        />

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
        <FinanceDailyTransactions
          activeDateFormatted={activeDateFormatted}
          activeCalendarDate={activeCalendarDate}
          todayStr={todayStr}
          selectedCalendarTransactions={selectedCalendarTransactions}
          selectedCalendarTotals={selectedCalendarTotals}
          setEditingTransaction={setEditingTransaction}
          setItemToDelete={setItemToDelete}
          setIsAddDialogOpen={setIsAddDialogOpen}
        />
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
                memberId:
                  editingTransaction.memberId ?? activeMemberId ?? undefined,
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
