import { isDefaultNoImage } from "@/constants/homestay";
import { ITINERARY_ACTIVITY_CATEGORIES } from "@/constants/itinerary";
import type { ITravelLocationSelectionItem } from "@/hooks/selections/useTravelLocationSelection";
import type { ITravelThemeSelectionItem } from "@/hooks/selections/useTravelThemeSelection";
import type {
  ActivityModalState,
  ICreateItineraryInput,
  IItineraryActivity,
  IItineraryDay,
  IItineraryFormData,
  IItineraryGalleryImage,
  IItineraryMutationDayPayload,
  IItineraryMutationPayload,
  IItineraryTheme,
  ItineraryActivityType,
  ITravelItinerary,
} from "@/types/pages/itineraries/itinerary";
import {
  formatMinutesToDuration,
  parseDurationToMinutes,
} from "./itineraryUtils";

export const DEFAULT_ITINERARY_SUITABLE_FOR = "Cặp đôi, nhóm bạn, gia đình";

export const DEFAULT_ITINERARY_TRAVEL_TIPS_TEXT =
  "Thời gian di chuyển có thể thay đổi tùy tình hình giao thông.\nNên chuẩn bị trang phục phù hợp với thời tiết điểm đến.\nLịch trình có thể tùy chỉnh linh hoạt theo nhu cầu thực tế.";

export const INITIAL_DISPLAYED_THEMES_COUNT = 10;

export function createEmptyActivityModalState(
  dayIndex = 0,
  open = false,
): ActivityModalState {
  return {
    open,
    dayIndex,
    activityIndex: null,
    time: "08:00",
    title: "",
    type: null,
    duration: "60",
    location: "",
    mapUrl: "",
    description: "",
    notes: "",
    image: "",
    imageFile: null,
    imagePath: null,
  };
}

export function buildInitialItineraryDays(
  initialData?: ITravelItinerary | null,
): IItineraryDay[] {
  if (initialData?.days && initialData.days.length > 0) {
    return initialData.days.map((day) => ({
      ...day,
      dayTipsText: day.dayTipsText ?? (day.dayTips || []).join("\n"),
    }));
  }

  return [
    {
      id: 1,
      dayNumber: 1,
      title: "Ngày 1 – Bắt đầu hành trình",
      subtitle: "",
      date: "",
      summary: "",
      coverImage: "",
      imagePath: null,
      imageFile: null,
      activities: [],
      dayTips: [],
      dayTipsText: "",
    },
  ];
}

export function createNewItineraryDay(nextDayNum: number): IItineraryDay {
  return {
    id: Date.now(),
    dayNumber: nextDayNum,
    title: `Ngày ${nextDayNum} – Khám phá tự do`,
    subtitle: "Lịch trình linh hoạt theo sở thích cá nhân.",
    date: "",
    summary: "Dành thời gian trải nghiệm thêm các địa điểm mới.",
    coverImage: "",
    imagePath: null,
    imageFile: null,
    activities: [],
    dayTips: [],
    dayTipsText: "",
  };
}

export function formatActiveDayDisplayTitle(day?: IItineraryDay): string {
  if (!day) return "";
  const rawTitle = day.title?.trim() || "";
  const prefixRegex = new RegExp(
    `^ngày\\s*${day.dayNumber}[:\\s–-]*`,
    "i",
  );
  if (prefixRegex.test(rawTitle)) {
    return rawTitle;
  }
  return rawTitle
    ? `Ngày ${day.dayNumber}: ${rawTitle}`
    : `Ngày ${day.dayNumber}`;
}

export function resolveSelectedItineraryLocation(
  locationId: number | null,
  destination: string,
  travelLocationsSelections: readonly { label: string; value: string | number }[],
  locationData: readonly ITravelLocationSelectionItem[],
): { label: string; value: string | number } | null {
  if (locationId !== null && locationId !== undefined) {
    const foundInOptions = travelLocationsSelections.find(
      (loc) => Number(loc.value) === Number(locationId),
    );
    if (foundInOptions) return foundInOptions;

    const foundInRaw = locationData.find(
      (loc) => Number(loc.id) === Number(locationId),
    );
    if (foundInRaw) {
      return { label: foundInRaw.name, value: foundInRaw.id };
    }

    if (destination) {
      return { label: destination, value: locationId };
    }
    return null;
  }

  if (destination) {
    const foundByName = travelLocationsSelections.find(
      (loc) => loc.label.toLowerCase() === destination.trim().toLowerCase(),
    );
    if (foundByName) return foundByName;
  }

  return null;
}

