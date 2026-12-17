import { useState, useCallback } from "react";
import { AppResource } from "@/constants/resources";
import { useUploadFile } from "@/hooks/common/useUploadFile";
import type {
  IHomestayFormData,
  IHomestayMutationPayload,
} from "@/types/pages/homestay/homestay";
import {
  validateHomestayRoomsBeforeMutation,
  collectHomestayFilesToUpload,
  buildHomestayMutationPayload,
} from "@/utils/homestayUtils";

export interface PrepareHomestayPayloadOptions {
  preserveIds: boolean;
  uploadErrorPrefix: string;
  onProgress?: (completed: number, total: number) => void;
}

export function usePrepareHomestayPayload() {
  const { uploadBatch } = useUploadFile();
  const [isUploading, setIsUploading] = useState(false);

  const preparePayload = useCallback(
    async (
      formData: IHomestayFormData,
      {
        preserveIds,
        uploadErrorPrefix,
        onProgress,
      }: PrepareHomestayPayloadOptions,
    ): Promise<{
      payload: IHomestayMutationPayload | null;
      error: string | null;
    }> => {
      const rooms = formData.rooms || [];
      const validationError = validateHomestayRoomsBeforeMutation(rooms);
      if (validationError) {
        return { payload: null, error: validationError };
      }

      const allFilesToUpload = collectHomestayFilesToUpload(rooms);
      const uploadedMap = new Map<string, string>();

      if (allFilesToUpload.length > 0) {
        setIsUploading(true);
        try {
          const uploadResult = await uploadBatch(
            allFilesToUpload,
            AppResource.Homestay,
            3,
            onProgress,
          );

          if (uploadResult.failed.length > 0) {
            return {
              payload: null,
              error: `${uploadErrorPrefix}: ${uploadResult.failed[0].error}`,
            };
          }

          uploadResult.successful.forEach(({ item, path }) => {
            uploadedMap.set(item.id, path);
          });
        } finally {
          setIsUploading(false);
        }
      }

      const hasMissingImagePath = rooms.some((room) =>
        (room.imageItems ?? []).some(
          (image) => !uploadedMap.get(image.id) && !image.imagePath,
        ),
      );
      if (hasMissingImagePath) {
        return {
          payload: null,
          error: "Có ảnh chưa có đường dẫn lưu trữ. Vui lòng tải ảnh lên lại.",
        };
      }

      const payload = buildHomestayMutationPayload(
        formData,
        uploadedMap,
        preserveIds,
      );

      return { payload, error: null };
    },
    [uploadBatch],
  );

  return {
    preparePayload,
    isUploading,
  };
}
