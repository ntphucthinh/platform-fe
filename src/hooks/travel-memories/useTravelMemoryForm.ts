import { useCallback, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import type {
  Control,
  FieldErrors,
  UseFormClearErrors,
  UseFormHandleSubmit,
  UseFormRegister,
  UseFormSetError,
  UseFormSetValue,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type {
  IDateRangeDuration,
  IRemovedDatePhotoSummary,
  ITravelMemory,
  ITravelMemoryDay,
  ITravelMemoryFormData,
  ITravelMemoryFormSubmitData,
  ITravelMemoryPhoto,
} from "@/types/pages/travel-memories/travelMemory";
import { travelMemorySchema } from "@/schemas/travel-memories/travelMemorySchema";
import {
  calculateCalendarDuration,
  generateCalendarDateRange,
  validateDateRange,
} from "@/utils/travelMemoryUtils";
import { useDefaultNoImage } from "@/hooks/common/useDefaultNoImage";
import { useTravelLocationSelection } from "@/hooks/selections/useTravelLocationSelection";
import { useTravelMemoryPhotoEditor } from "@/hooks/travel-memories/useTravelMemoryPhotoEditor";

export interface UseTravelMemoryFormOptions {
  initialData?: ITravelMemory | null;
  onSubmit: (formData: ITravelMemoryFormSubmitData) => void;
}

type LightboxState = {
  open: boolean;
  photos: ITravelMemoryPhoto[];
  currentIndex: number;
  dateLabel?: string;
};

export interface ITravelMemoryFormReturn {
  register: UseFormRegister<ITravelMemoryFormData>;
  control: Control<ITravelMemoryFormData>;
  setValue: UseFormSetValue<ITravelMemoryFormData>;
  setError: UseFormSetError<ITravelMemoryFormData>;
  clearErrors: UseFormClearErrors<ITravelMemoryFormData>;
  handleFormSubmit: UseFormHandleSubmit<ITravelMemoryFormData>;
  errors: FieldErrors<ITravelMemoryFormData>;
  onFormValid: (values: ITravelMemoryFormData) => void;
  locationId: number | null;
  destination: string;
  startDate: string;
  endDate: string;
  coverImage: string;
  selectedLocation: { label: string; value: string | number } | null;
  startDateError?: string;
  endDateError?: string;
  dateRangeValidation: { isValid: boolean; error?: string };
  activeDates: string[];
  duration: IDateRangeDuration;
  travelLocationsSelections: { label: string; value: string | number }[];
  isLoadingLocations: boolean;
  refetchLocations: () => void;
  coverInputRef: React.RefObject<HTMLInputElement | null>;
  coverImageFile: File | null;
  coverImagePath: string | null;
  handleCoverFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleRemoveCover: () => void;
  photosByDate: Record<string, ITravelMemoryPhoto[]>;
  descriptionsByDate: Record<string, string>;
  setDescriptionsByDate: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  collapsedDays: Record<string, boolean>;
  setCollapsedDays: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  toggleDayCollapse: (date: string) => void;
  dayInputRefs: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
  handleDayFilesChange: (date: string, e: React.ChangeEvent<HTMLInputElement>) => void;
  dragOverDate: string | null;
  handleDragOver: (e: React.DragEvent<HTMLDivElement>, date: string) => void;
  handleDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDrop: (e: React.DragEvent<HTMLDivElement>, date: string) => void;
  selectedPhotoIdsByDate: Record<string, number[]>;
  handleTogglePhotoSelect: (date: string, photoId: number) => void;
  handleSelectAllPhotos: (date: string) => void;
  handleDeleteSelectedPhotos: (date: string) => void;
  handleRemovePhoto: (date: string, photoId: number) => void;
  undoBuffer: { date: string; photos: ITravelMemoryPhoto[] } | null;
  showUndoSnackbar: boolean;
  setShowUndoSnackbar: React.Dispatch<React.SetStateAction<boolean>>;
  handleUndoDelete: () => void;
  pendingDateChange: { newStartDate: string; newEndDate: string } | null;
  removedDatesWarning: IRemovedDatePhotoSummary[];
  handleDateChangeAttempt: (newStart: string, newEnd: string) => void;
  handleConfirmDateChange: () => void;
  handleCancelDateChange: () => void;
  lightboxState: LightboxState;
  setLightboxState: React.Dispatch<React.SetStateAction<LightboxState>>;
}

export function useTravelMemoryForm({
  initialData,
  onSubmit,
}: UseTravelMemoryFormOptions): ITravelMemoryFormReturn {
  const defaultNoImage = useDefaultNoImage();
  const {
    travelLocationsSelections,
    data: locationData,
    isLoading: isLoadingLocations,
    refetch: refetchLocations,
  } = useTravelLocationSelection();
  const handleRefetchLocations = useCallback(() => {
    void refetchLocations();
  }, [refetchLocations]);

  const initialLocationId = useMemo<number | null>(() => {
    if (initialData?.locationId) return Number(initialData.locationId);
    if (initialData?.location?.id) return Number(initialData.location.id);
    return null;
  }, [initialData]);
  const initialPhotosByDate: Record<string, ITravelMemoryPhoto[]> = {};
  const initialDescriptionsByDate: Record<string, string> = {};
  initialData?.days?.forEach((day) => {
    initialPhotosByDate[day.date] = [...day.photos];
    if (day.description) initialDescriptionsByDate[day.date] = day.description;
  });

  const {
    register, control, setValue, getValues, setError, clearErrors,
    handleSubmit: handleFormSubmit, formState: { errors },
  } = useForm<ITravelMemoryFormData>({
    resolver: yupResolver(travelMemorySchema),
    defaultValues: {
      title: initialData?.title || "",
      locationId: initialLocationId,
      destination: initialData?.location?.locationName || initialData?.locationName || "",
      startDate: initialData?.startDate || "",
      endDate: initialData?.endDate || "",
      description: initialData?.description || "",
      coverImage: initialData?.coverImage || "",
      coverImageFile: null,
      coverImagePath: initialData?.coverImagePath || null,
      photosByDate: initialPhotosByDate,
      descriptionsByDate: initialDescriptionsByDate,
    },
  });

  const locationId = useWatch({ control, name: "locationId" }) ?? null;
  const destination = useWatch({ control, name: "destination" }) ?? "";
  const startDate = useWatch({ control, name: "startDate" }) ?? "";
  const endDate = useWatch({ control, name: "endDate" }) ?? "";
  const coverImage = useWatch({ control, name: "coverImage" }) ?? "";
  const coverImageFile = useWatch({ control, name: "coverImageFile" }) ?? null;
  const coverImagePath = useWatch({ control, name: "coverImagePath" }) ?? null;
  const photosByDate = useWatch({ control, name: "photosByDate" }) ?? {};
  const descriptionsByDate = useWatch({ control, name: "descriptionsByDate" }) ?? {};
  const setPhotosByDate: React.Dispatch<React.SetStateAction<Record<string, ITravelMemoryPhoto[]>>> = useCallback((next) => {
    const current = getValues("photosByDate") ?? {};
    setValue("photosByDate", typeof next === "function" ? next(current) : next, { shouldDirty: true });
  }, [getValues, setValue]);
  const setDescriptionsByDate: React.Dispatch<React.SetStateAction<Record<string, string>>> = useCallback((next) => {
    const current = getValues("descriptionsByDate") ?? {};
    setValue("descriptionsByDate", typeof next === "function" ? next(current) : next, { shouldDirty: true });
  }, [getValues, setValue]);

  const dateRangeValidation = useMemo(() => validateDateRange(startDate, endDate), [startDate, endDate]);
  const activeDates = useMemo(
    () => dateRangeValidation.isValid ? generateCalendarDateRange(startDate, endDate) : [],
    [dateRangeValidation.isValid, startDate, endDate],
  );
  const duration = useMemo(() => calculateCalendarDuration(startDate, endDate), [startDate, endDate]);
  const selectedLocation = useMemo(() => {
    if (locationId !== null && locationId !== undefined) {
      const option = travelLocationsSelections.find((loc) => Number(loc.value) === Number(locationId));
      if (option) return option;
      const raw = locationData.find((item) => Number(item.id) === Number(locationId));
      if (raw) return { label: raw.name, value: raw.id };
      return destination ? { label: destination, value: locationId } : null;
    }
    if (destination) {
      return travelLocationsSelections.find((loc) => loc.label.toLowerCase() === destination.trim().toLowerCase()) ?? null;
    }
    return null;
  }, [travelLocationsSelections, locationData, locationId, destination]);

  const photoEditor = useTravelMemoryPhotoEditor({
    coverImage, photosByDate, setPhotosByDate, setDescriptionsByDate,
    setValue, setError, clearErrors,
  });

  const onFormValid = useCallback((values: ITravelMemoryFormData) => {
    const resolvedLocationId = values.locationId ?? (selectedLocation ? Number(selectedLocation.value) : null);
    const formPhotosByDate = values.photosByDate ?? {};
    const formDescriptionsByDate = values.descriptionsByDate ?? {};
    const days: ITravelMemoryDay[] = activeDates.map((date) => {
      const existingDay = initialData?.days?.find((day) => day.date === date);
      return {
        id: existingDay?.id,
        date,
        description: formDescriptionsByDate[date]?.trim() || undefined,
        photos: formPhotosByDate[date] || [],
      };
    });
    onSubmit({
      title: values.title.trim(),
      destination: values.destination.trim(),
      locationId: resolvedLocationId,
      startDate: values.startDate,
      endDate: values.endDate,
      description: (values.description || "").trim(),
      coverImage: values.coverImage || defaultNoImage,
      coverImagePath: values.coverImagePath ?? null,
      coverImageFile: values.coverImageFile ?? null,
      days,
    });
  }, [selectedLocation, activeDates, initialData?.days, onSubmit, defaultNoImage]);

  return {
    register, control, setValue, setError, clearErrors, handleFormSubmit, errors, onFormValid,
    locationId, destination, startDate, endDate, coverImage, selectedLocation,
    startDateError: errors.startDate?.message,
    endDateError: errors.endDate?.message,
    dateRangeValidation, activeDates, duration,
    travelLocationsSelections, isLoadingLocations, refetchLocations: handleRefetchLocations,
    coverImageFile, coverImagePath, photosByDate, descriptionsByDate, setDescriptionsByDate,
    ...photoEditor,
  };
}
