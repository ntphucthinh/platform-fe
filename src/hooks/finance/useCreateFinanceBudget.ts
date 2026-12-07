import { useCallback } from "react";
import { useCreate } from "@refinedev/core";
import { AppResource } from "@/constants/resources";
import type { ICreateFinanceBudgetPayload } from "@/types/pages/finance/finance";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";

const DEFAULT_ERROR_MESSAGE = "Không thể thêm ngân sách mới.";

export interface UseCreateFinanceBudgetResult {
  createFinanceBudget: (
    payload: ICreateFinanceBudgetPayload,
  ) => Promise<{ success: boolean; error: string | null }>;
  isLoading: boolean;
  error: string | null;
}

export function useCreateFinanceBudget(): UseCreateFinanceBudgetResult {
  const { mutateAsync, mutation } = useCreate();

  const createFinanceBudget = useCallback(
    async (payload: ICreateFinanceBudgetPayload) => {
      try {
        await mutateAsync({
          resource: AppResource.FinanceBudgets,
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
    createFinanceBudget,
    isLoading: mutation.isPending,
    error: mutation.error
      ? getErrorMessage(mutation.error, DEFAULT_ERROR_MESSAGE)
      : null,
  };
}
