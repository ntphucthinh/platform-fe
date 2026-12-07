import { useCallback, useMemo } from "react";
import { useCustom } from "@refinedev/core";
import { AppResource } from "@/constants/resources";
import type {
  IFinanceBudgetApiData,
  IMonthlyBudget,
} from "@/types/pages/finance/finance";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";

const DEFAULT_ERROR_MESSAGE = "Không thể tải thông tin ngân sách.";

export interface UseFinanceBudgetOptions {
  month: string;
  memberId: number | null;
}

export interface UseFinanceBudgetResult {
  budget: IMonthlyBudget;
  summary: IFinanceBudgetApiData["summary"];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useFinanceBudget(
  options: UseFinanceBudgetOptions,
): UseFinanceBudgetResult {
  const { month, memberId } = options;

  const enabled = Boolean(month && memberId !== null && memberId > 0);

  const { query, result } = useCustom<IFinanceBudgetApiData>({
    url: AppResource.FinanceBudgets,
    method: "get",
    meta: {
      query: enabled
        ? {
            month,
            memberId: String(memberId),
          }
        : undefined,
    },
    queryOptions: {
      enabled,
    },
  });

  const apiData = useMemo(() => {
    const response = (result?.data ?? query.data?.data) as
      | IFinanceBudgetApiData
      | { data?: IFinanceBudgetApiData }
      | undefined;

    if (!response) return undefined;

    if ("summary" in response || "budget" in response) {
      return response as IFinanceBudgetApiData;
    }

    return response.data;
  }, [result?.data, query.data?.data]);

  const budget = useMemo<IMonthlyBudget>(() => {
    const rawBudget = apiData?.budget;

    return {
      id: rawBudget?.id,
      memberId: rawBudget?.memberId ?? memberId ?? undefined,
      month: apiData?.month || month,
      monthlyLimit: rawBudget?.monthlyLimit ?? 0,
      hasBudget: (rawBudget?.monthlyLimit ?? 0) > 0,
    };
  }, [apiData, memberId, month]);

  const summary = useMemo(
    () => ({
      totalExpense: apiData?.summary?.totalExpense ?? 0,
      totalIncome: apiData?.summary?.totalIncome ?? 0,
    }),
    [apiData],
  );

  const refetchQuery = query.refetch;

  const refetch = useCallback(async () => {
    await refetchQuery();
  }, [refetchQuery]);

  return {
    budget,
    summary,
    isLoading: query.isLoading,
    error: query.error
      ? getErrorMessage(query.error, DEFAULT_ERROR_MESSAGE)
      : null,
    refetch,
  };
}
