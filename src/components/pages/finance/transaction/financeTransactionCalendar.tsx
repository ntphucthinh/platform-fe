import { Box, Card, Typography } from "@mui/material";
import dayjs from "dayjs";
import { getSemanticColors } from "@/theme/semanticColors";
import { WEEKDAY_LABELS } from "@/constants/common";
import type { IFinanceCalendarCell } from "@/types/pages/finance/finance";
import { formatCompactVnd, formatVndCurrency } from "@/utils/financeUtils";

interface FinanceTransactionCalendarProps {
  selectedMonth: string;
  monthlyTotals: { expense: number; income: number; net: number };
  calendarCells: IFinanceCalendarCell[];
  activeCalendarDate: string;
  setActiveDateOverride: (date: string) => void;
}

export function FinanceTransactionCalendar({
  selectedMonth,
  monthlyTotals,
  calendarCells,
  activeCalendarDate,
  setActiveDateOverride,
}: FinanceTransactionCalendarProps) {
  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 1.5, sm: 2.25 },
        borderRadius: "12px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        boxShadow:
          "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
        display: "flex",
        flexDirection: "column",
        height: { lg: "100%" },
        minHeight: 0,
      }}
    >
      {/* Calendar Header: Title + Monthly Totals */}
      <Box
        sx={{
          pb: 1.25,
          mb: 1.5,
          borderBottom: "1px solid",
          borderColor: "divider",
          display: "flex",
          flexDirection: "column",
          gap: 0.75,
        }}
      >
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 700,
            color: "text.primary",
            fontSize: { xs: "0.875rem", sm: "0.95rem" },
          }}
        >
          Lịch chi tiêu tháng{" "}
          {dayjs(`${selectedMonth}-01`).isValid()
            ? dayjs(`${selectedMonth}-01`).format("MM/YYYY")
            : selectedMonth}
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: { xs: 1.5, sm: 2 },
          }}
        >
          <Typography
            variant="body2"
            sx={{
              color: (theme) => getSemanticColors(theme, "error").color,
              fontWeight: 700,
              fontSize: { xs: "0.8125rem", sm: "0.825rem" },
              fontVariantNumeric: "tabular-nums",
            }}
          >
            Tổng chi: -{formatVndCurrency(monthlyTotals.expense)}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: (theme) => getSemanticColors(theme, "success").color,
              fontWeight: 700,
              fontSize: { xs: "0.8125rem", sm: "0.825rem" },
              fontVariantNumeric: "tabular-nums",
            }}
          >
            Tổng thu: +{formatVndCurrency(monthlyTotals.income)}
          </Typography>
        </Box>
      </Box>

      {/* Weekday Header Row */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          gap: { xs: 0.25, sm: 0.75 },
          mb: 0.75,
          textAlign: "center",
        }}
      >
        {WEEKDAY_LABELS.map((day) => (
          <Typography
            key={day.id}
            variant="caption"
            sx={{
              fontWeight: 700,
              color:
                day.id === "sun"
                  ? "error.main"
                  : day.id === "sat"
                  ? "primary.main"
                  : "text.secondary",
              py: 0.25,
              fontSize: { xs: "0.75rem", sm: "0.8125rem" },
            }}
          >
            {day.label}
          </Typography>
        ))}
      </Box>

      {/* 7-Column Calendar Grid Cells */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          gridAutoRows: { lg: "minmax(0, 1fr)" },
          gap: { xs: 0.35, sm: 0.75 },
          flex: 1,
          minHeight: 0,
        }}
      >
        {calendarCells.map((cell) => {
          const isSelected = cell.date === activeCalendarDate;
          const hasTransactions = cell.transactions.length > 0;

          return (
            <Box
              key={cell.date}
              role="button"
              tabIndex={cell.isCurrentMonth ? 0 : -1}
              onClick={() => {
                if (cell.isCurrentMonth) {
                  setActiveDateOverride(cell.date);
                }
              }}
              sx={{
                minHeight: { xs: 88, sm: 104 },
                p: { xs: "3px 2px", sm: 0.75 },
                borderRadius: "8px",
                border: "1px solid",
                borderColor: isSelected
                  ? "primary.main"
                  : cell.isToday
                  ? "primary.light"
                  : "divider",
                bgcolor: !cell.isCurrentMonth
                  ? "surface.subtle"
                  : isSelected
                  ? "action.selected"
                  : "background.paper",
                opacity: cell.isCurrentMonth ? 1 : 0.35,
                cursor: cell.isCurrentMonth ? "pointer" : "default",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transition:
                  "border-color 0.15s ease, background-color 0.15s ease",
                "&:hover": cell.isCurrentMonth
                  ? {
                      borderColor: "primary.main",
                      bgcolor: isSelected ? "action.selected" : "action.hover",
                    }
                  : {},
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: cell.isToday || isSelected ? 700 : 600,
                    width: { xs: 18, sm: 20 },
                    height: { xs: 18, sm: 20 },
                    borderRadius: "50%",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: cell.isToday ? "primary.main" : "transparent",
                    color: cell.isToday
                      ? "primary.contrastText"
                      : isSelected
                      ? "primary.main"
                      : "text.primary",
                    fontVariantNumeric: "tabular-nums",
                    fontSize: { xs: "0.75rem", sm: "0.8125rem" },
                  }}
                >
                  {cell.dayNumber}
                </Typography>

                {hasTransactions && (
                  <Box
                    sx={{
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      bgcolor:
                        cell.totalExpense > 0 ? "error.main" : "success.main",
                    }}
                  />
                )}
              </Box>

              {cell.isCurrentMonth && (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.5,
                    mt: 0.25,
                    overflow: "hidden",
                  }}
                >
                  {cell.totalIncome > 0 && (
                    <Box
                      title={formatVndCurrency(cell.totalIncome)}
                      sx={{
                        px: { xs: 0, sm: 0.5 },
                        py: 0.25,
                        borderRadius: "4px",
                        bgcolor: (theme) =>
                          getSemanticColors(theme, "success").backgroundColor,
                        color: (theme) =>
                          getSemanticColors(theme, "success").color,
                        fontSize: { xs: "0.75rem", sm: "0.8125rem" },
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        letterSpacing: "-0.02em",
                        fontVariantNumeric: "tabular-nums",
                        lineHeight: 1.35,
                        textAlign: "center",
                      }}
                    >
                      +{formatCompactVnd(cell.totalIncome)}
                    </Box>
                  )}
                  {cell.totalExpense > 0 && (
                    <Box
                      title={formatVndCurrency(cell.totalExpense)}
                      sx={{
                        px: { xs: 0, sm: 0.5 },
                        py: 0.25,
                        borderRadius: "4px",
                        bgcolor: (theme) =>
                          getSemanticColors(theme, "error").backgroundColor,
                        color: (theme) =>
                          getSemanticColors(theme, "error").color,
                        fontSize: { xs: "0.75rem", sm: "0.8125rem" },
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        letterSpacing: "-0.02em",
                        fontVariantNumeric: "tabular-nums",
                        lineHeight: 1.35,
                        textAlign: "center",
                      }}
                    >
                      -{formatCompactVnd(cell.totalExpense)}
                    </Box>
                  )}
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
    </Card>
  );
}
