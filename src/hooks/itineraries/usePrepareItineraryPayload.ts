import { useState, useCallback } from "react";
import { useUploadFile } from "@/hooks/common/useUploadFile";
import type {
  ICreateItineraryInput,
  IItineraryMutationPayload,
} from "@/types/pages/itineraries/itinerary";
import { buildItineraryMutationPayload } from "@/utils/itineraryFormUtils";

export interface PrepareItineraryPayloadOptions {
  preserveIds: boolean;
}

export function usePrepareItineraryPayload() {
  const { uploadFile, uploadBatch } = useUploadFile();
  const [isUploading, setIsUploading] = useState(false);

  const preparePayload = useCallback(
    async (
      formData: ICreateItineraryInput,
      { preserveIds }: PrepareItineraryPayloadOptions,
    ): Promise<{
      payload: IItineraryMutationPayload | null;
      error: string | null;
    }> => {
      if (!formData.title?.trim()) {
        return { payload: null, error: "Vui lòng nhập tên lịch trình." };
      }

      let coverImagePath: string | null = formData.coverImagePath ?? null;
      const uploadedDayImages = new Map<number, string>();
      const uploadedActImages = new Map<string, string>();

      try {
        // 1. Upload Cover Image if a new file was selected (folder: "itineraries")
        if (formData.coverImageFile) {
          setIsUploading(true);
          const uploadRes = await uploadFile(
            formData.coverImageFile,
            "itineraries",
          );
          if (uploadRes.error) {
            return { payload: null, error: uploadRes.error };
          }
          if (uploadRes.path) {
            coverImagePath = uploadRes.path;
          }
        }

        // 2. Collect and upload any new day cover images (folder: "itineraries/days")
        const dayFilesToUpload: { item: number; file: File }[] = [];
        (formData.days || []).forEach((day, dIdx) => {
          if (day.imageFile) {
            dayFilesToUpload.push({ item: dIdx, file: day.imageFile });
          }
        });

        if (dayFilesToUpload.length > 0) {
          setIsUploading(true);
          const dayBatchRes = await uploadBatch(
            dayFilesToUpload,
            "itineraries/days",
            3,
          );

          if (dayBatchRes.failed.length > 0) {
            return {
              payload: null,
              error: `Tải ảnh ngày lên máy chủ thất bại: ${dayBatchRes.failed[0].error}`,
            };
          }

          dayBatchRes.successful.forEach(({ item, path }) => {
            uploadedDayImages.set(item, path);
          });
        }

        // 3. Collect and upload any new activity images (folder: "itineraries/activities")
        const actFilesToUpload: { item: string; file: File }[] = [];
        (formData.days || []).forEach((day, dIdx) => {
          (day.activities || []).forEach((act, aIdx) => {
            if (act.imageFile) {
              actFilesToUpload.push({
                item: `${dIdx}_${aIdx}`,
                file: act.imageFile,
              });
            }
          });
        });

        if (actFilesToUpload.length > 0) {
          setIsUploading(true);
          const actBatchRes = await uploadBatch(
            actFilesToUpload,
            "itineraries/activities",
            3,
          );

          if (actBatchRes.failed.length > 0) {
            return {
              payload: null,
              error: `Tải ảnh hoạt động lên máy chủ thất bại: ${actBatchRes.failed[0].error}`,
            };
          }

          actBatchRes.successful.forEach(({ item, path }) => {
            uploadedActImages.set(item, path);
          });
        }
      } finally {
        setIsUploading(false);
      }

      const payload = buildItineraryMutationPayload(formData, {
        coverImagePath,
        uploadedDayImages,
        uploadedActImages,
        preserveIds,
      });

      return { payload, error: null };
    },
    [uploadBatch, uploadFile],
  );

  return {
    preparePayload,
    isUploading,
  };
}
