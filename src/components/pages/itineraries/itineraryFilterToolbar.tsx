import React from "react";
import {
  Autocomplete,
  Box,
  Button,
  Card,
  InputAdornment,
  TextField,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import AddIcon from "@mui/icons-material/Add";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";

export interface ItineraryFilterToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  travelLocationsSelections: { label: string; value: string | number }[];
  selectedLocation: { label: string; value: string | number } | null;
  onLocationChange: (newLocationId: number | "") => void;
  isFiltered: boolean;
  onResetFilters: () => void;
  onCreate: () => void;
}

export const ItineraryFilterToolbar: React.FC<ItineraryFilterToolbarProps> =
  React.memo(
    ({
      searchTerm,
      onSearchChange,
      travelLocationsSelections,
      selectedLocation,
      onLocationChange,
      isFiltered,
      onResetFilters,
      onCreate,
    }) => {
      return (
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
              onChange={(e) => onSearchChange(e.target.value)}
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
                onLocationChange(newValue ? Number(newValue.value) : "");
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
                          <LocationOnOutlinedIcon
                            sx={{ fontSize: 18, mr: 0.5 }}
                          />
                          {params.slotProps?.input?.startAdornment}
                        </Box>
                      ),
                    },
                  }}
                />
              )}
            />

            {isFiltered && (
              <Button
                variant="text"
                size="small"
                startIcon={<FilterAltOffIcon sx={{ fontSize: 17 }} />}
                onClick={onResetFilters}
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
              onClick={onCreate}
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
      );
    },
  );

ItineraryFilterToolbar.displayName = "ItineraryFilterToolbar";
