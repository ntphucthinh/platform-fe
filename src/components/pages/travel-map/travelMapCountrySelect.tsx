import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import { Autocomplete, Box, TextField, Typography } from "@mui/material";
import { type IGlobalCountry } from "@/hooks/common/useGlobalGeo";

interface TravelMapCountrySelectProps {
  countries: IGlobalCountry[];
  selectedCountry: IGlobalCountry | null;
  onSelectCountry: (countryCode: string | null) => void;
}

export function TravelMapCountrySelect({
  countries,
  selectedCountry,
  onSelectCountry,
}: TravelMapCountrySelectProps) {
  return (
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
      onChange={(_, newValue) =>
        onSelectCountry(newValue ? newValue.iso2 : null)
      }
      sx={{
        width: { xs: "100%", sm: 220, md: 230 },
        flexShrink: 0,
        "& .MuiOutlinedInput-root": {
          height: "40px !important",
          minHeight: "40px !important",
          maxHeight: "40px !important",
          boxSizing: "border-box",
          borderRadius: "8px",
          bgcolor: "surface.input",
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
                <Typography
                  sx={{ fontSize: "0.8125rem", color: "text.secondary" }}
                >
                  {option.name}
                </Typography>
              )}
            </Box>
            <Typography
              sx={{
                fontSize: "0.8125rem",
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
  );
}
