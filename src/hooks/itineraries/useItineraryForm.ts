import {
  useState,
  useRef,
  useMemo,
  useEffect,
  useCallback,
  type ChangeEvent,
} from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type {
  ActivityModalState,
  ITravelItinerary,
  IItineraryDay,
  IItineraryActivity,
  ItineraryDayEditableField,
  ICreateItineraryInput,
  IItineraryFormData,
} from "@/types/pages/itineraries/itinerary";
import { itinerarySchema, itineraryTipsSchema } from "@/schemas/itineraries/itinerarySchema";
import { isDefaultNoImage } from "@/constants/homestay";
import type { ITravelLocationSelectionItem } from "@/hooks/selections/useTravelLocationSelection";
import type { ITravelThemeSelectionItem } from "@/hooks/selections/useTravelThemeSelection";
import {
  DEFAULT_ITINERARY_SUITABLE_FOR,
  DEFAULT_ITINERARY_TRAVEL_TIPS_TEXT,
  INITIAL_DISPLAYED_THEMES_COUNT,
  buildActivityModalFromExisting,
  buildInitialItineraryDays,
  buildItinerarySubmitInput,
  buildLivePreviewItinerary,
  buildSavedActivityFromModal,
  createEmptyActivityModalState,
  createNewItineraryDay,
  formatActiveDayDisplayTitle,
  resolveAvailableThemeNames,
  resolveItineraryThemeIds,
  resolveSelectedItineraryLocation,
} from "@/utils/itineraryFormUtils";

export type { ActivityModalState };

export interface UseItineraryFormOptions {
  initialData?: ITravelItinerary | null;
  onSubmit: (formData: ICreateItineraryInput) => void | Promise<void>;
  travelLocationsSelections?: { label: string; value: string | number }[];
  locationData?: ITravelLocationSelectionItem[];
  travelThemesSelections?: { label: string; value: string | number }[];
  themeData?: ITravelThemeSelectionItem[];
}

