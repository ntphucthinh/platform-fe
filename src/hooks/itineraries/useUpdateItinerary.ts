import { useState, useCallback } from "react";
import { useUpdate } from "@refinedev/core";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";
import { AppResource } from "@/constants/resources";
import type { ICreateItineraryInput } from "@/types/pages/itineraries/itinerary";
import { usePrepareItineraryPayload } from "./usePrepareItineraryPayload";

export interface UseUpdateItineraryResult {
  updateItinerary: (
    id: number | string,
    formData: ICreateItineraryInput,
  ) => Promise<{ success: boolean; error: string | null; rawError?: unknown }>;
  isLoading: boolean;
  error: string | null;
}

/**
 * Custom hook to update an existing itinerary using Refine's useUpdate (PUT /itineraries/{itineraryID})
 * and shared cover, daily, and activity image uploader.
 */
export function useUpdateItinerary(): UseUpdateItineraryResult {
  const { preparePayload, isUploading } = usePrepareItineraryPayload();
  const { mutateAsync: updateMutate, mutation } = useUpdate<{
    message: string;
  }>({
    successNotification: false,
    errorNotification: false,
  });
  const [error, setError] = useState<string | null>(null);

  const updateItinerary = useCallback(
    async (id: number | string, formData: ICreateItineraryInput) => {
      setError(null);
      try {
        const numericId = Number(id);
        if (!numericId || isNaN(numericId) || numericId <= 0) {
          const msg = "Mã lịch trình không hợp lệ.";
          setError(msg);
          return { success: false, error: msg };
        }

        const { payload, error: prepError } = await preparePayload(formData, {
          preserveIds: true,
        });

        if (prepError || !payload) {
          setError(prepError);
          return { success: false, error: prepError };
        }

        await updateMutate({
          resource: AppResource.Itinerary,
          id: numericId,
          values: payload,
          successNotification: false,
          errorNotification: false,
        });

        return { success: true, error: null };
      } catch (err: unknown) {
        const message = getErrorMessage(
          err,
          "Lỗi kết nối khi cập nhật lịch trình.",
        );
        setError(message);
        return { success: false, error: message, rawError: err };
      }
    },
    [preparePayload, updateMutate],
  );

  return {
    updateItinerary,
    isLoading: mutation.isPending || isUploading,
    error: error || mutation.error?.message || null,
  };
}
