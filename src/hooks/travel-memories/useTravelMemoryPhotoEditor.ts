import { useCallback, useEffect, useRef, useState } from "react";
import type {
  UseFormClearErrors,
  UseFormSetError,
  UseFormSetValue,
} from "react-hook-form";
import type {
  IRemovedDatePhotoSummary,
  ITravelMemoryFormData,
  ITravelMemoryPhoto,
} from "@/types/pages/travel-memories/travelMemory";
import {
  findRemovedDatesWithPhotos,
  generateCalendarDateRange,
  validateDateRange,
} from "@/utils/travelMemoryUtils";

type PhotoMap = Record<string, ITravelMemoryPhoto[]>;
type DescriptionMap = Record<string, string>;
type LightboxState = {
  open: boolean;
  photos: ITravelMemoryPhoto[];
  currentIndex: number;
  dateLabel?: string;
};

interface UseTravelMemoryPhotoEditorOptions {
  coverImage: string;
  photosByDate: PhotoMap;
  setPhotosByDate: React.Dispatch<React.SetStateAction<PhotoMap>>;
  setDescriptionsByDate: React.Dispatch<React.SetStateAction<DescriptionMap>>;
  setValue: UseFormSetValue<ITravelMemoryFormData>;
  setError: UseFormSetError<ITravelMemoryFormData>;
  clearErrors: UseFormClearErrors<ITravelMemoryFormData>;
}

