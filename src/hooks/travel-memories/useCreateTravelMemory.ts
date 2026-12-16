import { useCallback, useState } from "react";
import { useCreate } from "@refinedev/core";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";
import { AppResource } from "@/constants/resources";
import { usePrepareTravelMemoryPayload } from "@/hooks/travel-memories/usePrepareTravelMemoryPayload";
import type { ITravelMemoryFormSubmitData } from "@/types/pages/travel-memories/travelMemory";

export interface UseCreateTravelMemoryResult {
  createTravelMemory: (
    formData: ITravelMemoryFormSubmitData,
    onProgress?: (completed: number, total: number) => void,
  ) => Promise<{ success: boolean; error: string | null; rawError?: unknown }>;
  isLoading: boolean;
  error: string | null;
}

export function useCreateTravelMemory(): UseCreateTravelMemoryResult {
  const { preparePayload, isUploading } = usePrepareTravelMemoryPayload();
  const { mutateAsync, mutation } = useCreate<{ message: string }>({
    successNotification: false,
    errorNotification: false,
  });
  const [error, setError] = useState<string | null>(null);

  const createTravelMemory = useCallback(async (
    formData: ITravelMemoryFormSubmitData,
    onProgress?: (completed: number, total: number) => void,
  ) => {
    setError(null);
    try {
      if (!formData.locationId || Number(formData.locationId) <= 0) {
        const message = "Vui lòng chọn địa điểm du lịch hợp lệ.";
        setError(message);
        return { success: false, error: message };
      }

      const { payload, error: payloadError } = await preparePayload(formData, false, onProgress);
      if (payloadError || !payload) {
        setError(payloadError);
        return { success: false, error: payloadError };
      }
      await mutateAsync({
        resource: AppResource.TravelMemory,
        values: payload,
        successNotification: false,
        errorNotification: false,
      });
      return { success: true, error: null };
    } catch (err: unknown) {
      const message = getErrorMessage(err, "Lỗi kết nối khi tạo mới kỷ niệm chuyến đi.");
      setError(message);
      return { success: false, error: message, rawError: err };
    }
  }, [mutateAsync, preparePayload]);

  return { createTravelMemory, isLoading: mutation.isPending || isUploading, error: error || mutation.error?.message || null };
}
