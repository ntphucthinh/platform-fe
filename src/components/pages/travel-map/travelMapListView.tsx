import SearchOffOutlinedIcon from "@mui/icons-material/SearchOffOutlined";
import { Box, Button, Card, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import React from "react";
import { TravelMapLocationCard } from "@/components/pages/travel-map/travelMapLocationCard";
import {
  CardPagination,
  CardPaginationHeader,
} from "@/components/ui/pagination/cardPagination";
import { useTravelMapListView } from "@/hooks/travel-map/useTravelMapListView";
import type { ITravelMapListOptions } from "@/types/pages/travel-map/travelMap";

interface TravelMapListViewProps extends ITravelMapListOptions {
  selectedLocationId: number | null;
  onSelectLocation: (id: number) => void;
  onResetFilters: () => void;
}

export const TravelMapListView: React.FC<TravelMapListViewProps> = ({
  locations,
  selectedLocationId,
  onSelectLocation,
  onResetFilters,
  filters,
}) => {
  const {
    resolveSrc,
    markFailed,
    isFallback,
    itemsPerGroup,
    prefersReducedMotion,
    currentGroup,
    slideDirection,
    totalLocations,
    visibleLocations,
    handleGoToGroup,
  } = useTravelMapListView({ locations, filters });
  if (locations.length === 0) {
    return (
      <Card
        elevation={0}
        sx={{
          borderRadius: "14px",
          border: "1px dashed",
          borderColor: "divider",
          bgcolor: "action.hover",
          p: { xs: 4, sm: 6 },
          textAlign: "center",
        }}
      >
        <Box
          sx={(t) => ({
            width: 52,
            height: 52,
            borderRadius: "50%",
            bgcolor: alpha(t.palette.primary.main, 0.1),
            color: "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 2,
          })}
        >
          <SearchOffOutlinedIcon sx={{ fontSize: 28 }} />
        </Box>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            color: "text.primary",
            mb: 0.5,
            fontSize: "1.1rem",
          }}
        >
          Không tìm thấy địa điểm nào
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: "text.secondary", maxWidth: 440, mx: "auto", mb: 2.5 }}
        >
          Không có địa điểm nào phù hợp với bộ lọc hiện tại. Hãy thử chọn quốc
          gia khác hoặc làm mới bộ lọc.
        </Typography>
        <Button
          variant="outlined"
          color="primary"
          onClick={onResetFilters}
          sx={{ borderRadius: "8px", textTransform: "none", fontWeight: 600 }}
        >
          Xóa toàn bộ bộ lọc
        </Button>
      </Card>
    );
  }

  return (
    <Box
      sx={{ display: "flex", flexDirection: "column", gap: 2, width: "100%" }}
    >
      {/* List Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.5,
          minHeight: 36,
        }}
      >
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 700,
            color: "text.primary",
            fontSize: "1rem",
            letterSpacing: "-0.01em",
          }}
        >
          Danh sách địa điểm ({totalLocations})
        </Typography>

        <CardPaginationHeader
          page={currentGroup + 1}
          totalItems={totalLocations}
          perPage={itemsPerGroup}
          onPageChange={(newPage) => handleGoToGroup(newPage - 1)}
        />
      </Box>

      {/* Grid: 5 cols Desktop, 2 cols Tablet, 1 col Mobile */}
      <Box
        key={currentGroup}
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(3, 1fr)",
            lg: "repeat(5, 1fr)",
          },
          gap: 2,
          animation: prefersReducedMotion
            ? "none"
            : `${
                slideDirection === "next" ? "slideNext" : "slidePrev"
              } 220ms cubic-bezier(0.22, 1, 0.36, 1)`,
          "@keyframes slideNext": {
            "0%": {
              opacity: 0,
              transform: "translateX(12px)",
            },
            "100%": {
              opacity: 1,
              transform: "translateX(0)",
            },
          },
          "@keyframes slidePrev": {
            "0%": {
              opacity: 0,
              transform: "translateX(-12px)",
            },
            "100%": {
              opacity: 1,
              transform: "translateX(0)",
            },
          },
        }}
      >
        {visibleLocations.map((loc) => (
          <TravelMapLocationCard
            key={loc.id}
            loc={loc}
            selectedLocationId={selectedLocationId}
            onSelectLocation={onSelectLocation}
            resolveSrc={resolveSrc}
            markFailed={markFailed}
            isFallback={isFallback}
          />
        ))}
      </Box>

      {/* Unified Bottom Pagination */}
      <CardPagination
        page={currentGroup + 1}
        totalItems={totalLocations}
        perPage={itemsPerGroup}
        itemLabel="địa điểm"
        onPageChange={(newPage) => handleGoToGroup(newPage - 1)}
      />
    </Box>
  );
};
