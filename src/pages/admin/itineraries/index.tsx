import React, { useState, useCallback } from "react";
import { Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { HeaderTitle } from "@/components/ui/header/headerTitle";
import { DeleteConfirmDialog } from "@/components/common/deleteConfirmDialog";
import { ItineraryFilterToolbar } from "@/components/pages/itineraries/itineraryFilterToolbar";
import { ItineraryTableSection } from "@/components/pages/itineraries/itineraryTableSection";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useItineraryList } from "@/hooks/itineraries/useItineraryList";
import { useDeleteItinerary } from "@/hooks/itineraries/useDeleteItinerary";
import { useExportItinerary } from "@/hooks/itineraries/useExportItinerary";
import { useTravelLocationSelection } from "@/hooks/selections/useTravelLocationSelection";
import type { IItineraryListItem } from "@/types/pages/itineraries/itinerary";

export const ItineraryListPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [destinationFilter, setDestinationFilter] = useState<number | "">("");

  const locationIdParam =
    destinationFilter !== "" ? destinationFilter : undefined;

  const {
    data: itineraries,
    total,
    page,
    perPage,
    setPage,
    paginationModel,
    setPaginationModel,
    isLoading,
    refetch,
  } = useItineraryList({
    locationId: locationIdParam,
  });
  const { deleteItinerary, isLoading: isDeleting } = useDeleteItinerary();
  const { exportItinerary } = useExportItinerary();
  const { travelLocationsSelections } = useTravelLocationSelection();
  const { showSuccess, handleShowError } = useCustomOpenNotification();

  const [itemToDelete, setItemToDelete] = useState<IItineraryListItem | null>(
    null,
  );
  const [exportingId, setExportingId] = useState<number | null>(null);

  const selectedLocation =
    destinationFilter !== ""
      ? travelLocationsSelections.find(
          (loc) => Number(loc.value) === Number(destinationFilter),
        ) ?? null
      : null;

  const isFiltered = searchTerm !== "" || destinationFilter !== "";

  const handleResetFilters = useCallback(() => {
    setSearchTerm("");
    setDestinationFilter("");
  }, []);

  const handleCreate = useCallback(() => {
    navigate("/admin/itineraries/create");
  }, [navigate]);

  const handleEdit = useCallback(
    (item: IItineraryListItem) => {
      navigate(`/admin/itineraries/${item.id}/edit`);
    },
    [navigate],
  );

  const handlePreview = useCallback(
    (item: IItineraryListItem) => {
      navigate(`/admin/itineraries/${item.id}/detail`);
    },
    [navigate],
  );

  const handleExport = useCallback(
    async (item: IItineraryListItem) => {
      if (exportingId !== null) return;
      setExportingId(item.id);
      try {
        const result = await exportItinerary(item.id, item.itineraryName);
        if (result.success) {
          showSuccess("Xuất lịch trình thành công.");
        } else {
          handleShowError(
            result.rawError ?? result.error,
            "Xuất lịch trình thất bại.",
          );
        }
      } finally {
        setExportingId(null);
      }
    },
    [exportItinerary, exportingId, handleShowError, showSuccess],
  );

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    const { success, error: delError, rawError } = await deleteItinerary(
      itemToDelete.id,
    );
    if (success) {
      showSuccess("Đã xóa lịch trình thành công.");
      setItemToDelete(null);
      await refetch();
    } else {
      handleShowError(rawError || delError, "Xóa lịch trình thất bại.");
      setItemToDelete(null);
    }
  };

  return (
    <Box
      sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.5, sm: 2 } }}
    >
      <HeaderTitle>Lịch trình du lịch</HeaderTitle>

      <ItineraryFilterToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        travelLocationsSelections={travelLocationsSelections}
        selectedLocation={selectedLocation}
        onLocationChange={setDestinationFilter}
        isFiltered={isFiltered}
        onResetFilters={handleResetFilters}
        onCreate={handleCreate}
      />

      <ItineraryTableSection
        rows={itineraries}
        total={total}
        page={page}
        perPage={perPage}
        isLoading={isLoading}
        exportingId={exportingId}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        onPageChange={setPage}
        onView={handlePreview}
        onEdit={handleEdit}
        onExport={(item) => void handleExport(item)}
        onDelete={setItemToDelete}
      />

      <DeleteConfirmDialog
        open={Boolean(itemToDelete)}
        title="Xóa Lịch Trình"
        message="Bạn có chắc chắn muốn xóa lịch trình này? Thao tác này không thể hoàn tác."
        loading={isDeleting}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  );
};

export default ItineraryListPage;
