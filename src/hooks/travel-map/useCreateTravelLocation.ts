import { useCreate } from "@refinedev/core";
import { useCallback, useState } from "react";
import { AppResource } from "@/constants/resources";
import { getErrorMessage } from "@/hooks/common/useCustomOpenNotification";
import { usePrepareTravelLocationPayload } from "@/hooks/travel-map/usePrepareTravelLocationPayload";
import type {
  ILocation,
  ILocationFormData,
} from "@/types/pages/travel-map/travelMap";

export interface UseCreateTravelLocationResult {
  createLocation: (formData: ILocationFormData) => Promise<{
    data: ILocation | null;
    error: string | null;
    rawError?: unknown;
  }>;
  isLoading: boolean;
  error: string | null;
}

/**
 * Custom hook for creating a travel location using Refine's useCreate.
 * Automatically handles image uploading to /uploads and auto-fills countryName/name.
 */
export function useCreateTravelLocation(): UseCreateTravelLocationResult {
  const { preparePayload, isUploading } = usePrepareTravelLocationPayload();
  const { mutateAsync: createMutate, mutation } = useCreate<ILocation>({
    successNotification: false,
    errorNotification: false,
  });
  const [error, setError] = useState<string | null>(null);

  const createLocation = useCallback(
    async (formData: ILocationFormData) => {
      setError(null);
      try {
        const { payload, error: preparationError } = await preparePayload(
          formData,
        );
        if (preparationError || !payload) {
          setError(preparationError);
          return { data: null, error: preparationError };
        }

        const response = await createMutate({
          resource: AppResource.TravelLocation,
          values: payload,
          successNotification: false,
          errorNotification: false,
        });

        const createdItem = response.data || null;
        return { data: createdItem, error: null };
      } catch (err: unknown) {
        const message = getErrorMessage(
          err,
          "Lỗi kết nối khi tạo mới địa điểm.",
        );
        setError(message);
        return { data: null, error: message, rawError: err };
      }
    },
    [createMutate, preparePayload],
  );

  return {
    createLocation,
    isLoading: mutation.isPending || isUploading,
    error: error || mutation.error?.message || null,
  };
}
