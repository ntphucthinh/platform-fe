import React from "react";
import { Box, ButtonBase } from "@mui/material";
import DashboardCustomizeOutlinedIcon from "@mui/icons-material/DashboardCustomizeOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import TrackChangesOutlinedIcon from "@mui/icons-material/TrackChangesOutlined";
import { FinanceViewTab } from "@/constants/finance";
import { FinanceMemberSwitcher } from "@/components/pages/finance/common/financeMemberSwitcher";
import type { IFinanceMemberSelectionItem } from "@/hooks/selections/useFinanceMemberSelection";

export interface FinanceHeaderTabsProps {
  activeTab: FinanceViewTab;
  onNavigateTab: (tab: FinanceViewTab) => void;
  members: IFinanceMemberSelectionItem[];
  activeMember: IFinanceMemberSelectionItem;
  onSelectMember: (id: number) => void;
}

const NAV_TABS: {
  id: FinanceViewTab;
  label: string;
  icon: React.ReactNode;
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

export const FinanceHeaderTabs: React.FC<FinanceHeaderTabsProps> = ({
  activeTab,
  onNavigateTab,
  members,
  activeMember,
  onSelectMember,
}) => {
  return (
    <Box
      sx={{
        position: "sticky",
        top: { xs: 50, sm: 56 },
        zIndex: (theme) => theme.zIndex.appBar - 1,
        bgcolor: "surface.subtle",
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
          display: { xs: "grid", sm: "flex" },
          gridTemplateColumns: { xs: "repeat(3, minmax(0, 1fr))", sm: "none" },
          alignItems: "center",
          gap: { xs: 0.5, sm: 3.5 },
          overflowX: "auto",
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
          px: 0.5,
          flex: 1,
          minWidth: 0,
        }}
      >
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <ButtonBase
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onNavigateTab(tab.id)}
              sx={{
                position: "relative",
                display: "inline-flex",
                flexDirection: { xs: "column", sm: "row" },
                minWidth: 0,
                alignItems: "center",
                gap: { xs: 0.75, sm: 1 },
                height: { xs: 68, sm: 44 },
                px: { xs: 0.75, sm: 1.25 },
                mb: "-1px",
                color: isActive ? "primary.main" : "text.secondary",
                fontSize: { xs: "13px", sm: "14px" },
                fontWeight: 600,
                whiteSpace: { xs: "normal", sm: "nowrap" },
                lineHeight: 1.3,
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
          onSelectMember={onSelectMember}
        />
      </Box>
    </Box>
  );
};
