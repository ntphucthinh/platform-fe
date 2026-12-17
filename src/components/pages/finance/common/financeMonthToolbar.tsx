import React from "react";
import { Box, Card, IconButton, Tooltip } from "@mui/material";
import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

export interface FinanceMonthToolbarProps {
  selectedMonth: string;
  onChangeMonth: (delta: number) => void;
  onSelectMonth: (month: string) => void;
  action?: React.ReactNode;
}

const navButtonSx = {
  width: 40,
  height: 40,
  minWidth: 40,
  minHeight: 40,
  maxHeight: 40,
  boxSizing: "border-box",
  borderRadius: "8px",
  border: "1px solid",
  borderColor: "divider",
  bgcolor: "surface.subtle",
  p: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  "&:hover": { bgcolor: "action.hover" },
};

const pickerInputSx = {
  flex: 1,
  minWidth: 0,
  maxWidth: { xs: "100%", sm: 220 },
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
      bgcolor: "surface.input",
      pl: { xs: 1, sm: 1.25 },
      pr: { xs: 0.5, sm: 0.75 },
      display: "flex !important",
      alignItems: "center !important",
    },
  "& .MuiPickersInputBase-sectionsContainer, & .MuiPickersSectionList-root": {
    display: "flex !important",
    alignItems: "center !important",
    justifyContent: "flex-start !important",
    height: "100% !important",
    py: "0 !important",
  },
  "& .MuiPickersSectionList-section, & .MuiPickersSectionList-sectionContent, & .MuiPickersSectionList-sectionSeparator":
    {
      display: "inline-flex !important",
      alignItems: "center !important",
      height: "100% !important",
      lineHeight: "1 !important",
      fontWeight: 700,
      color: "primary.main",
      fontSize: { xs: "0.8125rem", sm: "0.875rem" },
      fontVariantNumeric: "tabular-nums",
    },
  "& .MuiInputAdornment-root, & .MuiInputAdornment-positionEnd": {
    height: "100% !important",
    maxHeight: "none !important",
    m: "0 !important",
    display: "flex !important",
    alignItems: "center !important",
  },
};

const pickerSlotProps = {
  openPickerButton: {
    size: "small" as const,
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
    size: "small" as const,
    sx: pickerInputSx,
  },
};

export const FinanceMonthToolbar: React.FC<FinanceMonthToolbarProps> = ({
  selectedMonth,
  onChangeMonth,
  onSelectMonth,
  action,
}) => {
  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 1.5, sm: 2 },
        borderRadius: "12px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        boxShadow:
          "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "stretch", sm: "center" },
        justifyContent: "space-between",
        gap: { xs: 1.25, sm: 2 },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          width: { xs: "100%", sm: "auto" },
          minWidth: 0,
        }}
      >
        <Tooltip title="Tháng trước">
          <IconButton
            size="small"
            aria-label="Tháng trước"
            onClick={() => onChangeMonth(-1)}
            sx={navButtonSx}
          >
            <ChevronLeftIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <DatePicker
          views={["year", "month"]}
          openTo="month"
          format="[Tháng] MM/YYYY"
          value={dayjs(`${selectedMonth}-01`)}
          onChange={(newVal) => {
            if (newVal && newVal.isValid()) {
              onSelectMonth(newVal.format("YYYY-MM"));
            }
          }}
          sx={{
            ...pickerInputSx,
            maxWidth: { xs: action ? "100%" : 165, sm: 210 },
          }}
          slotProps={pickerSlotProps}
        />

        <Tooltip title="Tháng sau">
          <IconButton
            size="small"
            aria-label="Tháng sau"
            onClick={() => onChangeMonth(1)}
            sx={navButtonSx}
          >
            <ChevronRightIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {action}
    </Card>
  );
};
