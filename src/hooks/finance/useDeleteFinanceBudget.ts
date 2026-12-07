import { useCallback } from "react";
import { useDelete } from "@refinedev/core";
import { AppResource } from "@/constants/resources";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";

const DEFAULT_ERROR_MESSAGE = "Không thể xóa ngân sách.";

export interface UseDeleteFinanceBudgetResult {
  deleteFinanceBudget: (
    id: number,
    memberId: number,
  ) => Promise<{ success: boolean; error: string | null }>;
  isLoading: boolean;
  error: string | null;
}

export function useDeleteFinanceBudget(): UseDeleteFinanceBudgetResult {
  const { mutateAsync: deleteMutate, mutation } = useDelete();

  const deleteFinanceBudget = useCallback(
    async (id: number, memberId: number) => {
      try {
        if (!id || id <= 0) {
          return { success: false, error: "Mã ngân sách không hợp lệ." };
        }
        if (!memberId || memberId <= 0) {
          return { success: false, error: "Vui lòng chọn thành viên." };
        }

        await deleteMutate({
          resource: AppResource.FinanceBudgets,
          id,
          meta: {
            queryParams: {
              memberId: String(memberId),
            },
          },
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
    [deleteMutate],
  );

  return {
    deleteFinanceBudget,
    isLoading: mutation.isPending,
    error: mutation.error
      ? getErrorMessage(mutation.error, DEFAULT_ERROR_MESSAGE)
      : null,
  };
}
