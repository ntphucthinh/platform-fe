import { useState, useCallback } from "react";
import { useCreate } from "@refinedev/core";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";
import { AppResource } from "@/constants/resources";
import type { IHomestayFormData } from "@/types/pages/homestay/homestay";
import { usePrepareHomestayPayload } from "./usePrepareHomestayPayload";

export interface UseCreateHomestayResult {
  createHomestay: (
    formData: IHomestayFormData,
    onProgress?: (completed: number, total: number) => void,
  ) => Promise<{
    error: string | null;
    rawError?: unknown;
  }>;
  isLoading: boolean;
  error: string | null;
}

/**
 * Custom hook to create a new homestay using Refine's useCreate and shared media uploader.
 */
export function useCreateHomestay(): UseCreateHomestayResult {
  const { preparePayload, isUploading } = usePrepareHomestayPayload();
  const { mutateAsync: createMutate, mutation } = useCreate<{ message: string }>({
    successNotification: false,
    errorNotification: false,
  });
  const [error, setError] = useState<string | null>(null);

  const createHomestay = useCallback(
    async (
      formData: IHomestayFormData,
      onProgress?: (completed: number, total: number) => void,
    ) => {
      setError(null);
      try {
        const { payload, error: prepError } = await preparePayload(formData, {
          preserveIds: false,
          uploadErrorPrefix: "Tải ảnh lên máy chủ thất bại",
          onProgress,
        });

        if (prepError || !payload) {
          setError(prepError);
          return { error: prepError };
        }

        await createMutate({
          resource: AppResource.Homestay,
          values: payload,
          successNotification: false,
          errorNotification: false,
        });

        return { error: null };
      } catch (err: unknown) {
        const message = getErrorMessage(err, "Lỗi khi tạo homestay.");
        setError(message);
        return { error: message, rawError: err };
      }
    },
    [preparePayload, createMutate],
  );

  return {
    createHomestay,
    isLoading: isUploading || mutation.isPending,
    error: error || mutation.error?.message || null,
  };
}
