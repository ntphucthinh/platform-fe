import { useMediaQuery, useTheme } from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LocationStatus } from "@/constants/travelMap";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useCreateTravelLocation } from "@/hooks/travel-map/useCreateTravelLocation";
import { useDeleteTravelLocation } from "@/hooks/travel-map/useDeleteTravelLocation";
import { useTravelLocationDetail } from "@/hooks/travel-map/useTravelLocationDetail";
import { useTravelLocationList } from "@/hooks/travel-map/useTravelLocationList";
import { useUpdateTravelLocation } from "@/hooks/travel-map/useUpdateTravelLocation";
import type {
  ILocation,
  ILocationFilterState,
  ILocationFormData,
  ILocationWithDetails,
} from "@/types/pages/travel-map/travelMap";
import { filterLocations } from "@/utils/travelMapUtils";

export function useTravelMapWorkspace() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const prefersReducedMotion = useMediaQuery(
    "@media (prefers-reduced-motion: reduce)",
  );
  const [searchParams, setSearchParams] = useSearchParams();

  const initialViewMode = searchParams.get("view") === "list" ? "list" : "map";
  const rawStatus = searchParams.get("status");
  const initialStatus: LocationStatus | undefined =
    rawStatus === LocationStatus.Visited ||
    rawStatus === LocationStatus.Wishlist ||
    rawStatus?.toLowerCase() === LocationStatus.Visited ||
    rawStatus?.toLowerCase() === LocationStatus.Wishlist
      ? (rawStatus.toLowerCase() as LocationStatus)
      : undefined;
  const rawCountry = searchParams.get("country");
  const initialCountry = rawCountry ? rawCountry.toUpperCase() : null;

  // State chọn quốc gia để nhảy tới, highlight & lọc dữ liệu theo query param API
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(
    initialCountry,
  );

  // 1. Filters State (Chỉ giữ lọc quốc gia và trạng thái theo backend API)
  const [filters, setFilters] = useState<ILocationFilterState>({
    status: initialStatus,
  });

  // 2. Data Hooks: Fetch locations list (hỗ trợ lọc trực tiếp từ backend khi có filter)
  const {
    data: locations,
    total: apiTotalLocations,
    statusCounts: apiStatusCounts,
    isLoading: isLoadingLocations,
    error: locationsError,
    refetch: refetchLocations,
  } = useTravelLocationList({
    status: filters.status,
    countryCode: selectedCountryCode || undefined,
  });

  const { createLocation } = useCreateTravelLocation();
  const { updateLocation } = useUpdateTravelLocation();
  const { deleteLocation } = useDeleteTravelLocation();

  const [viewMode, setViewMode] = useState<"map" | "list">(initialViewMode);

  const rawSelected = searchParams.get("selected");
  const initialSelectedId =
    rawSelected && !isNaN(Number(rawSelected)) ? Number(rawSelected) : null;
  const [selectedLocationId, setSelectedLocationId] = useState<number | null>(
    initialSelectedId,
  );

  // Hook for single location detail
  const { data: detailData, refetch: refetchDetail } =
    useTravelLocationDetail(selectedLocationId);

  // Sync state to URL search parameters for history & back navigation retention
  useEffect(() => {
    const params = new URLSearchParams();
    if (viewMode !== "map") params.set("view", viewMode);
    if (filters.status) params.set("status", filters.status);
    if (selectedCountryCode) params.set("country", selectedCountryCode);
    if (selectedLocationId !== null)
      params.set("selected", String(selectedLocationId));

    setSearchParams(params, { replace: true });
  }, [
    viewMode,
    filters.status,
    selectedCountryCode,
    selectedLocationId,
    setSearchParams,
  ]);

  // 3. Dialog & Notification States
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<ILocation | null>(
    null,
  );

  const { showSuccess, handleShowError } = useCustomOpenNotification();

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [locationToDelete, setLocationToDelete] = useState<{
    id: number;
    name?: string;
  } | null>(null);

  // 4. Counts: Always prioritize API returned statusCounts & total
  const counts = useMemo(() => {
    if (apiStatusCounts) {
      const total =
        typeof apiTotalLocations === "number" && apiTotalLocations > 0
          ? apiTotalLocations
          : (apiStatusCounts.visited ?? 0) + (apiStatusCounts.wishlist ?? 0);

      return {
        total,
        visited: apiStatusCounts.visited ?? 0,
        wishlist: apiStatusCounts.wishlist ?? 0,
      };
    }

    let visited = 0;
    let wishlist = 0;
    for (const loc of locations) {
      if (loc.status === LocationStatus.Visited) visited++;
      else if (loc.status === LocationStatus.Wishlist) wishlist++;
    }
    return {
      total: locations.length,
      visited,
      wishlist,
    };
  }, [apiStatusCounts, apiTotalLocations, locations]);

  // Filtered locations (client-side fallback / local filter)
  const filteredLocations = useMemo(
    () =>
      filterLocations(locations, {
        status: filters.status,
        countryCode: selectedCountryCode || undefined,
      }),
    [locations, filters.status, selectedCountryCode],
  );

  // Selected Location with details: merge target from locations list and detailData
  const selectedLocationDetails = useMemo<ILocationWithDetails | null>(() => {
    if (selectedLocationId === null) return null;
    const target = locations.find((l) => l.id === selectedLocationId);
    const detail =
      detailData && detailData.id === selectedLocationId ? detailData : null;

    if (!target && !detail) return null;
    if (!detail) return target ?? null;
    if (!target) return detail;

    return {
      ...target,
      ...detail,
      memories:
        detail.memories && detail.memories.length > 0
          ? detail.memories
          : target.memories,
      itineraries:
        detail.itineraries && detail.itineraries.length > 0
          ? detail.itineraries
          : target.itineraries,
    };
  }, [selectedLocationId, detailData, locations]);

  // Handle location selection
  const handleSelectLocation = useCallback((id: number) => {
    setSelectedLocationId(id);
  }, []);

  const handleCloseDetailPanel = useCallback(() => {
    setSelectedLocationId(null);
  }, []);

  // Handlers for Add / Edit
  const handleOpenCreate = () => {
    setEditingLocation(null);
    setFormDialogOpen(true);
  };

  const handleOpenEdit = (loc: ILocationWithDetails) => {
    setEditingLocation(loc);
    setFormDialogOpen(true);
  };

  const handleFormSubmit = async (formData: ILocationFormData) => {
    if (editingLocation) {
      const {
        data: updated,
        error,
        rawError,
      } = await updateLocation(editingLocation.id, formData);
      if (error) {
        handleShowError(rawError || error, "Không thể cập nhật địa điểm.");
        return { success: false, error };
      }
      if (updated) {
        await Promise.all([refetchLocations(), refetchDetail()]);
        showSuccess("Đã cập nhật địa điểm thành công!");
        return { success: true };
      }
      return { success: false, error: "Không thể cập nhật địa điểm" };
    } else {
      const { data: created, error, rawError } = await createLocation(formData);
      if (error) {
        handleShowError(rawError || error, "Không thể tạo mới địa điểm.");
        return { success: false, error };
      }
      if (created) {
        setSelectedLocationId(created.id);
        await refetchLocations();
        showSuccess("Đã thêm địa điểm vào bản đồ!");
        return { success: true };
      }
      return { success: false, error: "Không thể tạo mới địa điểm" };
    }
  };

  // Handlers for Delete
  const handleRequestDelete = (id: number, name?: string) => {
    const loc = locations.find((l) => l.id === id);
    setLocationToDelete({
      id,
      name: name || loc?.locationName || loc?.name || "",
    });
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (locationToDelete) {
      const { success, error, rawError } = await deleteLocation(
        locationToDelete.id,
      );
      if (error) {
        handleShowError(rawError || error, "Không thể xóa địa điểm.");
      } else if (success) {
        if (selectedLocationId === locationToDelete.id) {
          setSelectedLocationId(null);
        }
        await refetchLocations();
        showSuccess("Đã xóa địa điểm thành công!");
      }
    }
    setDeleteConfirmOpen(false);
    setLocationToDelete(null);
  };

  const handleResetFilters = () => {
    setFilters({
      status: undefined,
    });
    setSelectedCountryCode(null);
  };

  return {
    isMobile,
    prefersReducedMotion,
    selectedCountryCode,
    setSelectedCountryCode,
    filters,
    setFilters,
    locations,
    isLoadingLocations,
    locationsError,
    viewMode,
    setViewMode,
    selectedLocationId,
    formDialogOpen,
    setFormDialogOpen,
    editingLocation,
    setEditingLocation,
    deleteConfirmOpen,
    setDeleteConfirmOpen,
    setLocationToDelete,
    counts,
    filteredLocations,
    selectedLocationDetails,
    handleSelectLocation,
    handleCloseDetailPanel,
    handleOpenCreate,
    handleOpenEdit,
    handleFormSubmit,
    handleRequestDelete,
    handleConfirmDelete,
    handleResetFilters,
  };
}
