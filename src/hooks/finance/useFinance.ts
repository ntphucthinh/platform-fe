import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import dayjs from "dayjs";
import { FinanceViewTab } from "@/constants/finance";
import { useFinanceMemberSelection } from "@/hooks/selections/useFinanceMemberSelection";
import type { IFinanceMember } from "@/types/pages/finance/finance";

const SELECTED_MEMBER_STORAGE_KEY = "finance_selected_member_id";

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

export function useFinance() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab") as FinanceViewTab | null;
  const activeTab: FinanceViewTab =
    tabParam && Object.values(FinanceViewTab).includes(tabParam)
      ? tabParam
      : FinanceViewTab.Overview;

  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(
    getStoredMemberId,
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    dayjs().format("YYYY-MM"),
  );

  const { data: memberSelections, isLoading: isLoadingMembers } =
    useFinanceMemberSelection();

  const members = useMemo<IFinanceMember[]>(
    () => memberSelections.map((m) => ({ id: m.id, name: m.name })),
    [memberSelections],
  );

  const activeMemberId = useMemo<number | null>(() => {
    if (
      selectedMemberId !== null &&
      members.some((m) => m.id === selectedMemberId)
    ) {
      return selectedMemberId;
    }
    return members[0]?.id ?? null;
  }, [selectedMemberId, members]);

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

  const handleSelectMember = useCallback((id: number) => {
    setSelectedMemberId(id);
    try {
      window.localStorage.setItem(SELECTED_MEMBER_STORAGE_KEY, String(id));
    } catch {
      // Ignore storage errors (e.g., private browsing quota)
    }
  }, []);

  const handleChangeMonth = useCallback((offset: number) => {
    setSelectedMonth((prev) => {
      const current = dayjs(`${prev}-01`);
      return current.isValid()
        ? current.add(offset, "month").format("YYYY-MM")
        : prev;
    });
  }, []);

  const handleNavigateTab = useCallback(
    (tab: FinanceViewTab) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("tab", tab);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return {
    activeTab,
    members,
    activeMember,
    activeMemberId,
    selectedMonth,
    setSelectedMonth,
    handleSelectMember,
    handleChangeMonth,
    handleNavigateTab,
  };
}
