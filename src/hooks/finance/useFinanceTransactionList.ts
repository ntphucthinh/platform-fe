import { useCallback, useMemo } from "react";
import { useCustom } from "@refinedev/core";
import { AppResource } from "@/constants/resources";
import type {
  IFinanceTransaction,
  IFinanceTransactionsApiResponse,
} from "@/types/pages/finance/finance";

export interface UseFinanceTransactionListOptions {
  yearMonth: string;
  memberId: number | null;
  enabled?: boolean;
}

export interface UseFinanceTransactionListResult {
  transactions: IFinanceTransaction[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useFinanceTransactionList(
  options: UseFinanceTransactionListOptions,
): UseFinanceTransactionListResult {
  const { yearMonth, memberId, enabled: isEnabled = true } = options;

  const enabled = Boolean(isEnabled && yearMonth && memberId !== null);

  const { query, result } = useCustom<IFinanceTransactionsApiResponse>({
    url: AppResource.FinanceTransactions,
    method: "get",
    meta: {
      query: enabled
        ? {
            yearMonth,
            memberId: String(memberId),
          }
        : undefined,
    },
    queryOptions: {
      enabled,
    },
  });

  const apiData = result?.data?.data;

  const transactions = useMemo<IFinanceTransaction[]>(() => {
    if (!apiData?.calendarData) return [];

    return Object.entries(apiData.calendarData)
      .flatMap(([date, dayData]) =>
        (dayData?.transactions ?? []).map((tx) => ({
          ...tx,
          date,
        })),
      )
      .sort((a, b) => {
        const dateDiff = b.date.localeCompare(a.date);

        return dateDiff !== 0 ? dateDiff : b.id - a.id;
      });
  }, [apiData]);

  const refetchQuery = query.refetch;

  const refetch = useCallback(async () => {
    await refetchQuery();
  }, [refetchQuery]);

  return {
    transactions,
    isLoading: query.isLoading,
    error: query.error?.message ?? null,
    refetch,
  };
}
