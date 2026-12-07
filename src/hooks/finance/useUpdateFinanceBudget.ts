import { useCallback } from "react";
import { useUpdate } from "@refinedev/core";
import { AppResource } from "@/constants/resources";
import type { IUpdateFinanceBudgetPayload } from "@/types/pages/finance/finance";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";

const DEFAULT_ERROR_MESSAGE = "Không thể cập nhật ngân sách.";

export interface UseUpdateFinanceBudgetResult {
  updateFinanceBudget: (
    id: number,
    payload: IUpdateFinanceBudgetPayload,
  ) => Promise<{ success: boolean; error: string | null }>;
  isLoading: boolean;
  error: string | null;
}

export function useUpdateFinanceBudget(): UseUpdateFinanceBudgetResult {
  const { mutateAsync: updateMutate, mutation } = useUpdate();

  const updateFinanceBudget = useCallback(
    async (id: number, payload: IUpdateFinanceBudgetPayload) => {
      try {
        if (!id || id <= 0) {
          return { success: false, error: "Mã ngân sách không hợp lệ." };
        }

        await updateMutate({
          resource: AppResource.FinanceBudgets,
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
    updateFinanceBudget,
    isLoading: mutation.isPending,
    error: mutation.error
      ? getErrorMessage(mutation.error, DEFAULT_ERROR_MESSAGE)
      : null,
  };
}
