import { useState, useCallback } from "react";
import { useCreate } from "@refinedev/core";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";
import { AppResource } from "@/constants/resources";
import type { ICreateItineraryInput } from "@/types/pages/itineraries/itinerary";
import { usePrepareItineraryPayload } from "./usePrepareItineraryPayload";

export interface UseCreateItineraryResult {
  createItinerary: (
    formData: ICreateItineraryInput,
  ) => Promise<{ success: boolean; error: string | null; rawError?: unknown }>;
  isLoading: boolean;
  error: string | null;
}

/**
 * Custom hook to create a new itinerary using Refine's useCreate (POST /itineraries)
 * and shared cover, daily, and activity image uploader.
 */
export function useCreateItinerary(): UseCreateItineraryResult {
  const { preparePayload, isUploading } = usePrepareItineraryPayload();
  const { mutateAsync: createMutate, mutation } = useCreate<{
    message: string;
  }>({
    successNotification: false,
    errorNotification: false,
  });
  const [error, setError] = useState<string | null>(null);

  const createItinerary = useCallback(
    async (formData: ICreateItineraryInput) => {
      setError(null);
      try {
        const { payload, error: prepError } = await preparePayload(formData, {
          preserveIds: false,
        });

        if (prepError || !payload) {
          setError(prepError);
          return { success: false, error: prepError };
        }

        await createMutate({
          resource: AppResource.Itinerary,
          values: payload,
          successNotification: false,
          errorNotification: false,
        });

        return { success: true, error: null };
      } catch (err: unknown) {
        const message = getErrorMessage(
          err,
          "Lỗi kết nối khi tạo lịch trình mới.",
        );
        setError(message);
        return { success: false, error: message, rawError: err };
      }
    },
    [createMutate, preparePayload],
  );

  return {
    createItinerary,
    isLoading: mutation.isPending || isUploading,
    error: error || mutation.error?.message || null,
  };
}
