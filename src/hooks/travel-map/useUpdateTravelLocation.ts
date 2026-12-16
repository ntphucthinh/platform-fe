import { useUpdate } from "@refinedev/core";
import { useCallback, useState } from "react";
import { AppResource } from "@/constants/resources";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";
import { usePrepareTravelLocationPayload } from "@/hooks/travel-map/usePrepareTravelLocationPayload";
import type {
  ILocation,
  ILocationFormData,
} from "@/types/pages/travel-map/travelMap";

export interface UseUpdateTravelLocationResult {
  updateLocation: (
    id: number,
    formData: ILocationFormData,
  ) => Promise<{
    data: ILocation | null;
    error: string | null;
    rawError?: unknown;
  }>;
  isLoading: boolean;
  error: string | null;
}

/**
 * Custom hook for updating an existing travel location using Refine's useUpdate.
 * Automatically handles image uploading to /uploads and auto-fills countryName/name.
 */
export function useUpdateTravelLocation(): UseUpdateTravelLocationResult {
  const { preparePayload, isUploading } = usePrepareTravelLocationPayload();
  const { mutateAsync: updateMutate, mutation } = useUpdate<ILocation>({
    successNotification: false,
    errorNotification: false,
  });
  const [error, setError] = useState<string | null>(null);

  const updateLocation = useCallback(
    async (id: number, formData: ILocationFormData) => {
      setError(null);
      try {
        const { payload, error: preparationError } = await preparePayload(
          formData,
        );
        if (preparationError || !payload) {
          setError(preparationError);
          return { data: null, error: preparationError };
        }

        const response = await updateMutate({
          resource: AppResource.TravelLocation,
          id,
          values: payload,
          successNotification: false,
          errorNotification: false,
        });

        const updatedItem = response.data || null;
        return { data: updatedItem, error: null };
      } catch (err: unknown) {
        const message = getErrorMessage(
          err,
          "Lỗi kết nối khi cập nhật địa điểm.",
        );
        setError(message);
        return { data: null, error: message, rawError: err };
      }
    },
    [updateMutate, preparePayload],
  );

  return {
    updateLocation,
    isLoading: mutation.isPending || isUploading,
    error: error || mutation.error?.message || null,
  };
}
