import { useCallback, useEffect, useMemo, useState } from "react";
import { useCountryBoundaries } from "@/hooks/common/useCountryBoundaries";
import {
  useCountries,
  useGlobalGeo,
  type IGlobalCountry,
} from "@/hooks/common/useGlobalGeo";
import { useLocationCoverImage } from "@/hooks/travel-map/useLocationCoverImage";
import { validateLocationFormData } from "@/schemas/travel-map/travelLocationSchema";
import type {
  ILocation,
  ILocationFormData,
} from "@/types/pages/travel-map/travelMap";
import { getInitialLocationFormData } from "@/utils/travelLocationFormUtils";
import { getGoogleMapsUrl } from "@/utils/travelMapUtils";

export { getInitialLocationFormData } from "@/utils/travelLocationFormUtils";

export type LocationFormSubmitResult =
  | { success: boolean; error?: string | null }
  | boolean
  | void;

export interface UseLocationFormOptions {
  initialData?: ILocation | null;
  onSubmit: (
    formData: ILocationFormData,
  ) => Promise<LocationFormSubmitResult> | LocationFormSubmitResult;
  onClose: () => void;
}

export interface IUseLocationFormReturn {
  isEdit: boolean;
  selectedCountry: IGlobalCountry | null;
  allCountries: IGlobalCountry[];
  formData: ILocationFormData;
  setFormData: React.Dispatch<React.SetStateAction<ILocationFormData>>;
  errors: Record<string, string>;
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  locationWarning: string | null;
  setLocationWarning: (warning: string | null) => void;
  isSubmitting: boolean;
  initialCoordinates: { lat: number; lng: number } | null;

  // File upload state & handlers
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  isDragging: boolean;
  imageError: string | null;
  handleFileInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  handleRemoveImage: () => void;

  // Handlers
  handleCountryChange: (newCountry: IGlobalCountry | null) => void;
  handleLocationSelect: (lat: number, lng: number) => void;
  handleSave: () => Promise<void>;
}

export function useLocationForm({
  initialData,
  onSubmit,
  onClose,
}: UseLocationFormOptions): IUseLocationFormReturn {
  const { loadCountryBoundaries } = useCountryBoundaries();
  const isEdit = Boolean(initialData);
  const { findCountry, findLegacyDestination } = useGlobalGeo();

  // Xác định Quốc gia ban đầu khi mở form
  const initialResolved = useMemo<{
    country: IGlobalCountry | null;
  }>(() => {
    if (!initialData) return { country: null };

    if (initialData.countryCode) {
      const c = findCountry(initialData.countryCode) || null;
      if (c) return { country: c };
    }

    const legacy = findLegacyDestination(
      initialData.locationName || initialData.name || initialData.address,
    );
    if (legacy) {
      return { country: legacy.country };
    }

    return { country: null };
  }, [initialData, findCountry, findLegacyDestination]);

  // Tọa độ gốc ban đầu khi chỉnh sửa địa điểm
  const initialCoordinates = useMemo<{
    lat: number;
    lng: number;
  } | null>(() => {
    if (
      initialData &&
      initialData.latitude !== null &&
      initialData.latitude !== undefined &&
      !isNaN(Number(initialData.latitude)) &&
      initialData.longitude !== null &&
      initialData.longitude !== undefined &&
      !isNaN(Number(initialData.longitude))
    ) {
      return {
        lat: Number(initialData.latitude),
        lng: Number(initialData.longitude),
      };
    }
    return null;
  }, [initialData]);

  const [selectedCountry, setSelectedCountry] = useState<IGlobalCountry | null>(
    initialResolved.country,
  );

  const allCountries = useCountries();

  const [formData, setFormData] = useState<ILocationFormData>(() =>
    getInitialLocationFormData(initialData, initialResolved.country),
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [locationWarning, setLocationWarning] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tải trước dữ liệu GeoJSON ranh giới các quốc gia
  useEffect(() => {
    loadCountryBoundaries();
  }, [loadCountryBoundaries]);

  const {
    fileInputRef,
    isDragging,
    imageError,
    handleFileInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleRemoveImage,
  } = useLocationCoverImage(setFormData);

  // Xử lý khi thay đổi Quốc gia
  const handleCountryChange = (newCountry: IGlobalCountry | null) => {
    setSelectedCountry(newCountry);
    setLocationWarning(null);

    setFormData((prev) => ({
      ...prev,
      countryCode: newCountry?.iso2,
      countryName: newCountry?.name,
      latitude: "",
      longitude: "",
      googleMapsUrl: "",
    }));

    setErrors((prev) => {
      const next = { ...prev };
      delete next.country;
      delete next.coordinates;
      return next;
    });
  };

  // Xử lý khi người dùng click hoặc kéo ghim trên bản đồ để chọn tọa độ
  const handleLocationSelect = useCallback((lat: number, lng: number) => {
    const autoMapUrl = getGoogleMapsUrl(lat, lng) || "";
    setFormData((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
      googleMapsUrl:
        !prev.googleMapsUrl ||
        prev.googleMapsUrl.startsWith("https://www.google.com/maps?q=")
          ? autoMapUrl
          : prev.googleMapsUrl,
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.coordinates;
      return next;
    });
  }, []);

  const validate = (): boolean => {
    const { isValid, errors: validationErrors } = validateLocationFormData(
      formData,
      selectedCountry,
    );
    setErrors(validationErrors);
    return isValid;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const result = await onSubmit(formData);
      if (typeof result === "object" && result !== null) {
        if (!result.success) {
          return;
        }
        onClose();
      } else if (result === false) {
        return;
      } else {
        onClose();
      }
    } catch {
      // Toast notification tại trang cha sẽ hiển thị thông báo lỗi
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isEdit,
    selectedCountry,
    allCountries,
    formData,
    setFormData,
    errors,
    setErrors,
    locationWarning,
    setLocationWarning,
    isSubmitting,
    initialCoordinates,

    // File upload state & handlers
    fileInputRef,
    isDragging,
    imageError,
    handleFileInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleRemoveImage,

    // Handlers
    handleCountryChange,
    handleLocationSelect,
    handleSave,
  };
}
