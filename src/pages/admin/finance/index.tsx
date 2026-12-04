import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Box, ButtonBase } from "@mui/material";
import dayjs from "dayjs";
import DashboardCustomizeOutlinedIcon from "@mui/icons-material/DashboardCustomizeOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import TrackChangesOutlinedIcon from "@mui/icons-material/TrackChangesOutlined";
import { HeaderTitle } from "@/components/ui/header/headerTitle";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useFinance } from "@/hooks/finance/useFinance";
import { useFinanceMemberSelection } from "@/hooks/selections/useFinanceMemberSelection";
import { useFinanceOverview } from "@/hooks/finance/useFinanceOverview";
import { useFinanceTransactionList } from "@/hooks/finance/useFinanceTransactionList";
import { formatVndCurrency } from "@/utils/financeUtils";
import { FinanceViewTab, TransactionCategory } from "@/constants/finance";
import { FinanceOverviewTab } from "@/components/pages/finance/overview/financeOverviewTab";
import { FinanceTransactionsTab } from "@/components/pages/finance/transaction/financeTransactionsTab";
import { FinanceBudgetsTab } from "@/components/pages/finance/budget/financeBudgetsTab";
import { FinanceMemberSwitcher } from "@/components/pages/finance/common/financeMemberSwitcher";
import type { IMonthlyBudgetFormData } from "@/types/pages/finance/finance";

const SELECTED_MEMBER_STORAGE_KEY = "finance_selected_member_id";

function getDefaultTransactionDate(selectedMonth: string): string {
  const monthStart = dayjs(`${selectedMonth}-01`);
  if (!monthStart.isValid()) return dayjs().format("YYYY-MM-DD");

  const today = dayjs();
  const day =
    selectedMonth === today.format("YYYY-MM")
      ? today.date()
      : Math.min(today.date(), monthStart.daysInMonth());

  return monthStart.date(day).format("YYYY-MM-DD");
}