export function resolveAvailableThemeNames(
  travelThemesSelections: readonly { label: string; value: string | number }[],
  themeData: readonly ITravelThemeSelectionItem[],
  selectedThemes: readonly string[],
): string[] {
  const apiNamesFromOptions = travelThemesSelections
    .map((opt) => opt.label?.trim())
    .filter((label): label is string => Boolean(label));
  const apiNamesFromData = themeData
    .map((t) => t.name?.trim())
    .filter((name): name is string => Boolean(name));
  const combinedApiNames = Array.from(
    new Set([...apiNamesFromOptions, ...apiNamesFromData]),
  );

  const selectedSet = new Set(selectedThemes.map((t) => t.trim()));
  const seen = new Set<string>();
  const allNames: string[] = [];

  selectedThemes.forEach((t) => {
    const trimmed = t.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      allNames.push(trimmed);
    }
  });

  combinedApiNames.forEach((t) => {
    if (!seen.has(t)) {
      seen.add(t);
      allNames.push(t);
    }
  });

  return allNames.sort((a, b) => {
    const aSelected = selectedSet.has(a);
    const bSelected = selectedSet.has(b);
    if (aSelected && !bSelected) return -1;
    if (!aSelected && bSelected) return 1;
    return 0;
  });
}

export function resolveItineraryThemeIds(
  selectedThemes: readonly string[],
  themeData: readonly ITravelThemeSelectionItem[],
  travelThemesSelections: readonly { label: string; value: string | number }[],
  initialThemeObjects?: readonly IItineraryTheme[],
): number[] {
  const resolvedThemeIds: number[] = [];
  const seenThemeIds = new Set<number>();

  selectedThemes.forEach((themeName) => {
    const normalized = themeName.trim().toLowerCase();
    if (!normalized) return;

    const matchedFromData = themeData.find(
      (t) => t.name.trim().toLowerCase() === normalized,
    );
    const matchedFromSelections = travelThemesSelections.find(
      (opt) => opt.label.trim().toLowerCase() === normalized,
    );
    const matchedFromInitial = initialThemeObjects?.find(
      (t) => t.name.trim().toLowerCase() === normalized,
    );

    const rawId =
      matchedFromData?.id ??
      (matchedFromSelections
        ? Number(matchedFromSelections.value)
        : undefined) ??
      matchedFromInitial?.id;

    if (rawId !== undefined && !isNaN(Number(rawId)) && Number(rawId) > 0) {
      const numId = Number(rawId);
      if (!seenThemeIds.has(numId)) {
        seenThemeIds.add(numId);
        resolvedThemeIds.push(numId);
      }
    }
  });

  return resolvedThemeIds;
}

export function buildActivityModalFromExisting(
  dayIndex: number,
  actIndex: number,
  act: IItineraryActivity,
): ActivityModalState {
  const actTypeLower = (act.type || "").trim().toLowerCase();
  const actCatLower = (act.category || "").trim().toLowerCase();
  const matchedCategory = ITINERARY_ACTIVITY_CATEGORIES.find(
    (c) =>
      c.label.toLowerCase() === actTypeLower ||
      c.value.toLowerCase() === actCatLower,
  );
  const hasValidActImage = !isDefaultNoImage(act.image);

  return {
    open: true,
    dayIndex,
    activityIndex: actIndex,
    time: act.time || "08:00",
    title: act.title || "",
    type: (matchedCategory?.label ||
      act.type ||
      "Tham quan") as ItineraryActivityType,
    duration: parseDurationToMinutes(act.duration) || "60",
    location: act.location || "",
    mapUrl: act.mapUrl || "",
    description: act.description || "",
    notes: act.notes || "",
    image: hasValidActImage ? act.image : "",
    imageFile: act.imageFile ?? null,
    imagePath: act.imagePath ?? null,
  };
}

