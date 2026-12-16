import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import AddIcon from "@mui/icons-material/Add";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";
import MonetizationOnOutlinedIcon from "@mui/icons-material/MonetizationOnOutlined";
import PieChartOutlinedIcon from "@mui/icons-material/PieChartOutlined";
import RemoveCircleOutlinedIcon from "@mui/icons-material/RemoveCircleOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import TrackChangesOutlinedIcon from "@mui/icons-material/TrackChangesOutlined";
import { Box, Button, Card, Chip, Grid, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { FinanceViewTab, overviewCardSx } from "@/constants/finance";
import type { IFinanceMonthlySummary } from "@/types/pages/finance/finance";
import { formatVndCurrency } from "@/utils/financeUtils";

interface FinanceOverviewBudgetCardProps {
  formattedMonthCode: string;
  monthlySummary: IFinanceMonthlySummary;
  isExceeded: boolean;
  onNavigateTab: (tab: FinanceViewTab) => void;
}

export function FinanceOverviewBudgetCard({
  formattedMonthCode,
  monthlySummary,
  isExceeded,
  onNavigateTab,
}: FinanceOverviewBudgetCardProps) {
  return (
    <Grid size={{ xs: 12 }}>
      <Card
        elevation={0}
        sx={{
          ...overviewCardSx,
          p: { xs: 1.75, sm: 2.25 },
          height: "auto",
          justifyContent: "flex-start",
          containerType: "inline-size",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.25,
            pb: 1.5,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              minWidth: 0,
            }}
          >
            <TrackChangesOutlinedIcon
              sx={{
                fontSize: 22,
                color: "primary.main",
                flexShrink: 0,
              }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  fontSize: { xs: "0.925rem", sm: "1rem" },
                  lineHeight: 1.25,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                Theo dõi ngân sách
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.8125rem",
                  lineHeight: 1.35,
                  mt: 0.25,
                  display: "block",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                Tình hình sử dụng ngân sách tháng {formattedMonthCode}
              </Typography>
            </Box>
          </Box>

          <Chip
            icon={
              !monthlySummary.hasBudget ? (
                <RemoveCircleOutlinedIcon
                  sx={{
                    fontSize: "14px !important",
                    color: "inherit !important",
                  }}
                />
              ) : isExceeded ? (
                <ErrorOutlinedIcon
                  sx={{
                    fontSize: "14px !important",
                    color: "inherit !important",
                  }}
                />
              ) : (
                <CheckCircleIcon
                  sx={{
                    fontSize: "14px !important",
                    color: "inherit !important",
                  }}
                />
              )
            }
            label={
              !monthlySummary.hasBudget
                ? "Chưa thiết lập"
                : isExceeded
                ? "Vượt hạn mức"
                : "Đang theo dõi"
            }
            size="small"
            sx={(theme) => ({
              height: 26,
              px: 0.5,
              fontWeight: 600,
              fontSize: "0.75rem",
              flexShrink: 0,
              bgcolor: !monthlySummary.hasBudget
                ? theme.palette.action.hover
                : isExceeded
                ? alpha(theme.palette.error.main, 0.1)
                : alpha(theme.palette.success.main, 0.12),
              color: !monthlySummary.hasBudget
                ? theme.palette.text.secondary
                : isExceeded
                ? theme.palette.mode === "dark"
                  ? theme.palette.error.light
                  : theme.palette.error.dark
                : theme.palette.mode === "dark"
                ? theme.palette.success.light
                : theme.palette.success.dark,
              "& .MuiChip-icon": {
                ml: 0.5,
                mr: -0.25,
              },
            })}
          />
        </Box>

        {/* Body: 3 Metrics or Empty State */}
        {monthlySummary.hasBudget ? (
          <>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: { xs: 1, sm: 2 },
                py: { xs: 1.5, sm: 1.75 },
                borderBottom: "1px solid",
                borderColor: "divider",
              }}
            >
              {/* Metric 1: Hạn mức */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  minWidth: 0,
                  "@container (max-width: 420px)": {
                    gap: 0.75,
                  },
                  "@container (max-width: 325px)": {
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 0.5,
                  },
                }}
              >
                <Box
                  sx={(theme) => ({
                    width: 36,
                    height: 36,
                    borderRadius: "8px",
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                    color: "primary.main",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    "@container (max-width: 420px)": {
                      width: 28,
                      height: 28,
                    },
                  })}
                >
                  <AccountBalanceWalletOutlinedIcon sx={{ fontSize: 18 }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      fontWeight: 500,
                      fontSize: "0.8125rem",
                      lineHeight: 1.3,
                      display: "block",
                      whiteSpace: "nowrap",
                      "@container (max-width: 420px)": {
                        fontSize: "0.8125rem",
                      },
                    }}
                  >
                    Hạn mức
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      lineHeight: 1.35,
                      color: "text.primary",
                      fontVariantNumeric: "tabular-nums",
                      letterSpacing: "-0.01em",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      "@container (max-width: 460px)": {
                        fontSize: "0.85rem",
                      },
                      "@container (max-width: 400px)": {
                        fontSize: "0.8125rem",
                      },
                    }}
                  >
                    {formatVndCurrency(monthlySummary.monthlyBudgetLimit)}
                  </Typography>
                </Box>
              </Box>

              {/* Metric 2: Đã chi */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  minWidth: 0,
                  "@container (max-width: 420px)": {
                    gap: 0.75,
                  },
                  "@container (max-width: 325px)": {
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 0.5,
                  },
                }}
              >
                <Box
                  sx={(theme) => ({
                    width: 36,
                    height: 36,
                    borderRadius: "8px",
                    bgcolor: alpha(theme.palette.warning.main, 0.12),
                    color: "warning.main",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    "@container (max-width: 420px)": {
                      width: 28,
                      height: 28,
                    },
                  })}
                >
                  <MonetizationOnOutlinedIcon sx={{ fontSize: 18 }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      fontWeight: 500,
                      fontSize: "0.8125rem",
                      lineHeight: 1.3,
                      display: "block",
                      whiteSpace: "nowrap",
                      "@container (max-width: 420px)": {
                        fontSize: "0.8125rem",
                      },
                    }}
                  >
                    Đã chi
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      lineHeight: 1.35,
                      color: "text.primary",
                      fontVariantNumeric: "tabular-nums",
                      letterSpacing: "-0.01em",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      "@container (max-width: 460px)": {
                        fontSize: "0.85rem",
                      },
                      "@container (max-width: 400px)": {
                        fontSize: "0.8125rem",
                      },
                    }}
                  >
                    {formatVndCurrency(monthlySummary.totalExpense)}
                  </Typography>
                </Box>
              </Box>

              {/* Metric 3: Còn lại */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  minWidth: 0,
                  "@container (max-width: 420px)": {
                    gap: 0.75,
                  },
                  "@container (max-width: 325px)": {
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 0.5,
                  },
                }}
              >
                <Box
                  sx={(theme) => ({
                    width: 36,
                    height: 36,
                    borderRadius: "8px",
                    bgcolor: isExceeded
                      ? alpha(theme.palette.error.main, 0.1)
                      : alpha(theme.palette.success.main, 0.12),
                    color: isExceeded ? "error.main" : "success.dark",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    "@container (max-width: 420px)": {
                      width: 28,
                      height: 28,
                    },
                  })}
                >
                  <PieChartOutlinedIcon sx={{ fontSize: 18 }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      fontWeight: 500,
                      fontSize: "0.8125rem",
                      lineHeight: 1.3,
                      display: "block",
                      whiteSpace: "nowrap",
                      "@container (max-width: 420px)": {
                        fontSize: "0.8125rem",
                      },
                    }}
                  >
                    Còn lại
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={(theme) => ({
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      lineHeight: 1.35,
                      color: isExceeded
                        ? theme.palette.mode === "dark"
                          ? theme.palette.error.light
                          : theme.palette.error.main
                        : theme.palette.mode === "dark"
                        ? theme.palette.success.light
                        : theme.palette.success.dark,
                      fontVariantNumeric: "tabular-nums",
                      letterSpacing: "-0.01em",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      "@container (max-width: 460px)": {
                        fontSize: "0.85rem",
                      },
                      "@container (max-width: 400px)": {
                        fontSize: "0.8125rem",
                      },
                    })}
                  >
                    {monthlySummary.remainingBudget < 0
                      ? `-${formatVndCurrency(
                          Math.abs(monthlySummary.remainingBudget),
                        )}`
                      : formatVndCurrency(monthlySummary.remainingBudget)}
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Button
              variant="outlined"
              fullWidth
              onClick={() => onNavigateTab(FinanceViewTab.Budgets)}
              sx={(theme) => ({
                mt: 1.5,
                height: 38,
                px: 1.75,
                borderRadius: "8px",
                bgcolor: alpha(theme.palette.primary.main, 0.06),
                borderColor: alpha(theme.palette.primary.main, 0.2),
                color:
                  theme.palette.mode === "dark"
                    ? theme.palette.primary.light
                    : theme.palette.primary.dark,
                fontWeight: 600,
                fontSize: "0.825rem",
                textTransform: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                transition:
                  "background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease",
                "&:hover": {
                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                  borderColor: alpha(theme.palette.primary.main, 0.35),
                },
                "&:active": {
                  bgcolor: alpha(theme.palette.primary.main, 0.18),
                  transform: "scale(0.996)",
                },
                "&:focus-visible": {
                  outline: `2px solid ${theme.palette.primary.main}`,
                  outlineOffset: 2,
                },
              })}
            >
              <Box sx={{ width: 18, flexShrink: 0 }} />
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                <SettingsOutlinedIcon sx={{ fontSize: 17 }} />
                <span>Quản lý ngân sách</span>
              </Box>
              <ChevronRightIcon sx={{ fontSize: 18, flexShrink: 0 }} />
            </Button>
          </>
        ) : (
          <>
            <Box
              sx={{
                py: 2,
                borderBottom: "1px solid",
                borderColor: "divider",
                textAlign: "center",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
                  fontWeight: 500,
                  fontSize: "0.85rem",
                }}
              >
                Bạn chưa thiết lập ngân sách tháng này
              </Typography>
            </Box>

            <Button
              variant="outlined"
              fullWidth
              onClick={() => onNavigateTab(FinanceViewTab.Budgets)}
              sx={(theme) => ({
                mt: 1.5,
                height: 38,
                px: 1.75,
                borderRadius: "8px",
                bgcolor: alpha(theme.palette.primary.main, 0.06),
                borderColor: alpha(theme.palette.primary.main, 0.2),
                color:
                  theme.palette.mode === "dark"
                    ? theme.palette.primary.light
                    : theme.palette.primary.dark,
                fontWeight: 600,
                fontSize: "0.825rem",
                textTransform: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                transition:
                  "background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease",
                "&:hover": {
                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                  borderColor: alpha(theme.palette.primary.main, 0.35),
                },
                "&:active": {
                  bgcolor: alpha(theme.palette.primary.main, 0.18),
                  transform: "scale(0.996)",
                },
                "&:focus-visible": {
                  outline: `2px solid ${theme.palette.primary.main}`,
                  outlineOffset: 2,
                },
              })}
            >
              <Box sx={{ width: 18, flexShrink: 0 }} />
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                <AddIcon sx={{ fontSize: 18 }} />
                <span>Cài đặt ngân sách</span>
              </Box>
              <ChevronRightIcon sx={{ fontSize: 18, flexShrink: 0 }} />
            </Button>
          </>
        )}
      </Card>
    </Grid>
  );
}