export function useTravelMemoryPhotoEditor({
  coverImage,
  photosByDate,
  setPhotosByDate,
  setDescriptionsByDate,
  setValue,
  setError,
  clearErrors,
}: UseTravelMemoryPhotoEditorOptions) {
  const createdObjectUrlsRef = useRef<Set<string>>(new Set());
  const coverInputRef = useRef<HTMLInputElement>(null);
  const dayInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [selectedPhotoIdsByDate, setSelectedPhotoIdsByDate] = useState<Record<string, number[]>>({});
  const [undoBuffer, setUndoBuffer] = useState<{ date: string; photos: ITravelMemoryPhoto[] } | null>(null);
  const [showUndoSnackbar, setShowUndoSnackbar] = useState(false);
  const [pendingDateChange, setPendingDateChange] = useState<{ newStartDate: string; newEndDate: string } | null>(null);
  const [removedDatesWarning, setRemovedDatesWarning] = useState<IRemovedDatePhotoSummary[]>([]);
  const [lightboxState, setLightboxState] = useState<LightboxState>({ open: false, photos: [], currentIndex: 0 });
  const [collapsedDays, setCollapsedDays] = useState<Record<string, boolean>>({});
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);

  const registerObjectUrl = useCallback((url: string) => {
    createdObjectUrlsRef.current.add(url);
    return url;
  }, []);

  const revokeObjectUrl = useCallback((url: string) => {
    if (!url || !url.startsWith("blob:")) return;
    try {
      URL.revokeObjectURL(url);
      createdObjectUrlsRef.current.delete(url);
    } catch {
      // Ignore revoke errors.
    }
  }, []);

  useEffect(() => {
    const urls = createdObjectUrlsRef.current;
    return () => {
      urls.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore revoke errors.
        }
      });
      urls.clear();
    };
  }, []);

  const toggleDayCollapse = useCallback((date: string) => {
    setCollapsedDays((prev) => ({ ...prev, [date]: !prev[date] }));
  }, []);

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("coverImage", {
        type: "manual",
        message: "Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WebP).",
      });
      return;
    }
    revokeObjectUrl(coverImage);
    setValue("coverImage", registerObjectUrl(URL.createObjectURL(file)), { shouldDirty: true });
    setValue("coverImageFile", file, { shouldDirty: true });
    setValue("coverImagePath", null, { shouldDirty: true });
    clearErrors("coverImage");
    if (coverInputRef.current) coverInputRef.current.value = "";
  };

  const handleRemoveCover = () => {
    revokeObjectUrl(coverImage);
    setValue("coverImage", "", { shouldDirty: true });
    setValue("coverImageFile", null, { shouldDirty: true });
    setValue("coverImagePath", null, { shouldDirty: true });
    if (coverInputRef.current) coverInputRef.current.value = "";
  };

  const handleDateChangeAttempt = (newStart: string, newEnd: string) => {
    const validation = validateDateRange(newStart, newEnd);
    if (!validation.isValid) {
      setValue("startDate", newStart, { shouldDirty: true });
      setValue("endDate", newEnd, { shouldDirty: true });
      if (newStart) clearErrors("startDate");
      if (newEnd) clearErrors("endDate");
      if (newStart && newEnd && validation.error) {
        setError("endDate", { type: "manual", message: validation.error });
      }
      return;
    }
    clearErrors(["startDate", "endDate"]);
    const affectedDates = findRemovedDatesWithPhotos(
      photosByDate,
      generateCalendarDateRange(newStart, newEnd),
    );
    if (affectedDates.length > 0) {
      setPendingDateChange({ newStartDate: newStart, newEndDate: newEnd });
      setRemovedDatesWarning(affectedDates);
      return;
    }
    setValue("startDate", newStart, { shouldDirty: true, shouldValidate: true });
    setValue("endDate", newEnd, { shouldDirty: true, shouldValidate: true });
  };

  const handleConfirmDateChange = () => {
    if (!pendingDateChange) return;
    const { newStartDate, newEndDate } = pendingDateChange;
    const newDateSet = new Set(generateCalendarDateRange(newStartDate, newEndDate));
    setPhotosByDate((prev) => {
      const updated: PhotoMap = {};
      Object.entries(prev).forEach(([date, photos]) => {
        if (newDateSet.has(date)) updated[date] = photos;
        else photos.forEach((photo) => revokeObjectUrl(photo.imageUrl || ""));
      });
      return updated;
    });
    setDescriptionsByDate((prev) => Object.fromEntries(
      Object.entries(prev).filter(([date]) => newDateSet.has(date)),
    ));
    setValue("startDate", newStartDate, { shouldDirty: true, shouldValidate: true });
    setValue("endDate", newEndDate, { shouldDirty: true, shouldValidate: true });
    setPendingDateChange(null);
    setRemovedDatesWarning([]);
  };

  const handleCancelDateChange = () => {
    setPendingDateChange(null);
    setRemovedDatesWarning([]);
  };

  const processImageFiles = useCallback((date: string, files: File[]) => {
    const newPhotos: ITravelMemoryPhoto[] = files
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => ({
        id: Date.now() + Math.floor(Math.random() * 10000),
        imageUrl: registerObjectUrl(URL.createObjectURL(file)),
        fileName: file.name,
        fileSize: file.size,
        file,
        caption: "",
      }));
    if (newPhotos.length) {
      setPhotosByDate((prev) => ({ ...prev, [date]: [...(prev[date] || []), ...newPhotos] }));
      setCollapsedDays((prev) => ({ ...prev, [date]: false }));
    }
  }, [registerObjectUrl, setPhotosByDate]);

  const handleDayFilesChange = (date: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    processImageFiles(date, Array.from(files));
    const inputElement = dayInputRefs.current[date];
    if (inputElement) inputElement.value = "";
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, date: string) => {
    e.preventDefault(); e.stopPropagation(); setDragOverDate(date);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); e.stopPropagation();
    if (e.currentTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setDragOverDate(null);
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, date: string) => {
    e.preventDefault(); e.stopPropagation(); setDragOverDate(null);
    processImageFiles(date, Array.from(e.dataTransfer.files));
  };

  const handleTogglePhotoSelect = (date: string, photoId: number) => {
    setSelectedPhotoIdsByDate((prev) => {
      const current = prev[date] || [];
      return { ...prev, [date]: current.includes(photoId) ? current.filter((id) => id !== photoId) : [...current, photoId] };
    });
  };
  const handleSelectAllPhotos = (date: string) => {
    const currentPhotos = photosByDate[date] || [];
    const currentSelected = selectedPhotoIdsByDate[date] || [];
    setSelectedPhotoIdsByDate((prev) => ({
      ...prev,
      [date]: currentSelected.length === currentPhotos.length ? [] : currentPhotos.map((photo) => photo.id),
    }));
  };
  const handleDeleteSelectedPhotos = (date: string) => {
    const selected = selectedPhotoIdsByDate[date] || [];
    if (!selected.length) return;
    const currentPhotos = photosByDate[date] || [];
    setUndoBuffer({ date, photos: currentPhotos.filter((photo) => selected.includes(photo.id)) });
    setShowUndoSnackbar(true);
    setPhotosByDate((prev) => ({ ...prev, [date]: currentPhotos.filter((photo) => !selected.includes(photo.id)) }));
    setSelectedPhotoIdsByDate((prev) => ({ ...prev, [date]: [] }));
  };
  const handleRemovePhoto = (date: string, photoId: number) => {
    const photo = (photosByDate[date] || []).find((item) => item.id === photoId);
    if (photo) { setUndoBuffer({ date, photos: [photo] }); setShowUndoSnackbar(true); }
    setPhotosByDate((prev) => ({ ...prev, [date]: (prev[date] || []).filter((item) => item.id !== photoId) }));
    setSelectedPhotoIdsByDate((prev) => ({ ...prev, [date]: (prev[date] || []).filter((id) => id !== photoId) }));
  };
  const handleUndoDelete = () => {
    if (!undoBuffer) return;
    setPhotosByDate((prev) => ({ ...prev, [undoBuffer.date]: [...(prev[undoBuffer.date] || []), ...undoBuffer.photos] }));
    setUndoBuffer(null);
    setShowUndoSnackbar(false);
  };

  return {
    coverInputRef, dayInputRefs, selectedPhotoIdsByDate, undoBuffer,
    showUndoSnackbar, setShowUndoSnackbar, pendingDateChange, removedDatesWarning,
    lightboxState, setLightboxState, collapsedDays, setCollapsedDays,
    dragOverDate, handleCoverFileChange, handleRemoveCover, handleDateChangeAttempt,
    handleConfirmDateChange, handleCancelDateChange, toggleDayCollapse,
    handleDayFilesChange, handleDragOver, handleDragLeave, handleDrop,
    handleTogglePhotoSelect, handleSelectAllPhotos, handleDeleteSelectedPhotos,
    handleRemovePhoto, handleUndoDelete,
  };
}