function getStoredMemberId(): number | null {
  try {
    const raw = window.localStorage.getItem(SELECTED_MEMBER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export const FinancePage: React.FC = () => {
  const { showSuccess } = useCustomOpenNotification();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab") as FinanceViewTab | null;
  const activeTab: FinanceViewTab =
    tabParam && Object.values(FinanceViewTab).includes(tabParam)
      ? tabParam
      : FinanceViewTab.Overview;
  const [drilldownCategory, setDrilldownCategory] =
    useState<TransactionCategory | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(
    getStoredMemberId,
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    dayjs().format("YYYY-MM"),
  );

  const { data: memberSelections, isLoading: isLoadingMembers } =
    useFinanceMemberSelection();

  const activeMemberId = useMemo<number | null>(() => {
    if (
      selectedMemberId !== null &&
      memberSelections.some((m) => m.id === selectedMemberId)
    ) {
      return selectedMemberId;
    }
    return memberSelections[0]?.id ?? null;
  }, [selectedMemberId, memberSelections]);

  const {
    monthlySummary: overviewMonthlySummary,
    categoryBreakdowns: overviewCategoryBreakdowns,
    recentTransactions: overviewRecentTransactions,
    refetch: refetchOverview,
  } = useFinanceOverview({
    month: selectedMonth,
    memberId: activeMemberId,
    enabled: activeTab === FinanceViewTab.Overview,
  });

  const {
    transactions: monthTransactions,
    monthlyStats,
    refetch: refetchTransactions,
  } = useFinanceTransactionList({
    yearMonth: selectedMonth,
    memberId: activeMemberId,
    enabled: activeTab === FinanceViewTab.Transactions,
  });

  const {
    members,
    activeMember,
    currentMonthBudget,
    monthlyBudgetHistory,
    monthlySummary,
    getTransactionCategory,
    upsertMonthlyBudget,
  } = useFinance({
    memberSelections,
    isLoadingMembers,
    activeMemberId,
    selectedMonth,
    monthTransactions,
    monthlyStats,
  });

  const setActiveMemberId = (id: number) => {
    setSelectedMemberId(id);
    try {
      window.localStorage.setItem(SELECTED_MEMBER_STORAGE_KEY, String(id));
    } catch {
      // Ignore storage errors (e.g., private browsing quota)
    }
  };

  const changeMonth = (offset: number) => {
    const current = dayjs(`${selectedMonth}-01`);
    if (!current.isValid()) return;
    setSelectedMonth(current.add(offset, "month").format("YYYY-MM"));
  };

  const handleNavigateTab = (tab: FinanceViewTab) => {
    if (tab !== FinanceViewTab.Transactions) {
      setDrilldownCategory(null);
    }
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("tab", tab);
        return next;
      },
      { replace: true },
    );
  };

  const handleDrilldownCategory = (category: TransactionCategory) => {
    setDrilldownCategory(category);
    handleNavigateTab(FinanceViewTab.Transactions);
  };

  const handleSaveMonthlyBudget = (data: IMonthlyBudgetFormData) => {
    upsertMonthlyBudget(data);
    const monthLabel = dayjs(`${data.month}-01`).isValid()
      ? `Tháng ${dayjs(`${data.month}-01`).format("MM/YYYY")}`
      : data.month;
    showSuccess(
      `Đã lưu hạn mức chung ${monthLabel}: ${formatVndCurrency(
        data.monthlyLimit,
      )}.`,
    );
  };

  const defaultFormDate = getDefaultTransactionDate(selectedMonth);

  const navTabs: {
    id: FinanceViewTab;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }[] = [
    {
      id: FinanceViewTab.Overview,
      label: "Tổng quan",
      icon: <DashboardCustomizeOutlinedIcon sx={{ fontSize: 18 }} />,
    },
    {
      id: FinanceViewTab.Transactions,
      label: "Chi tiêu",
      icon: <ReceiptLongOutlinedIcon sx={{ fontSize: 18 }} />,
    },
    {
      id: FinanceViewTab.Budgets,
      label: "Ngân sách hàng tháng",
      icon: <TrackChangesOutlinedIcon sx={{ fontSize: 18 }} />,
    },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2, sm: 2.25 },
        pb: { xs: 3, sm: 4 },
      }}
    >
      <HeaderTitle>Tài chính cá nhân</HeaderTitle>

      {/* SECTION 2: Sticky Modern Underline Tabs Navigation & Member Switcher */}
      <Box
        sx={{
          position: "sticky",
          top: { xs: 50, sm: 56 },
          zIndex: (theme) => theme.zIndex.appBar - 1,
          bgcolor: "background.default",
          mx: { xs: -1.25, sm: -1.75, md: -2 },
          mt: { xs: -1.25, sm: -1.75, md: -2 },
          px: { xs: 1.25, sm: 1.75, md: 2 },
          pt: 0,
          borderBottom: "1px solid",
          borderColor: "divider",
          boxShadow: "0 2px 4px rgba(23, 32, 51, 0.03)",
          transition: "box-shadow 0.2s ease",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: { xs: 1, sm: 1.5 },
        }}
      >
        <Box
          role="tablist"
          aria-label="Điều hướng tài chính"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: { xs: 1.75, sm: 3.5 },
            overflowX: "auto",
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
            px: 0.5,
            flex: 1,
            minWidth: 0,
          }}
        >
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <ButtonBase
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => handleNavigateTab(tab.id)}
                sx={{
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: { xs: 0.75, sm: 1 },
                  height: 44,
                  px: { xs: 0.75, sm: 1.25 },
                  mb: "-1px",
                  color: isActive ? "primary.main" : "text.secondary",
                  fontSize: { xs: "13px", sm: "14px" },
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  background: "transparent",
                  transition: "color 0.18s ease-in-out",
                  "&:hover": {
                    color: "primary.main",
                    "& .MuiSvgIcon-root": {
                      color: "primary.main",
                    },
                  },
                  "&:focus-visible": {
                    outline: "2px solid",
                    outlineColor: "primary.main",
                    outlineOffset: "2px",
                    borderRadius: "4px 4px 0 0",
                  },
                  "& .MuiSvgIcon-root": {
                    fontSize: 18,
                    color: isActive ? "primary.main" : "text.secondary",
                    transition: "color 0.18s ease-in-out",
                  },
                  "&::after": {
                    content: '""',
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: "3px",
                    bgcolor: isActive ? "primary.main" : "transparent",
                    borderRadius: "4px 4px 0 0",
                    transition: "background-color 0.2s ease-in-out",
                  },
                }}
              >
                {tab.icon}
                {tab.label}
              </ButtonBase>
            );
          })}
        </Box>

        <Box sx={{ pr: 0.5, py: 0.5, flexShrink: 0 }}>
          <FinanceMemberSwitcher
            members={members}
            activeMember={activeMember}
            onSelectMember={setActiveMemberId}
          />
        </Box>
      </Box>

      {/* SECTION 3: Active Workspace View */}
      {activeTab === FinanceViewTab.Overview && (
        <FinanceOverviewTab
          defaultDate={defaultFormDate}
          selectedMonth={selectedMonth}
          activeMemberId={activeMemberId}
          onChangeMonth={changeMonth}
          onSelectMonth={setSelectedMonth}
          monthlySummary={overviewMonthlySummary}
          categoryBreakdowns={overviewCategoryBreakdowns}
          recentTransactions={overviewRecentTransactions}
          getTransactionCategory={getTransactionCategory}
          onTransactionCreated={refetchOverview}
          onNavigateTab={handleNavigateTab}
          onDrilldownCategory={handleDrilldownCategory}
        />
      )}

      {activeTab === FinanceViewTab.Transactions && (
        <FinanceTransactionsTab
          transactions={monthTransactions}
          monthlyTotalExpense={monthlySummary.totalExpense}
          selectedMonth={selectedMonth}
          activeMemberId={activeMemberId}
          onChangeMonth={changeMonth}
          onSelectMonth={setSelectedMonth}
          getTransactionCategory={getTransactionCategory}
          onTransactionMutated={refetchTransactions}
          externalCategoryFilter={drilldownCategory}
          onClearExternalCategoryFilter={() => setDrilldownCategory(null)}
        />
      )}

      {activeTab === FinanceViewTab.Budgets && (
        <FinanceBudgetsTab
          selectedMonth={selectedMonth}
          activeMemberId={activeMemberId}
          onChangeMonth={changeMonth}
          currentMonthBudget={currentMonthBudget}
          monthlySummary={monthlySummary}
          monthlyBudgetHistory={monthlyBudgetHistory}
          onSaveMonthlyBudget={handleSaveMonthlyBudget}
          onSelectMonth={setSelectedMonth}
        />
      )}
    </Box>
  );
};
