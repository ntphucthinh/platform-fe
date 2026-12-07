import { useCallback } from "react";
import { useUpdate } from "@refinedev/core";
import { AppResource } from "@/constants/resources";
import type { ICreateFinanceTransactionPayload } from "@/types/pages/finance/finance";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";

const DEFAULT_ERROR_MESSAGE = "Không thể cập nhật giao dịch.";

export interface UseUpdateFinanceTransactionResult {
  updateFinanceTransaction: (
    id: number,
    payload: ICreateFinanceTransactionPayload,
  ) => Promise<{ success: boolean; error: string | null }>;
  isLoading: boolean;
  error: string | null;
}

export function useUpdateFinanceTransaction(): UseUpdateFinanceTransactionResult {
  const { mutateAsync: updateMutate, mutation } = useUpdate();

  const updateFinanceTransaction = useCallback(
    async (id: number, payload: ICreateFinanceTransactionPayload) => {
      try {
        if (!id || id <= 0) {
          return { success: false, error: "Mã giao dịch không hợp lệ." };
        }

        await updateMutate({
          resource: AppResource.FinanceTransactions,
          id,
          values: payload,
          successNotification: false,
          errorNotification: false,
        });

        return { success: true, error: null };
      } catch (err: unknown) {
        return {
          success: false,
          error: getErrorMessage(err, DEFAULT_ERROR_MESSAGE),
        };
      }
    },
    [updateMutate],
  );

  return {
    updateFinanceTransaction,
    isLoading: mutation.isPending,
    error: mutation.error
      ? getErrorMessage(mutation.error, DEFAULT_ERROR_MESSAGE)
      : null,
  };
}