export function buildSavedActivityFromModal(
  modal: ActivityModalState,
  existingId?: number,
): IItineraryActivity {
  const formattedDuration =
    formatMinutesToDuration(modal.duration) ||
    (modal.duration ? `${modal.duration} phút` : "1 giờ");
  const numMinutes = parseInt(modal.duration, 10);

  const typeLower = (modal.type || "").trim().toLowerCase();
  const matchedCategory = ITINERARY_ACTIVITY_CATEGORIES.find(
    (c) =>
      c.label.toLowerCase() === typeLower ||
      c.value.toLowerCase() === typeLower,
  );

  const hasActImage = !isDefaultNoImage(modal.image);
  const trimmedTime = modal.time.trim();
  const trimmedMapUrl = modal.mapUrl.trim();

  return {
    id: existingId || Date.now(),
    time: trimmedTime,
    startTime: trimmedTime,
    title: modal.title.trim(),
    type: (matchedCategory?.label ||
      modal.type ||
      "Tham quan") as ItineraryActivityType,
    category: matchedCategory?.value,
    activityCategory: matchedCategory?.value,
    duration: formattedDuration,
    durationMinutes:
      !isNaN(numMinutes) && numMinutes > 0 ? numMinutes : undefined,
    location: modal.location.trim(),
    mapUrl: trimmedMapUrl,
    googleMapsUrl: trimmedMapUrl,
    description: modal.description.trim(),
    notes: modal.notes.trim(),
    image: hasActImage ? modal.image : "",
    imageFile: hasActImage ? (modal.imageFile ?? null) : null,
    imagePath: hasActImage ? (modal.imagePath ?? null) : null,
  };
}

export function buildItinerarySubmitInput(
  values: IItineraryFormData,
  selectedLocation: { label: string; value: string | number } | null,
  resolvedThemeIds: number[],
  initialFeaturedImages?: IItineraryGalleryImage[],
): ICreateItineraryInput {
  const formDays = values.days || [];
  const resolvedLocationId =
    values.locationId ??
    (selectedLocation ? Number(selectedLocation.value) : null);

  const tips = (values.travelTipsText || "")
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean);

  const hasValidCoverImage = !isDefaultNoImage(values.coverImage);
  const finalDays = formDays.length;
  const finalNights = Math.max(0, finalDays - 1);

  return {
    title: values.title.trim(),
    destination: (values.destination || "").trim(),
    locationId: resolvedLocationId,
    durationDays: finalDays,
    durationNights: finalNights,
    duration: `${finalDays} ngày ${finalNights} đêm`,
    description: (values.description || "").trim(),
    coverImage: hasValidCoverImage ? values.coverImage : "",
    coverImagePath: hasValidCoverImage
      ? (values.coverImagePath ?? null)
      : null,
    coverImageFile: hasValidCoverImage
      ? (values.coverImageFile ?? null)
      : null,
    suitableFor: values.suitableFor,
    themes: values.themes || [],
    themeIds: resolvedThemeIds,
    days: formDays,
    travelTips: tips,
    featuredImages: initialFeaturedImages || [
      {
        id: 1,
        title: values.title.trim(),
        url: hasValidCoverImage ? values.coverImage : "",
        caption: (values.destination || values.title || "").trim(),
      },
    ],
  };
}

export function buildLivePreviewItinerary(params: {
  initialData?: ITravelItinerary | null;
  locationId: number | null;
  selectedLocation: { label: string; value: string | number } | null;
  title: string;
  destination: string;
  description: string;
  coverImage: string;
  suitableFor: string;
  themes: string[];
  days: IItineraryDay[];
  travelTipsText: string;
}): ITravelItinerary {
  const livePreviewDays = params.days.length;
  const livePreviewNights = Math.max(0, livePreviewDays - 1);
  const cleanCover = !isDefaultNoImage(params.coverImage)
    ? params.coverImage
    : "";

  return {
    id: params.initialData?.id || 0,
    locationId:
      params.locationId ??
      (params.selectedLocation ? Number(params.selectedLocation.value) : null),
    title: params.title || "Lịch trình chưa đặt tên",
    destination: params.destination || "Địa điểm chưa xác định",
    duration: `${livePreviewDays} ngày ${livePreviewNights} đêm`,
    durationDays: livePreviewDays,
    durationNights: livePreviewNights,
    description:
      params.description || "Mô tả tổng quan hành trình đang được cập nhật.",
    coverImage: cleanCover,
    suitableFor: params.suitableFor,
    themes: params.themes,
    days: params.days,
    featuredImages: params.initialData?.featuredImages || [
      {
        id: 1,
        title: params.title || "Hình ảnh",
        url: cleanCover,
        caption: params.destination,
      },
    ],
    travelTips: params.travelTipsText
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean),
  };
}