export function useItineraryForm({
  initialData,
  onSubmit,
  travelLocationsSelections = [],
  locationData = [],
  travelThemesSelections = [],
  themeData = [],
}: UseItineraryFormOptions) {
  const initialDaysCount =
    initialData?.durationDays || initialData?.days?.length || 1;
  const initialNightsCount =
    initialData?.durationNights !== undefined
      ? initialData.durationNights
      : Math.max(0, initialDaysCount - 1);

  const {
    register,
    control,
    setValue,
    getValues,
    clearErrors,
    handleSubmit: handleFormSubmit,
    formState: { errors, isSubmitting },
  } = useForm<IItineraryFormData>({
    resolver: yupResolver(itinerarySchema),
    defaultValues: {
      title: initialData?.itineraryName || "",
      locationId: initialData?.locationId
        ? Number(initialData.locationId)
        : null,
      destination: initialData?.locationName || "",
      durationDays: initialDaysCount,
      durationNights: initialNightsCount,
      suitableFor: initialData?.suitableFor || DEFAULT_ITINERARY_SUITABLE_FOR,
      description: initialData?.description || "",
      coverImage: initialData?.coverImage || "",
      coverImageFile: null,
      coverImagePath: initialData?.coverImagePath ?? null,
      themes:
        initialData?.themes && initialData.themes.length > 0
          ? initialData.themes.map((theme) => theme.name)
          : [],
      travelTipsText:
        initialData?.travelTips ??
        DEFAULT_ITINERARY_TRAVEL_TIPS_TEXT,
      days: buildInitialItineraryDays(initialData),
    },
  });

  const title = useWatch({ control, name: "title" }) ?? "";
  const locationId = useWatch({ control, name: "locationId" }) ?? null;
  const destination = useWatch({ control, name: "destination" }) ?? "";
  const suitableFor = useWatch({ control, name: "suitableFor" }) ?? "";
  const description = useWatch({ control, name: "description" }) ?? "";
  const coverImage = useWatch({ control, name: "coverImage" }) ?? "";
  const watchedThemes = useWatch({ control, name: "themes" });
  const themes = useMemo(() => watchedThemes ?? [], [watchedThemes]);
  const travelTipsText = useWatch({ control, name: "travelTipsText" }) ?? "";
  const watchedDays = useWatch({ control, name: "days" });
  const days = useMemo(() => watchedDays ?? [], [watchedDays]);

  const setThemes = useCallback(
    (next: string[] | ((prev: string[]) => string[])) => {
      const current = getValues("themes") ?? [];
      const resolved = typeof next === "function" ? next(current) : next;
      setValue("themes", resolved, { shouldDirty: true });
    },
    [getValues, setValue],
  );

  const setTravelTipsText = useCallback(
    (val: string) => {
      setValue("travelTipsText", val, { shouldDirty: true });
    },
    [setValue],
  );

  const setDays = useCallback(
    (next: IItineraryDay[] | ((prev: IItineraryDay[]) => IItineraryDay[])) => {
      const current = getValues("days") ?? [];
      const resolved = typeof next === "function" ? next(current) : next;
      setValue("days", resolved, { shouldDirty: true });
    },
    [getValues, setValue],
  );

  const selectedLocation = useMemo(
    () =>
      resolveSelectedItineraryLocation(
        locationId,
        destination,
        travelLocationsSelections,
        locationData,
      ),
    [travelLocationsSelections, locationData, locationId, destination],
  );

  const [isThemesExpanded, setIsThemesExpanded] = useState(false);

  const availableThemeNames = useMemo(
    () =>
      resolveAvailableThemeNames(travelThemesSelections, themeData, themes),
    [travelThemesSelections, themeData, themes],
  );

  const displayedThemes = useMemo(() => {
    if (isThemesExpanded) return availableThemeNames;
    const limit = Math.max(INITIAL_DISPLAYED_THEMES_COUNT, themes.length);
    return availableThemeNames.slice(0, limit);
  }, [availableThemeNames, isThemesExpanded, themes.length]);

  const canToggleThemes =
    availableThemeNames.length > INITIAL_DISPLAYED_THEMES_COUNT;

  const createdObjectUrlsRef = useRef<Set<string>>(new Set());

  const registerObjectUrl = useCallback((url: string) => {
    createdObjectUrlsRef.current.add(url);
    return url;
  }, []);

  useEffect(() => {
    const urls = createdObjectUrlsRef.current;
    return () => {
      urls.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore
        }
      });
      urls.clear();
    };
  }, []);

  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const safeActiveDayIndex = Math.min(
    Math.max(0, activeDayIndex),
    Math.max(0, days.length - 1),
  );
  const currentActiveDay = days[safeActiveDayIndex] || days[0];
  const hasDayImage = !isDefaultNoImage(currentActiveDay?.coverImage);
  const displayActiveDayTitle = useMemo(
    () => formatActiveDayDisplayTitle(currentActiveDay),
    [currentActiveDay],
  );

  const coverInputRef = useRef<HTMLInputElement>(null);
  const dayImageInputRef = useRef<HTMLInputElement>(null);
  const activityImageInputRef = useRef<HTMLInputElement>(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [activityModal, setActivityModal] = useState<ActivityModalState>(() =>
    createEmptyActivityModalState(),
  );
  const [dayToDelete, setDayToDelete] = useState<number | null>(null);

  const handleCoverUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const previewUrl = registerObjectUrl(URL.createObjectURL(file));
      setValue("coverImageFile", file, { shouldDirty: true });
      setValue("coverImagePath", null, { shouldDirty: true });
      setValue("coverImage", previewUrl, { shouldDirty: true });
    }
    if (coverInputRef.current) coverInputRef.current.value = "";
  };

  const handleActivityImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const previewUrl = registerObjectUrl(URL.createObjectURL(file));
      setActivityModal((prev) => ({
        ...prev,
        image: previewUrl,
        imageFile: file,
        imagePath: null,
      }));
    }
    if (activityImageInputRef.current) activityImageInputRef.current.value = "";
  };

  const handleDayImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const previewUrl = registerObjectUrl(URL.createObjectURL(file));
      setDays((prev) =>
        prev.map((d, idx) =>
          idx === safeActiveDayIndex
            ? {
                ...d,
                coverImage: previewUrl,
                imageFile: file,
                imagePath: null,
              }
            : d,
        ),
      );
    }
    if (dayImageInputRef.current) dayImageInputRef.current.value = "";
  };

  const handleToggleTheme = (theme: string) => {
    setThemes(
      themes.includes(theme)
        ? themes.filter((t) => t !== theme)
        : [...themes, theme],
    );
  };

  const handleAddDay = () => {
    const nextDayNum = days.length + 1;
    setDays([...days, createNewItineraryDay(nextDayNum)]);
    setValue("durationDays", nextDayNum, { shouldDirty: true });
    setValue("durationNights", Math.max(0, nextDayNum - 1), {
      shouldDirty: true,
    });
    setActiveDayIndex(days.length);
  };

  const handleConfirmDeleteDay = () => {
    if (dayToDelete === null) return;
    const updated = days
      .filter((_, idx) => idx !== dayToDelete)
      .map((d, idx) => ({ ...d, dayNumber: idx + 1 }));
    setDays(updated);
    setValue("durationDays", updated.length, { shouldDirty: true });
    setValue("durationNights", Math.max(0, updated.length - 1), {
      shouldDirty: true,
    });
    if (safeActiveDayIndex >= updated.length) {
      setActiveDayIndex(Math.max(0, updated.length - 1));
    }
    setDayToDelete(null);
  };

  const handleUpdateDayField = (
    dayIndex: number,
    field: ItineraryDayEditableField,
    val: string,
  ) => {
    setDays((prev) =>
      prev.map((d, idx) => {
        if (idx !== dayIndex) return d;
        if (field === "dayTipsText") {
          return {
            ...d,
            dayTipsText: val,
            dayTips: val,
          };
        }
        if (field === "coverImage") {
          return {
            ...d,
            coverImage: val,
            imagePath: val ? d.imagePath : null,
            imageFile: val ? d.imageFile : null,
          };
        }
        return { ...d, [field]: val };
      }),
    );
  };

  const handleOpenAddActivity = (dayIndex: number) => {
    setActivityModal(createEmptyActivityModalState(dayIndex, true));
  };

  const handleOpenEditActivity = (
    dayIndex: number,
    actIndex: number,
    act: IItineraryActivity,
  ) => {
    setActivityModal(buildActivityModalFromExisting(dayIndex, actIndex, act));
  };

  const handleSaveActivity = () => {
    if (!activityModal.title.trim()) {
      return;
    }

    const { dayIndex, activityIndex } = activityModal;
    const existingId =
      activityIndex !== null
        ? days[dayIndex]?.activities[activityIndex]?.id
        : undefined;
    const newActivity = buildSavedActivityFromModal(activityModal, existingId);

    setDays((prev) =>
      prev.map((d, dIdx) => {
        if (dIdx !== dayIndex) return d;
        const currentActivities = [...d.activities];
        if (activityIndex !== null) {
          currentActivities[activityIndex] = newActivity;
        } else {
          currentActivities.push(newActivity);
        }
        const timedActivities = currentActivities
          .filter((act) => act.startTime)
          .sort((a, b) =>
            (a.startTime ?? "").localeCompare(b.startTime ?? ""),
          );
        let timedIndex = 0;
        const sortedActivities = currentActivities.map((act) =>
          act.startTime ? timedActivities[timedIndex++] : act,
        );
        return {
          ...d,
          activities: sortedActivities.map((act, sortOrder) => ({ ...act, sortOrder })),
        };
      }),
    );

    setActivityModal((prev) => ({ ...prev, open: false }));
  };

  const handleDeleteActivity = (dayIndex: number, actIndex: number) => {
    setDays((prev) =>
      prev.map((d, dIdx) =>
        dIdx === dayIndex
          ? {
              ...d,
              activities: d.activities.filter((_, aIdx) => aIdx !== actIndex)
                .map((act, sortOrder) => ({ ...act, sortOrder })),
            }
          : d,
      ),
    );
  };

  const handleReorderActivity = useCallback(
    (dayIndex: number, fromIndex: number, toIndex: number) => {
      if (fromIndex === toIndex) return;
      setDays((prev) =>
        prev.map((d, dIdx) => {
          if (dIdx !== dayIndex) return d;
          const list = [...d.activities];
          if (
            fromIndex < 0 ||
            fromIndex >= list.length ||
            toIndex < 0 ||
            toIndex >= list.length
          ) {
            return d;
          }
          const [moved] = list.splice(fromIndex, 1);
          const hasTime = Boolean(moved.startTime && moved.startTime.trim());
          const updatedMoved: IItineraryActivity = hasTime
            ? { ...moved, startTime: null }
            : moved;
          list.splice(toIndex, 0, updatedMoved);
          return {
            ...d,
            activities: list.map((act, sortOrder) => ({
              ...act,
              sortOrder,
            })),
          };
        }),
      );
    },
    [setDays],
  );

  const handleSave = handleFormSubmit(
    async (values) => {
      const formDays = values.days || [];
      const emptyTitleDayIndex = formDays.findIndex((d) => !d.title.trim());
      if (emptyTitleDayIndex !== -1) {
        setActiveDayIndex(emptyTitleDayIndex);
        return;
      }

      const resolvedThemeIds = resolveItineraryThemeIds(
        values.themes || [],
        themeData,
        travelThemesSelections,
        initialData?.themes,
      );

      const payload = buildItinerarySubmitInput(
        values,
        selectedLocation,
        resolvedThemeIds,
      );

      await onSubmit(payload);
    },
    (formErrors) => {
      const currentDays = getValues("days") ?? [];
      const emptyTitleDayIndex = currentDays.findIndex((d) =>
        !d.title.trim() || !itineraryTipsSchema.isValidSync(d.dayTipsText ?? d.dayTips ?? ""),
      );
      if (emptyTitleDayIndex !== -1 && !formErrors.title) {
        setActiveDayIndex(emptyTitleDayIndex);
        return;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
  );

  const livePreviewItinerary = useMemo(
    () =>
      buildLivePreviewItinerary({
        initialData,
        locationId,
        selectedLocation,
        title,
        destination,
        description,
        coverImage,
        suitableFor,
        themes,
        days,
        travelTipsText,
      }),
    [
      initialData,
      locationId,
      selectedLocation,
      title,
      destination,
      description,
      coverImage,
      suitableFor,
      themes,
      days,
      travelTipsText,
    ],
  );

  return {
    register,
    control,
    setValue,
    clearErrors,
    errors,
    isSubmitting,
    title,
    locationId,
    destination,
    suitableFor,
    description,
    coverImage,
    selectedLocation,
    themes,
    setThemes,
    displayedThemes,
    availableThemeNames,
    canToggleThemes,
    isThemesExpanded,
    setIsThemesExpanded,
    handleToggleTheme,
    travelTipsText,
    setTravelTipsText,
    days,
    setDays,
    activeDayIndex,
    setActiveDayIndex,
    safeActiveDayIndex,
    currentActiveDay,
    hasDayImage,
    displayActiveDayTitle,
    handleAddDay,
    handleUpdateDayField,
    dayToDelete,
    setDayToDelete,
    handleConfirmDeleteDay,
    coverInputRef,
    dayImageInputRef,
    activityImageInputRef,
    handleCoverUpload,
    handleDayImageUpload,
    handleActivityImageUpload,
    activityModal,
    setActivityModal,
    handleOpenAddActivity,
    handleOpenEditActivity,
    handleSaveActivity,
    handleDeleteActivity,
    handleReorderActivity,
    handleSave,
    previewOpen,
    setPreviewOpen,
    livePreviewItinerary,
  };
}
