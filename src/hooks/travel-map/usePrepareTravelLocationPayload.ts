import { useCallback, useState } from "react";
import { useUploadFile } from "@/hooks/common/useUploadFile";
import type {
  ILocationFormData,
  ILocationPayload,
} from "@/types/pages/travel-map/travelMap";
import { buildTravelLocationPayload } from "@/utils/travelMapUtils";

export function usePrepareTravelLocationPayload() {
  const { uploadFile } = useUploadFile();
  const [isUploading, setIsUploading] = useState(false);

  const preparePayload = useCallback(
    async (
      formData: ILocationFormData,
    ): Promise<{ payload: ILocationPayload | null; error: string | null }> => {
      let uploadedPath: string | undefined;

      if (formData.imageFile) {
        setIsUploading(true);
        try {
          const result = await uploadFile(
            formData.imageFile,
            "travel_location",
          );
          if (result.error) return { payload: null, error: result.error };
          if (result.path) uploadedPath = result.path;
        } finally {
          setIsUploading(false);
        }
      }

      return {
        payload: buildTravelLocationPayload(formData, uploadedPath),
        error: null,
      };
    },
    [uploadFile],
  );

  return { preparePayload, isUploading };
}
