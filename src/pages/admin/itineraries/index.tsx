import React, { useState } from "react";
import { useCustomOpenNotification } from "@/hooks/common/useCustomOpenNotification";
import {
  Box,
  Typography,
  Card,
  TextField,
  InputAdornment,
  Button,
  Tooltip,
  Avatar,
  Chip,
  Autocomplete,
  CircularProgress,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import SearchIcon from "@mui/icons-material/Search";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import { useNavigate } from "react-router-dom";
import { HeaderTitle } from "@/components/ui/header/headerTitle";
import { tableSx } from "@/components/ui/table/tableStyles";
import { useItineraryList } from "@/hooks/itineraries/useItineraryList";
import { useDeleteItinerary } from "@/hooks/itineraries/useDeleteItinerary";
import { useExportItinerary } from "@/hooks/itineraries/useExportItinerary";
import { useTravelLocationSelection } from "@/hooks/selections/useTravelLocationSelection";
import type { IItineraryListItem } from "@/types/pages/itineraries/itinerary";
import { DeleteConfirmDialog } from "@/components/common/deleteConfirmDialog";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";
import { ItineraryCard } from "@/components/pages/itineraries/itineraryCard";
import { CardPagination } from "@/components/ui/pagination/cardPagination";

function CustomNoRowsOverlay() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        py: 4,
        px: 2,
        textAlign: "center",
      }}
    >
      <Typography variant="body1" sx={{ fontWeight: 600, color: "text.primary" }}>
        Không tìm thấy lịch trình nào
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
        Chưa có dữ liệu phù hợp với từ khóa hoặc bộ lọc đã chọn.
      </Typography>
    </Box>
  );
}

