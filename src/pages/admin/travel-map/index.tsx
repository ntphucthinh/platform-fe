import { Alert, Box, CircularProgress } from "@mui/material";
import { DeleteConfirmDialog } from "@/components/common/deleteConfirmDialog";
import { LocationDetailPanel } from "@/components/pages/travel-map/locationDetailPanel";
import { LocationFormDialog } from "@/components/pages/travel-map/locationFormDialog";
import { TravelLeafletMap } from "@/components/pages/travel-map/travelLeafletMap";
import { TravelMapHeader } from "@/components/pages/travel-map/travelMapHeader";
import { TravelMapListView } from "@/components/pages/travel-map/travelMapListView";
import { HeaderTitle } from "@/components/ui/header/headerTitle";
import { useTravelMapWorkspace } from "@/hooks/travel-map/useTravelMapWorkspace";

export function TravelMapPage() {
  const {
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
  } = useTravelMapWorkspace();
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 1.25, sm: 2 },
        width: "100%",
        flex: 1,
        minHeight: 0,
        pb: viewMode === "map" ? { xs: 0, sm: 4 } : { xs: 2, sm: 4 },
      }}
    >
      <HeaderTitle>Bản đồ hành trình</HeaderTitle>

      {/* 1. Unified Distilled Toolbar */}
      <TravelMapHeader
        totalLocations={counts.total}
        visitedLocations={counts.visited}
        wishlistLocations={counts.wishlist}
        selectedStatus={filters.status}
        selectedCountryCode={selectedCountryCode}
        onStatusChange={(status) => setFilters({ status })}
        onSelectCountry={setSelectedCountryCode}
        onResetFilters={handleResetFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenCreate={handleOpenCreate}
      />

      {/* Error state if fetch failed */}
      {locationsError && (
        <Alert severity="error" sx={{ borderRadius: "10px" }}>
          Lỗi khi tải danh sách địa điểm: {locationsError}
        </Alert>
      )}

      {/* Loading state indicator */}
      {isLoadingLocations && locations.length === 0 ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: 400,
            bgcolor: "background.paper",
            borderRadius: "16px",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <CircularProgress size={36} />
        </Box>
      ) : viewMode === "map" ? (
        /* 2. Main Workspace Area: Map or List View */
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 2.5,
            flex: 1,
            minHeight: { xs: 360, sm: 550, md: 660 },
            height: {
              xs: "calc(100dvh - 215px - env(safe-area-inset-bottom, 0px))",
              sm: "calc(100dvh - 235px)",
              md: "calc(100vh - 185px)",
            },
            maxHeight: {
              md: "calc(100vh - 185px)",
            },
            alignItems: "stretch",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Leaflet Map Canvas (70% width on desktop when panel open, 100% when closed) */}
          <Box
            sx={{
              flex: selectedLocationDetails
                ? { xs: "1 1 auto", md: "0 0 calc(70% - 14px)" }
                : "1 1 100%",
              width: selectedLocationDetails
                ? { xs: "100%", md: "calc(70% - 14px)" }
                : "100%",
              minWidth: 0,
              height: "100%",
              maxHeight: "100%",
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              transition: prefersReducedMotion
                ? "none"
                : "width 320ms cubic-bezier(0.22, 1, 0.36, 1), flex 320ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <TravelLeafletMap
              locations={filteredLocations}
              selectedLocationId={selectedLocationId}
              onSelectLocation={handleSelectLocation}
              onSwitchToList={() => setViewMode("list")}
              panelOpen={Boolean(selectedLocationDetails)}
              selectedCountryCode={selectedCountryCode}
            />
          </Box>

          {/* Location Detail Panel */}
          <LocationDetailPanel
            location={selectedLocationDetails}
            open={Boolean(selectedLocationDetails)}
            onClose={handleCloseDetailPanel}
            onEdit={handleOpenEdit}
            onDelete={handleRequestDelete}
            isMobile={isMobile}
          />
        </Box>
      ) : (
        <Box
          sx={{
            position: "relative",
            width: "100%",
            minHeight: { xs: 520, sm: 640, md: 720 },
          }}
        >
          {/* List View */}
          <Box
            sx={{
              pointerEvents:
                Boolean(selectedLocationDetails) && !isMobile ? "none" : "auto",
            }}
            aria-hidden={Boolean(selectedLocationDetails) && !isMobile}
          >
            <TravelMapListView
              locations={filteredLocations}
              selectedLocationId={selectedLocationId}
              onSelectLocation={handleSelectLocation}
              onResetFilters={handleResetFilters}
              filters={{
                ...filters,
                countryCode: selectedCountryCode || undefined,
              }}
            />
          </Box>

          {/* Detail Panel in list view */}
          <LocationDetailPanel
            location={selectedLocationDetails}
            open={Boolean(selectedLocationDetails)}
            onClose={handleCloseDetailPanel}
            onEdit={handleOpenEdit}
            onDelete={handleRequestDelete}
            isMobile={isMobile}
            variant="inline"
          />
        </Box>
      )}

      {/* 4. Add / Edit Location Dialog */}
      <LocationFormDialog
        open={formDialogOpen}
        initialData={editingLocation}
        existingLocations={locations}
        onClose={() => {
          setFormDialogOpen(false);
          setEditingLocation(null);
        }}
        onSubmit={handleFormSubmit}
      />

      {/* 5. Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteConfirmOpen}
        title="Xác nhận xóa địa điểm"
        message="Bạn có chắc chắn muốn xóa địa điểm này khỏi bản đồ? Các chuyến đi và kỷ niệm liên quan sẽ không bị xóa."
        onClose={() => {
          setDeleteConfirmOpen(false);
          setLocationToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  );
}
