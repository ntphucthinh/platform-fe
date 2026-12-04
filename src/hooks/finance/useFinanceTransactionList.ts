import { useCallback, useMemo } from "react";
import { useCustom } from "@refinedev/core";
import { AppResource } from "@/constants/resources";
import type {
  IFinanceTransaction,
  IFinanceTransactionsApiData,
  IFinanceTransactionsApiResponse,
} from "@/types/pages/finance/finance";

export interface UseFinanceTransactionListOptions {
  yearMonth: string;
  memberId: number | null;
  enabled?: boolean;
}

export interface UseFinanceTransactionListResult {
  transactions: IFinanceTransaction[];
  monthlyStats?: IFinanceTransactionsApiData["monthlyStats"];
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

  const apiData = useMemo<IFinanceTransactionsApiData | undefined>(() => {
    const response = (result?.data ?? query.data?.data) as
      | IFinanceTransactionsApiResponse
      | IFinanceTransactionsApiData
      | undefined;

    if (!response) return undefined;

    if ("calendarData" in response) {
      return response;
    }

    return response.data && "calendarData" in response.data
      ? response.data
      : undefined;
  }, [result?.data, query.data?.data]);

  const transactions = useMemo<IFinanceTransaction[]>(() => {
    if (!apiData?.calendarData) return [];

    return Object.entries(apiData.calendarData)
      .flatMap(([date, dayData]) =>
        (dayData?.transactions ?? []).map((tx) => ({
          id: tx.id,
          memberId: memberId ?? undefined,
          type: tx.type,
          amount: tx.amount,
          category: tx.category,
          note: tx.note,
          date,
          createdAt: date,
        })),
      )
      .sort((a, b) => {
        const dateDiff = b.date.localeCompare(a.date);

        return dateDiff !== 0 ? dateDiff : b.id - a.id;
      });
  }, [apiData, memberId]);

  const refetchQuery = query.refetch;

  const refetch = useCallback(async () => {
    await refetchQuery();
  }, [refetchQuery]);

  return {
    transactions,
    monthlyStats: apiData?.monthlyStats,
    isLoading: query.isLoading,
    error: query.error?.message ?? null,
    refetch,
  };
}
