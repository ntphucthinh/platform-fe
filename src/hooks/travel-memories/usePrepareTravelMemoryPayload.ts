import { useCallback, useState } from "react";
import { useUploadFile } from "@/hooks/common/useUploadFile";
import type {
  ICreateTravelMemoryPayload,
  ICreateTravelMemoryPhotoPayload,
  ITravelMemoryFormSubmitData,
  ITravelMemoryPhoto,
  IUpdateTravelMemoryPayload,
  IUpdateTravelMemoryPhotoPayload,
} from "@/types/pages/travel-memories/travelMemory";

type TravelMemoryPayload = ICreateTravelMemoryPayload | IUpdateTravelMemoryPayload;

export function usePrepareTravelMemoryPayload() {
  const { uploadFile, uploadBatch } = useUploadFile();
  const [isUploading, setIsUploading] = useState(false);

  const preparePayload = useCallback(async (
    formData: ITravelMemoryFormSubmitData,
    preserveIds: boolean,
    onProgress?: (completed: number, total: number) => void,
  ): Promise<{ payload: TravelMemoryPayload | null; error: string | null }> => {
    let coverImagePath: string | null = formData.coverImagePath ?? null;
    const filesToUpload: { item: ITravelMemoryPhoto; file: File }[] = [];
    formData.days.forEach((day) => day.photos.forEach((photo) => {
      if (photo.file) filesToUpload.push({ item: photo, file: photo.file });
    }));

    const uploadedMap = new Map<number, string>();
    try {
      if (formData.coverImageFile) {
        setIsUploading(true);
        const coverResult = await uploadFile(formData.coverImageFile, "travel_memories");
        if (coverResult.error) return { payload: null, error: coverResult.error };
        if (coverResult.path) coverImagePath = coverResult.path;
      }
      if (filesToUpload.length > 0) {
        setIsUploading(true);
        const uploadResult = await uploadBatch(filesToUpload, "travel_memories", 3, onProgress);
        if (uploadResult.failed.length > 0) {
          return {
            payload: null,
            error: `Tải ảnh lên máy chủ thất bại: ${uploadResult.failed[0].error}`,
          };
        }
        uploadResult.successful.forEach(({ item, path }) => uploadedMap.set(item.id, path));
      }
    } finally {
      setIsUploading(false);
    }

    const commonFields = {
      locationId: Number(formData.locationId),
      title: formData.title.trim(),
      startDate: formData.startDate,
      endDate: formData.endDate,
      description: formData.description?.trim() || null,
      coverImagePath: coverImagePath || null,
    };

    if (!preserveIds) {
      const payload: ICreateTravelMemoryPayload = {
        ...commonFields,
        days: formData.days.map((day) => {
          const photos: ICreateTravelMemoryPhotoPayload[] = [];
          day.photos.forEach((photo) => {
            const path = photo.file ? uploadedMap.get(photo.id) : photo.imagePath;
            if (path) photos.push({ imagePath: path });
          });
          return {
            date: day.date,
            description: day.description?.trim() || null,
            photos,
          };
        }),
      };
      return { payload, error: null };
    }

    const payload: IUpdateTravelMemoryPayload = {
      ...commonFields,
      days: formData.days.map((day) => {
        const photos: IUpdateTravelMemoryPhotoPayload[] = [];
        day.photos.forEach((photo) => {
          if (photo.file) {
            const path = uploadedMap.get(photo.id);
            if (path) photos.push({ id: null, imagePath: path });
          } else if (photo.imagePath) {
            photos.push({
              id: photo.id > 0 && photo.id < 1_000_000_000 ? photo.id : null,
              imagePath: photo.imagePath,
            });
          }
        });
        return {
          id: day.id && day.id > 0 && day.id < 1_000_000_000 ? day.id : null,
          date: day.date,
          description: day.description?.trim() || null,
          photos,
        };
      }),
    };
    return { payload, error: null };
  }, [uploadBatch, uploadFile]);

  return { preparePayload, isUploading };
}
