import React from "react";
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  Autocomplete,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import type { Dayjs } from "dayjs";
import type { IGlobalCountry } from "@/hooks/common/useGlobalGeo";

export interface TravelMemoryFilterBarProps {
  selectedYear: Dayjs | null;
  onYearChange: (newValue: Dayjs | null) => void;
  countries: IGlobalCountry[];
  selectedCountry: IGlobalCountry | null;
  onCountryChange: (countryCode: string) => void;
  travelLocationsSelections: { label: string; value: string | number }[];
  selectedLocation: { label: string; value: string | number } | null;
  onLocationChange: (locId: number | "") => void;
  isFiltered: boolean;
  onResetFilters: () => void;
  totalTrips: number;
  uniqueDestinationsCount: number;
  totalPhotosCount: number;
  onCreateNew: () => void;
}

export const TravelMemoryFilterBar: React.FC<TravelMemoryFilterBarProps> = ({
  selectedYear,
  onYearChange,
  countries,
  selectedCountry,
  onCountryChange,
  travelLocationsSelections,
  selectedLocation,
  onLocationChange,
  isFiltered,
  onResetFilters,
  totalTrips,
  uniqueDestinationsCount,
  totalPhotosCount,
  onCreateNew,
}) => {
  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 1.25, sm: 1.25 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1.25,
        borderRadius: "12px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      {/* 1. Left Filters */}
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
        {/* Year Filter */}
        <DatePicker
          views={["year"]}
          openTo="year"
          format="YYYY"
          value={selectedYear}
          onChange={onYearChange}
          slotProps={{
            field: { clearable: true },
            actionBar: { actions: ["clear", "accept"] },
            openPickerButton: {
              size: "small",
              sx: {
                p: 0,
                width: 28,
                height: 28,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                "& .MuiSvgIcon-root": { fontSize: 18 },
              },
            },
            textField: {
              size: "small",
              sx: {
                width: { xs: "100%", sm: 120 },
                height: 40,
                minHeight: 40,
                maxHeight: 40,
                boxSizing: "border-box",
                "& .MuiPickersOutlinedInput-root, & .MuiPickersOutlinedInput-root:not(.MuiPickersInputBase-multiline), & .MuiPickersInputBase-root, & .MuiOutlinedInput-root, & .MuiOutlinedInput-root:not(.MuiInputBase-multiline), & .MuiInputBase-root":
                  {
                    height: "40px !important",
                    minHeight: "40px !important",
                    maxHeight: "40px !important",
                    boxSizing: "border-box",
                    borderRadius: "8px",
                    bgcolor: "background.default",
                    fontSize: "0.875rem",
                    display: "flex !important",
                    alignItems: "center !important",
                  },
                "& .MuiPickersInputBase-sectionsContainer, & .MuiPickersSectionList-root":
                  {
                    display: "flex !important",
                    alignItems: "center !important",
                    height: "100% !important",
                    py: "0 !important",
                  },
                "& .MuiPickersSectionList-section, & .MuiPickersSectionList-sectionContent, & .MuiPickersSectionList-sectionSeparator":
                  {
                    display: "inline-flex !important",
                    alignItems: "center !important",
                    height: "100% !important",
                    lineHeight: "1 !important",
                    fontSize: "0.875rem",
                  },
                "& .MuiInputAdornment-root, & .MuiInputAdornment-positionEnd": {
                  height: "100% !important",
                  maxHeight: "none !important",
                  m: "0 !important",
                  display: "flex !important",
                  alignItems: "center !important",
                },
              },
            },
          }}
        />

        {/* Country Filter */}
        <Autocomplete<IGlobalCountry, false, false, false>
          size="small"
          options={countries}
          getOptionLabel={(option) =>
            option.vietnameseName !== option.name
              ? `${option.vietnameseName} (${option.name})`
              : option.name
          }
          value={selectedCountry}
          isOptionEqualToValue={(option, value) => option.iso2 === value.iso2}
          onChange={(_, newValue) => {
            onCountryChange(newValue ? newValue.iso2 : "");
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
              "& fieldset": { borderColor: "divider" },
              "&:hover fieldset": { borderColor: "primary.main" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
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
              placeholder="Tất cả quốc gia..."
              size="small"
              slotProps={{
                ...params.slotProps,
                input: {
                  ...params.slotProps?.input,
                  startAdornment: selectedCountry ? (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        pl: 0.25,
                        pr: 0.5,
                      }}
                    >
                      <Box
                        component="img"
                        width="20"
                        height="14"
                        src={selectedCountry.flagUrl}
                        alt={selectedCountry.iso2}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                        sx={{
                          borderRadius: "2px",
                          objectFit: "cover",
                          border: "1px solid",
                          borderColor: "divider",
                          flexShrink: 0,
                        }}
                      />
                      {params.slotProps?.input?.startAdornment}
                    </Box>
                  ) : (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        pl: 0.25,
                        pr: 0.5,
                        color: "text.disabled",
                      }}
                    >
                      <PublicOutlinedIcon sx={{ fontSize: 18, mr: 0.5 }} />
                      {params.slotProps?.input?.startAdornment}
                    </Box>
                  ),
                },
              }}
            />
          )}
          renderOption={(props, option) => {
            const { key, ...rest } = props;
            return (
              <Box
                key={key}
                component="li"
                {...rest}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  py: 0.75,
                }}
              >
                <Box
                  component="img"
                  loading="lazy"
                  width="20"
                  height="14"
                  src={option.flagUrl}
                  alt={option.iso2}
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                  sx={{
                    borderRadius: "2px",
                    objectFit: "cover",
                    border: "1px solid",
                    borderColor: "divider",
                    flexShrink: 0,
                  }}
                />
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      fontSize: "13.5px",
                      color: "text.primary",
                    }}
                  >
                    {option.vietnameseName}
                  </Typography>
                  {option.vietnameseName !== option.name && (
                    <Typography sx={{ fontSize: "11.5px", color: "text.secondary" }}>
                      {option.name}
                    </Typography>
                  )}
                </Box>
                <Typography
                  sx={{
                    fontSize: "11px",
                    fontWeight: 600,
                    color: "text.secondary",
                    fontFamily: "monospace",
                    bgcolor: "action.hover",
                    px: 0.75,
                    py: 0.25,
                    borderRadius: "4px",
                  }}
                >
                  {option.iso2}
                </Typography>
              </Box>
            );
          }}
        />

        {/* Location Filter */}
        <Autocomplete<{ label: string; value: string | number }, false, false, false>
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
              "& fieldset": { borderColor: "divider" },
              "&:hover fieldset": { borderColor: "primary.main" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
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
              placeholder="Tất cả địa điểm..."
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

        {/* Reset Filter Button */}
        {isFiltered && (
          <Button
            size="small"
            variant="text"
            startIcon={<RestartAltIcon sx={{ fontSize: 17 }} />}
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

      {/* 2. Right Action & Stats */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          ml: { xs: 0, sm: "auto" },
          width: { xs: "100%", sm: "auto" },
          justifyContent: { xs: "stretch", sm: "flex-end" },
        }}
      >
        <Box
          sx={{
            display: { xs: "none", md: "flex" },
            alignItems: "center",
            gap: 0.75,
            px: 1.5,
            height: 40,
            borderRadius: "8px",
            bgcolor: "background.default",
            border: "1px solid",
            borderColor: "divider",
            color: "text.secondary",
            fontSize: "0.8125rem",
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          <span>{totalTrips} chuyến đi</span>
          <Box component="span" sx={{ color: "text.disabled" }}>•</Box>
          <span>{uniqueDestinationsCount} địa điểm</span>
          <Box component="span" sx={{ color: "text.disabled" }}>•</Box>
          <span>{totalPhotosCount} ảnh</span>
        </Box>

        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon sx={{ fontSize: 19 }} />}
          onClick={onCreateNew}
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
          Thêm chuyến đi
        </Button>
      </Box>
    </Card>
  );
};
