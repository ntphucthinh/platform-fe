import React from "react";
import { Box, Card, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import SavingsOutlinedIcon from "@mui/icons-material/SavingsOutlined";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { formatVndCurrency } from "@/utils/financeUtils";
import type { IFinanceMonthlySummary } from "@/types/pages/finance/finance";

export interface FinanceOverviewSummaryProps {
  monthlySummary: IFinanceMonthlySummary;
}

const summaryTileSx = {
  p: { xs: 1.5, sm: 1.75 },
  borderRadius: "12px",
  border: "1px solid",
  borderColor: "transparent",
  bgcolor: "surface.subtle",
  display: "flex",
  alignItems: "flex-start",
  gap: 1.5,
  minWidth: 0,
};

export const FinanceOverviewSummary: React.FC<FinanceOverviewSummaryProps> = ({
  monthlySummary,
}) => {
  const isPositiveNet = monthlySummary.netBalance >= 0;

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 1.75, sm: 2.25 },
        borderRadius: "12px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        boxShadow:
          "0 1px 3px 0 rgba(23, 32, 51, 0.04), 0 1px 2px -1px rgba(23, 32, 51, 0.02)",
      }}
    >
      {/* Section Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          mb: 1.75,
        }}
      >
        <BarChartOutlinedIcon
          sx={{
            fontSize: 22,
            color: "primary.main",
            flexShrink: 0,
          }}
        />
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            color: "text.primary",
            fontSize: { xs: "0.925rem", sm: "1rem" },
            lineHeight: 1.25,
          }}
        >
          Tổng quan thu chi
        </Typography>
      </Box>

      {/* 3 Summary Metrics */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
          gap: { xs: 1.25, sm: 2 },
        }}
      >
        {/* KPI 1: Tổng chi tiêu */}
        <Box sx={summaryTileSx}>
          <Box
            sx={(theme) => ({
              width: 40,
              height: 40,
              borderRadius: "8px",
              bgcolor: alpha(theme.palette.error.main, 0.1),
              color: "error.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            })}
          >
            <TrendingDownIcon sx={{ fontSize: 20 }} />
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
              }}
            >
              Tổng chi tiêu
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: "error.main",
                fontSize: { xs: "1.05rem", sm: "1.15rem" },
                lineHeight: 1.3,
                letterSpacing: "-0.02em",
                fontVariantNumeric: "tabular-nums",
                mt: 0.25,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              -{formatVndCurrency(monthlySummary.totalExpense)}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontWeight: 500,
                fontSize: "0.8125rem",
                lineHeight: 1.35,
                fontVariantNumeric: "tabular-nums",
                mt: 0.35,
                display: "block",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              TB {formatVndCurrency(monthlySummary.averageDailyExpense)}/ngày
            </Typography>
          </Box>
        </Box>

        {/* KPI 2: Tổng thu nhập */}
        <Box sx={summaryTileSx}>
          <Box
            sx={(theme) => ({
              width: 40,
              height: 40,
              borderRadius: "8px",
              bgcolor: alpha(theme.palette.success.main, 0.12),
              color:
                theme.palette.mode === "dark"
                  ? theme.palette.success.light
                  : theme.palette.success.dark,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            })}
          >
            <TrendingUpIcon sx={{ fontSize: 20 }} />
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
              }}
            >
              Tổng thu nhập
            </Typography>
            <Typography
              variant="h6"
              sx={(theme) => ({
                fontWeight: 700,
                color:
                  theme.palette.mode === "dark"
                    ? theme.palette.success.light
                    : theme.palette.success.dark,
                fontSize: { xs: "1.05rem", sm: "1.15rem" },
                lineHeight: 1.3,
                letterSpacing: "-0.02em",
                fontVariantNumeric: "tabular-nums",
                mt: 0.25,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              })}
            >
              +{formatVndCurrency(monthlySummary.totalIncome)}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontWeight: 500,
                fontSize: "0.8125rem",
                lineHeight: 1.35,
                mt: 0.35,
                display: "block",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              Lương & thu nhập phụ
            </Typography>
          </Box>
        </Box>

        {/* KPI 3: Số dư ròng */}
        <Box sx={summaryTileSx}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: "8px",
              bgcolor: "action.selected",
              color: "primary.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <SavingsOutlinedIcon sx={{ fontSize: 20 }} />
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
              }}
            >
              Số dư ròng
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: isPositiveNet ? "primary.main" : "error.main",
                fontSize: { xs: "1.05rem", sm: "1.15rem" },
                lineHeight: 1.3,
                letterSpacing: "-0.02em",
                fontVariantNumeric: "tabular-nums",
                mt: 0.25,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {isPositiveNet ? "+" : "-"}
              {formatVndCurrency(Math.abs(monthlySummary.netBalance))}
            </Typography>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.75,
                mt: 0.35,
              }}
            >
              <Box
                sx={(theme) => ({
                  width: 6,
                  height: 6,
                  borderRadius: "4px",
                  bgcolor: isPositiveNet
                    ? theme.palette.success.main
                    : theme.palette.error.main,
                  flexShrink: 0,
                })}
              />
              <Typography
                variant="caption"
                sx={(theme) => ({
                  color: isPositiveNet
                    ? theme.palette.mode === "dark"
                      ? theme.palette.success.light
                      : theme.palette.success.dark
                    : theme.palette.error.main,
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  lineHeight: 1.35,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                })}
              >
                {isPositiveNet ? "Dòng tiền dương" : "Vượt thu nhập"}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Card>
  );
};
