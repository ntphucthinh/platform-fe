import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useTravelLocationDetail } from "@/hooks/travel-map/useTravelLocationDetail";
import { useTravelLocationList } from "@/hooks/travel-map/useTravelLocationList";
import { useUpdateTravelLocation } from "@/hooks/travel-map/useUpdateTravelLocation";
import type { ILocationFormData } from "@/types/pages/travel-map/travelMap";

export function useTravelMapDetailWorkspace() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const routerLocation = useLocation();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    const state = routerLocation.state as { from?: string } | null;
    if (state?.from) {
      navigate(state.from);
    } else {
      navigate("/admin/travel-map");
    }
  };

  const numericId = id && !isNaN(Number(id)) ? Number(id) : null;
  const {
    data: details,
    isLoading,
    error,
    refetch,
  } = useTravelLocationDetail(numericId);
  const { data: allLocations } = useTravelLocationList();
  const { updateLocation } = useUpdateTravelLocation();

  const { showSuccess, handleShowError } = useCustomOpenNotification();
  const [formDialogOpen, setFormDialogOpen] = useState(false);

  const handleEditSubmit = async (formData: ILocationFormData) => {
    if (!numericId) return;
    const {
      data: updated,
      error: updateErr,
      rawError,
    } = await updateLocation(numericId, formData);
    if (updated) {
      showSuccess("Cập nhật điểm đến thành công!");
      setFormDialogOpen(false);
      refetch();
    } else {
      handleShowError(rawError || updateErr, "Cập nhật điểm đến thất bại");
    }
  };

  return {
    handleBack,
    details,
    isLoading,
    error,
    refetch,
    allLocations,
    formDialogOpen,
    setFormDialogOpen,
    handleEditSubmit,
  };
}
