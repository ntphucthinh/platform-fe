import { useState, useCallback } from "react";
import { useUpdate } from "@refinedev/core";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";
import { AppResource } from "@/constants/resources";
import type {
  IHomestayFormData,
  IHomestayItem,
  DbHomestay,
} from "@/types/pages/homestay/homestay";
import { mapDbHomestayToItem } from "@/utils/homestayUtils";
import { usePrepareHomestayPayload } from "./usePrepareHomestayPayload";

export interface UseUpdateHomestayResult {
  updateHomestay: (
    id: number,
    formData: IHomestayFormData,
    onProgress?: (completed: number, total: number) => void,
  ) => Promise<{
    data: IHomestayItem | null;
    error: string | null;
    rawError?: unknown;
  }>;
  isLoading: boolean;
  error: string | null;
}

/**
 * Custom hook to update an existing homestay using Refine's useUpdate and shared media uploader.
 */
export function useUpdateHomestay(): UseUpdateHomestayResult {
  const { preparePayload, isUploading } = usePrepareHomestayPayload();
  const { mutateAsync: updateMutate, mutation } = useUpdate<DbHomestay>({
    successNotification: false,
    errorNotification: false,
  });
  const [error, setError] = useState<string | null>(null);

  const updateHomestay = useCallback(
    async (
      id: number,
      formData: IHomestayFormData,
      onProgress?: (completed: number, total: number) => void,
    ) => {
      setError(null);
      try {
        const { payload, error: prepError } = await preparePayload(formData, {
          preserveIds: true,
          uploadErrorPrefix: "Tải ảnh mới lên máy chủ thất bại",
          onProgress,
        });

        if (prepError || !payload) {
          setError(prepError);
          return { data: null, error: prepError };
        }

        const response = await updateMutate({
          resource: AppResource.Homestay,
          id,
          values: payload,
          successNotification: false,
          errorNotification: false,
        });

        const updatedItem = response.data
          ? mapDbHomestayToItem(response.data)
          : null;

        return { data: updatedItem, error: null };
      } catch (err: unknown) {
        const message = getErrorMessage(err, "Lỗi khi cập nhật homestay.");
        setError(message);
        return { data: null, error: message, rawError: err };
      }
    },
    [preparePayload, updateMutate],
  );

  return {
    updateHomestay,
    isLoading: isUploading || mutation.isPending,
    error: error || mutation.error?.message || null,
  };
}
