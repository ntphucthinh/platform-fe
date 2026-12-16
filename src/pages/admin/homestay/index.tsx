import React, { useState, useMemo, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { Alert, Box, Button } from "@mui/material";
import { HeaderTitle } from "@/components/ui/header/headerTitle";
import { DeleteConfirmDialog } from "@/components/common/deleteConfirmDialog";
import { AdminHomestayToolbar } from "@/components/pages/homestay/adminHomestayToolbar";
import { AdminHomestayTable } from "@/components/pages/homestay/adminHomestayTable";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import { useHomestayList } from "@/hooks/homestays/useHomestayList";
import { useCreateHomestay } from "@/hooks/homestays/useCreateHomestay";
import { useUpdateHomestay } from "@/hooks/homestays/useUpdateHomestay";
import { useDeleteHomestay } from "@/hooks/homestays/useDeleteHomestay";
import { filterHomestays } from "@/utils/homestayUtils";
import type {
  IHomestayFormData,
  IHomestayItem,
} from "@/types/pages/homestay/homestay";

const HomestayFormDialog = React.lazy(
  () => import("@/components/pages/homestay/homestayFormDialog"),
);
const HomestayDetailDialog = React.lazy(
  () => import("@/components/pages/homestay/homestayDetailDialog"),
);

export const AdminHomestayPage: React.FC = () => {
  const {
    data: homestays,
    total,
    page,
    pageSize,
    setPage,
    paginationModel,
    setPaginationModel,
    isLoading,
    error: fetchError,
    refetch: loadHomestays,
  } = useHomestayList();
  const { createHomestay } = useCreateHomestay();
  const { updateHomestay } = useUpdateHomestay();
  const { deleteHomestay, isLoading: isDeleting } = useDeleteHomestay();
  const { showSuccess, handleShowError } = useCustomOpenNotification();

  const [searchTerm, setSearchTerm] = useState("");

  const location = useLocation();
  const initialOpenCreate = Boolean(
    (location.state as { openCreate?: boolean } | null)?.openCreate,
  );

  const [formDialogOpen, setFormDialogOpen] = useState(initialOpenCreate);
  const [selectedHomestay, setSelectedHomestay] =
    useState<IHomestayItem | null>(null);

  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [homestayToView, setHomestayToView] = useState<IHomestayItem | null>(
    null,
  );

  const [homestayToDelete, setHomestayToDelete] =
    useState<IHomestayItem | null>(null);

  const isSearching = Boolean(searchTerm.trim());

  const filteredHomestays = useMemo(
    () => filterHomestays(homestays, searchTerm),
    [homestays, searchTerm],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchTerm(value);
      setPage(1);
    },
    [setPage],
  );

  const handleOpenCreate = useCallback(() => {
    setSelectedHomestay(null);
    setFormDialogOpen(true);
  }, []);

  const handleOpenEdit = useCallback((item: IHomestayItem) => {
    setSelectedHomestay(item);
    setFormDialogOpen(true);
  }, []);

  const handleOpenView = useCallback((item: IHomestayItem) => {
    setHomestayToView(item);
    setDetailDialogOpen(true);
  }, []);

  const handleRequestDelete = useCallback((item: IHomestayItem) => {
    setHomestayToDelete(item);
  }, []);

  const handleConfirmDelete = async () => {
    if (!homestayToDelete) return;
    const { success, error, rawError } = await deleteHomestay(
      homestayToDelete.id,
    );

    if (success) {
      showSuccess("Đã xóa homestay thành công");
      setHomestayToDelete(null);
      await loadHomestays();
    } else {
      handleShowError(rawError || error, "Không thể xóa homestay.");
    }
  };

  const handleFormSubmit = async (
    formData: IHomestayFormData,
    onProgress?: (completed: number, total: number) => void,
  ) => {
    if (selectedHomestay) {
      const { error, rawError } = await updateHomestay(
        selectedHomestay.id,
        formData,
        onProgress,
      );

      if (error) {
        handleShowError(rawError || error, "Không thể cập nhật homestay.");
        return;
      }

      showSuccess("Cập nhật homestay thành công");
    } else {
      const { error, rawError } = await createHomestay(formData, onProgress);

      if (error) {
        handleShowError(rawError || error, "Không thể tạo homestay.");
        return;
      }

      showSuccess("Tạo homestay thành công");
    }

    setFormDialogOpen(false);
    await loadHomestays();
  };

  return (
    <Box
      sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.5, sm: 2 } }}
    >
      <HeaderTitle>Quản Lý Homestay</HeaderTitle>

      {fetchError && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => void loadHomestays()}
            >
              Thử lại
            </Button>
          }
          sx={{ borderRadius: "10px" }}
        >
          {fetchError}
        </Alert>
      )}

      <AdminHomestayToolbar
        searchTerm={searchTerm}
        isLoading={isLoading}
        onSearchChange={handleSearchChange}
        onRefresh={() => void loadHomestays()}
        onCreate={handleOpenCreate}
      />

      <AdminHomestayTable
        rows={filteredHomestays}
        total={total}
        page={page}
        pageSize={pageSize}
        isSearching={isSearching}
        isLoading={isLoading}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        onPageChange={setPage}
        onView={handleOpenView}
        onEdit={handleOpenEdit}
        onDelete={handleRequestDelete}
      />

      {formDialogOpen && (
        <React.Suspense fallback={null}>
          <HomestayFormDialog
            key={
              selectedHomestay?.id
                ? `edit-${selectedHomestay.id}`
                : "create-new"
            }
            open={formDialogOpen}
            initialData={selectedHomestay}
            onClose={() => setFormDialogOpen(false)}
            onSubmit={handleFormSubmit}
          />
        </React.Suspense>
      )}

      {detailDialogOpen && (
        <React.Suspense fallback={null}>
          <HomestayDetailDialog
            open={detailDialogOpen}
            homestay={homestayToView}
            onClose={() => setDetailDialogOpen(false)}
          />
        </React.Suspense>
      )}

      <DeleteConfirmDialog
        open={Boolean(homestayToDelete)}
        title="Xóa Homestay"
        message="Bạn có chắc chắn muốn xóa homestay này? Hành động này không thể hoàn tác."
        loading={isDeleting}
        onClose={() => setHomestayToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  );
};

export default AdminHomestayPage;
