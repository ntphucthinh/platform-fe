import { useCallback } from "react";
import { useCreate } from "@refinedev/core";
import { AppResource } from "@/constants/resources";
import type { ICreateFinanceTransactionPayload } from "@/types/pages/finance/finance";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";

const DEFAULT_ERROR_MESSAGE = "Không thể thêm giao dịch mới.";

interface CreateFinanceTransactionResult {
  success: boolean;
  error: string | null;
}

export interface UseCreateFinanceTransactionResult {
  createFinanceTransaction: (
    payload: ICreateFinanceTransactionPayload,
  ) => Promise<CreateFinanceTransactionResult>;
  isLoading: boolean;
  error: string | null;
}

export function useCreateFinanceTransaction(): UseCreateFinanceTransactionResult {
  const { mutateAsync, mutation } = useCreate();

  const createFinanceTransaction = useCallback(
    async (
      payload: ICreateFinanceTransactionPayload,
    ): Promise<CreateFinanceTransactionResult> => {
      try {
        await mutateAsync({
          resource: AppResource.FinanceTransactions,
          values: payload,
          successNotification: false,
          errorNotification: false,
        });

        return {
          success: true,
          error: null,
        };
      } catch (error: unknown) {
        return {
          success: false,
          error: getErrorMessage(error, DEFAULT_ERROR_MESSAGE),
        };
      }
    },
    [mutateAsync],
  );

  return {
    createFinanceTransaction,
    isLoading: mutation.isPending,
    error: mutation.error
      ? getErrorMessage(mutation.error, DEFAULT_ERROR_MESSAGE)
      : null,
  };
}