export const ItineraryListPage: React.FC = () => {
  const navigate = useNavigate();
  const { resolveSrc, markFailed } = useThemeImageFallback();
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

  // Delete & export states
  const [itemToDelete, setItemToDelete] = useState<IItineraryListItem | null>(
    null,
  );
  const [exportingId, setExportingId] = useState<number | null>(null);

  // Filtered dataset: API handles filtering by locationId; name search is temporarily not handled
  const filteredItineraries = itineraries;
  const visibleMobileItineraries = filteredItineraries;

  const selectedLocation =
    destinationFilter !== ""
      ? travelLocationsSelections.find(
          (loc) => Number(loc.value) === Number(destinationFilter),
        ) ?? null
      : null;

  const isFiltered =
    searchTerm !== "" ||
    destinationFilter !== "";

  const handleResetFilters = () => {
    setSearchTerm("");
    setDestinationFilter("");
  };

  const handleCreate = () => {
    navigate("/admin/itineraries/create");
  };

  const handleEdit = (item: IItineraryListItem) => {
    navigate(`/admin/itineraries/${item.id}/edit`);
  };

  const handlePreview = (item: IItineraryListItem) => {
    navigate(`/admin/itineraries/${item.id}/detail`);
  };

  const handleExport = async (item: IItineraryListItem) => {
    if (exportingId !== null) return;
    setExportingId(item.id);
    try {
      const result = await exportItinerary(item.id, item.title);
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
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    const { success, error: delError, rawError } = await deleteItinerary(itemToDelete.id);
    if (success) {
      showSuccess("Đã xóa lịch trình thành công.");
      setItemToDelete(null);
      await refetch();
    } else {
      handleShowError(rawError || delError, "Xóa lịch trình thất bại.");
      setItemToDelete(null);
    }
  };

  const columns: GridColDef<IItineraryListItem>[] = [
    {
      field: "coverImage",
      headerName: "Lịch trình",
      flex: 2,
      minWidth: 260,
      renderCell: ({ row }) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 1 }}>
          <Avatar
            variant="rounded"
            src={resolveSrc(row.coverImage)}
            alt={row.title}
            slotProps={{
              img: {
                onError: () => markFailed(row.coverImage),
              },
            }}
            sx={{
              width: 48,
              height: 44,
              borderRadius: "8px",
              bgcolor: "action.hover",
              flexShrink: 0,
            }}
          />
          <Box sx={{ minWidth: 0 }}>
            <Typography
              noWrap
              sx={{
                fontWeight: 600,
                color: "text.primary",
                fontSize: "13.5px",
                lineHeight: 1.3,
              }}
            >
              {row.title}
            </Typography>
            <Typography
              noWrap
              sx={{
                color: "text.secondary",
                fontSize: "12px",
                mt: 0.25,
              }}
            >
              {row.description}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      field: "destination",
      headerName: "Địa điểm",
      flex: 1.2,
      minWidth: 150,
      renderCell: ({ value }) => (
        <Typography
          noWrap
          sx={{
            color: "text.secondary",
            fontSize: "13px",
            fontWeight: 500,
          }}
        >
          {(value as string) || "—"}
        </Typography>
      ),
    },
    {
      field: "duration",
      headerName: "Thời lượng",
      width: 130,
      renderCell: ({ value }) => (
        <Typography
          noWrap
          sx={{
            color: "text.primary",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          {(value as string) || "—"}
        </Typography>
      ),
    },
    {
      field: "activityCount",
      headerName: "Hoạt động",
      width: 130,
      align: "center",
      headerAlign: "center",
      renderCell: ({ value }) => (
        <Chip
          label={`${value} hoạt động`}
          size="small"
          sx={{
            bgcolor: "action.hover",
            color: "text.primary",
            fontWeight: 700,
            fontSize: "0.75rem",
            borderRadius: "6px",
          }}
        />
      ),
    },
    {
      field: "actions",
      headerName: "Thao tác",
      width: 184,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      align: "center",
      headerAlign: "center",
      renderCell: ({ row }) => {
        const isRowExporting = exportingId === row.id;
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Tooltip title="Chi tiết lịch trình">
              <Button
                variant="outlined"
                color="primary"
                aria-label="Chi tiết lịch trình"
                onClick={() => handlePreview(row)}
                sx={(theme) => ({
                  minWidth: 0,
                  width: { xs: 36, sm: 34 },
                  height: { xs: 36, sm: 34 },
                  p: 0,
                  borderRadius: "8px",
                  borderColor: alpha(theme.palette.primary.main, 0.4),
                })}
              >
                <VisibilityOutlinedIcon sx={{ fontSize: 17 }} />
              </Button>
            </Tooltip>

            <Tooltip title="Xuất lịch trình">
              <Button
                variant="outlined"
                color="primary"
                aria-label={`Xuất lịch trình ${row.title}`}
                disabled={exportingId !== null}
                onClick={() => handleExport(row)}
                sx={(theme) => ({
                  minWidth: 0,
                  width: { xs: 36, sm: 34 },
                  height: { xs: 36, sm: 34 },
                  p: 0,
                  borderRadius: "8px",
                  borderColor: alpha(theme.palette.primary.main, 0.4),
                })}
              >
                {isRowExporting ? (
                  <CircularProgress size={15} color="inherit" />
                ) : (
                  <FileDownloadOutlinedIcon sx={{ fontSize: 17 }} />
                )}
              </Button>
            </Tooltip>

            <Tooltip title="Chỉnh sửa lịch trình">
              <Button
                variant="contained"
                color="primary"
                aria-label="Chỉnh sửa lịch trình"
                onClick={() => handleEdit(row)}
                sx={{
                  minWidth: 0,
                  width: { xs: 36, sm: 34 },
                  height: { xs: 36, sm: 34 },
                  p: 0,
                  borderRadius: "8px",
                  boxShadow: "none",
                }}
              >
                <EditOutlinedIcon sx={{ fontSize: 17 }} />
              </Button>
            </Tooltip>

            <Tooltip title="Xóa lịch trình">
              <Button
                variant="contained"
                color="error"
                aria-label="Xóa lịch trình"
                onClick={() => setItemToDelete(row)}
                sx={{
                  minWidth: 0,
                  width: { xs: 36, sm: 34 },
                  height: { xs: 36, sm: 34 },
                  p: 0,
                  borderRadius: "8px",
                  boxShadow: "none",
                }}
              >
                <DeleteOutlinedIcon sx={{ fontSize: 17 }} />
              </Button>
            </Tooltip>
          </Box>
        );
      },
    },
  ];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.5, sm: 2 } }}>
      <HeaderTitle>Lịch trình du lịch</HeaderTitle>

      {/* 5.1 Unified Distilled Control Bar */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 1.25, sm: 1.5 },
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.5,
          borderRadius: "12px",
          border: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        {/* Left Filters */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            flexWrap: "wrap",
            flex: 1,
            minWidth: 0,
          }}
        >
          <TextField
            placeholder="Tìm theo tên lịch trình hoặc địa điểm..."
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon
                      fontSize="small"
                      sx={{ color: "text.secondary" }}
                    />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              minWidth: 220,
              flex: { xs: "1 1 100%", sm: "0 1 280px" },
              "& .MuiOutlinedInput-root": {
                height: "40px !important",
                minHeight: "40px !important",
                maxHeight: "40px !important",
                boxSizing: "border-box",
                borderRadius: "8px",
                bgcolor: "background.default",
                fontSize: "0.875rem",
              },
              "& .MuiOutlinedInput-input": {
                py: "0 !important",
                fontSize: "0.875rem",
              },
            }}
          />

          {/* Destination Filter */}
          <Autocomplete<
            { label: string; value: string | number },
            false,
            false,
            false
          >
            size="small"
            options={travelLocationsSelections}
            getOptionLabel={(option) => option.label}
            value={selectedLocation}
            isOptionEqualToValue={(option, value) =>
              Number(option.value) === Number(value.value)
            }
            onChange={(_, newValue) => {
              setDestinationFilter(newValue ? Number(newValue.value) : "");
            }}
            sx={{
              width: { xs: "100%", sm: 220, md: 230 },
              flexShrink: 0,
              "& .MuiOutlinedInput-root": {
                height: "40px !important",
                minHeight: "40px !important",
                maxHeight: "40px !important",
                boxSizing: "border-box",
                borderRadius: "8px",
                bgcolor: "background.default",
                fontSize: "0.875rem",
                "& .MuiOutlinedInput-input": {
                  py: "0 !important",
                  fontSize: "0.875rem",
                },
                "& .MuiAutocomplete-input": {
                  py: "0 !important",
                  fontSize: "0.875rem",
                },
              },
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Địa điểm..."
                size="small"
                slotProps={{
                  ...params.slotProps,
                  input: {
                    ...params.slotProps?.input,
                    startAdornment: (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          pl: 0.25,
                          pr: 0.5,
                          color: "text.disabled",
                        }}
                      >
                        <LocationOnOutlinedIcon sx={{ fontSize: 18, mr: 0.5 }} />
                        {params.slotProps?.input?.startAdornment}
                      </Box>
                    ),
                  },
                }}
              />
            )}
          />

          {/* Reset button */}
          {isFiltered && (
            <Button
              variant="text"
              size="small"
              startIcon={<FilterAltOffIcon sx={{ fontSize: 17 }} />}
              onClick={handleResetFilters}
              sx={{
                height: 40,
                borderRadius: "8px",
                textTransform: "none",
                color: "text.secondary",
                fontWeight: 600,
                fontSize: "0.875rem",
                px: 1.25,
                "&:hover": { color: "text.primary", bgcolor: "action.hover" },
              }}
            >
              Xóa lọc
            </Button>
          )}
        </Box>

        {/* Right: Create Action */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            flexShrink: 0,
            width: { xs: "100%", md: "auto" },
            justifyContent: "flex-end",
          }}
        >
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleCreate}
            sx={{
              width: { xs: "100%", sm: "auto" },
              height: 40,
              minHeight: 40,
              maxHeight: 40,
              px: 2,
              borderRadius: "8px",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.85rem",
              whiteSpace: "nowrap",
              flexShrink: 0,
              boxShadow: "0 1px 3px 0 rgba(25, 118, 210, 0.25)",
              "&:hover": {
                boxShadow: "0 2px 6px 0 rgba(25, 118, 210, 0.35)",
              },
            }}
          >
            Tạo lịch trình
          </Button>
        </Box>
      </Card>

      {/* 5.4 DataGrid (Desktop sm+) */}
      <Card
        elevation={0}
        sx={{
          display: { xs: "none", sm: "block" },
          width: "100%",
          bgcolor: "background.paper",
          borderRadius: "12px",
          border: 1,
          borderColor: "divider",
          overflow: "hidden",
        }}
      >
        <DataGrid
          rows={filteredItineraries}
          columns={columns}
          getRowId={(row) => row.id}
          loading={isLoading}
          paginationMode="server"
          rowCount={total}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          pageSizeOptions={[5, 10, 20]}
          rowHeight={64}
          columnHeaderHeight={48}
          autoHeight
          disableColumnMenu
          disableColumnSelector
          disableDensitySelector
          disableRowSelectionOnClick
          slots={{
            noRowsOverlay: CustomNoRowsOverlay,
          }}
          sx={tableSx}
        />
      </Card>

      {/* 5.5 Mobile Card Grid & Pagination (xs only) */}
      <Box
        sx={{
          display: { xs: "flex", sm: "none" },
          flexDirection: "column",
          gap: 1.5,
          width: "100%",
        }}
      >
        {total === 0 ? (
          <Card
            elevation={0}
            sx={{
              borderRadius: "12px",
              border: "1px dashed",
              borderColor: "divider",
              bgcolor: "background.default",
              p: 4,
              textAlign: "center",
            }}
          >
            <Typography
              variant="body1"
              sx={{ fontWeight: 600, color: "text.primary" }}
            >
              Không tìm thấy lịch trình nào
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
              Chưa có dữ liệu phù hợp với từ khóa hoặc bộ lọc đã chọn.
            </Typography>
          </Card>
        ) : (
          <>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 1.25,
                width: "100%",
              }}
            >
              {visibleMobileItineraries.map((item) => (
                <ItineraryCard
                  key={item.id}
                  item={item}
                  onView={handlePreview}
                  onEdit={handleEdit}
                  onDelete={(it) => setItemToDelete(it)}
                  onExport={handleExport}
                  isExporting={exportingId === item.id}
                />
              ))}
            </Box>

            {/* Mobile Pagination */}
            <CardPagination
              mode="mobile-only"
              page={page}
              totalItems={total}
              perPage={perPage}
              itemLabel="lịch trình"
              onPageChange={setPage}
              isLoading={isLoading}
            />
          </>
        )}
      </Box>

      {/* Delete Confirmation Modal */}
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