export function buildItineraryMutationPayload(
  formData: ICreateItineraryInput,
  options: {
    coverImagePath: string | null;
    uploadedDayImages: ReadonlyMap<number, string>;
    uploadedActImages: ReadonlyMap<string, string>;
    preserveIds: boolean;
  },
): IItineraryMutationPayload {
  const {
    coverImagePath,
    uploadedDayImages,
    uploadedActImages,
    preserveIds,
  } = options;

  const daysPayload: IItineraryMutationDayPayload[] = (
    formData.days || []
  ).map((day, dIdx) => {
    const dayNumber = dIdx + 1;
    const isExistingDay =
      preserveIds &&
      typeof day.id === "number" &&
      day.id > 0 &&
      day.id < 1_000_000_000;
    const dayId = isExistingDay ? day.id : null;

    const dayImagePath = day.imageFile
      ? (uploadedDayImages.get(dIdx) ?? null)
      : (day.imagePath || null);

    const rawDayTips =
      day.dayTips ?? (day.dayTipsText ? day.dayTipsText.split("\n") : []);
    const dayTips = rawDayTips.map((t) => t.trim()).filter(Boolean);

    const activitiesPayload = (day.activities || []).map((act, aIdx) => {
      const actKey = `${dIdx}_${aIdx}`;
      const isExistingActivity =
        isExistingDay &&
        typeof act.id === "number" &&
        act.id > 0 &&
        act.id < 1_000_000_000;
      const actId = isExistingActivity ? act.id : null;

      const actImagePath = act.imageFile
        ? (uploadedActImages.get(actKey) ?? null)
        : (act.imagePath || null);

      const rawCat = (
        act.activityCategory ||
        act.category ||
        act.type ||
        ""
      )
        .trim()
        .toLowerCase();
      const matchedCat = ITINERARY_ACTIVITY_CATEGORIES.find(
        (c) =>
          c.value.toLowerCase() === rawCat ||
          c.label.toLowerCase() === rawCat,
      );
      const activityCategory = matchedCat ? matchedCat.value : null;

      const rawMinutes =
        act.durationMinutes !== undefined && act.durationMinutes !== null
          ? Number(act.durationMinutes)
          : act.duration
            ? Number(parseDurationToMinutes(act.duration))
            : NaN;
      const durationMinutes =
        !isNaN(rawMinutes) && rawMinutes >= 1 ? Math.round(rawMinutes) : null;

      const rawTime = (act.startTime || act.time || "08:00").trim();
      const startTime = rawTime.length >= 5 ? rawTime.slice(0, 5) : rawTime;

      return {
        ...(preserveIds ? { id: actId } : {}),
        startTime,
        title: act.title.trim(),
        activityCategory,
        durationMinutes,
        location: act.location?.trim() || null,
        googleMapsUrl: (act.googleMapsUrl || act.mapUrl || "").trim() || null,
        description: act.description?.trim() || null,
        notes: act.notes?.trim() || null,
        imagePath: actImagePath,
      };
    });

    return {
      ...(preserveIds ? { id: dayId } : {}),
      dayNumber,
      title: day.title.trim() || `Ngày ${dayNumber}`,
      subtitle: day.subtitle?.trim() || null,
      summary: day.summary?.trim() || null,
      imagePath: dayImagePath,
      dayTips,
      activities: activitiesPayload,
    };
  });

  return {
    itineraryName: formData.title.trim(),
    locationId:
      formData.locationId && Number(formData.locationId) > 0
        ? Number(formData.locationId)
        : null,
    suitableFor: formData.suitableFor?.trim() || null,
    description: formData.description?.trim() || null,
    coverImagePath: coverImagePath || null,
    travelTips: (formData.travelTips || [])
      .map((t) => t.trim())
      .filter(Boolean),
    themeIds: formData.themeIds || [],
    days: daysPayload,
  };
}
