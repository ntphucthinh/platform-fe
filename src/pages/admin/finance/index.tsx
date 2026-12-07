import React from "react";
import { Box } from "@mui/material";
import { HeaderTitle } from "@/components/ui/header/headerTitle";
import { FinanceViewTab } from "@/constants/finance";
import { useFinance } from "@/hooks/finance/useFinance";
import { FinanceHeaderTabs } from "@/components/pages/finance/common/financeHeaderTabs";
import { FinanceOverviewTab } from "@/components/pages/finance/overview/financeOverviewTab";
import { FinanceTransactionsTab } from "@/components/pages/finance/transaction/financeTransactionsTab";
import { FinanceBudgetsTab } from "@/components/pages/finance/budget/financeBudgetsTab";

export const FinancePage: React.FC = () => {
  const {
    activeTab,
    members,
    activeMember,
    activeMemberId,
    selectedMonth,
    setSelectedMonth,
    handleSelectMember,
    handleChangeMonth,
    handleNavigateTab,
  } = useFinance();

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

      {/* 1. Sticky Navigation Tabs & Member Switcher */}
      <FinanceHeaderTabs
        activeTab={activeTab}
        onNavigateTab={handleNavigateTab}
        members={members}
        activeMember={activeMember}
        onSelectMember={handleSelectMember}
      />

      {/* 2. Active Workspace Tab */}
      {activeTab === FinanceViewTab.Overview && (
        <FinanceOverviewTab
          selectedMonth={selectedMonth}
          activeMemberId={activeMemberId}
          onChangeMonth={handleChangeMonth}
          onSelectMonth={setSelectedMonth}
          onNavigateTab={handleNavigateTab}
        />
      )}

      {activeTab === FinanceViewTab.Transactions && (
        <FinanceTransactionsTab
          selectedMonth={selectedMonth}
          activeMemberId={activeMemberId}
          onChangeMonth={handleChangeMonth}
          onSelectMonth={setSelectedMonth}
        />
      )}

      {activeTab === FinanceViewTab.Budgets && (
        <FinanceBudgetsTab
          selectedMonth={selectedMonth}
          activeMemberId={activeMemberId}
          onChangeMonth={handleChangeMonth}
          onSelectMonth={setSelectedMonth}
        />
      )}
    </Box>
  );
};
