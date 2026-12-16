import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { Box, Chip, LinearProgress, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import React from "react";
import { BudgetHealthStatus } from "@/constants/finance";
import type { IMonthlyBudget } from "@/types/pages/finance/finance";
import { formatVndCurrency } from "@/utils/financeUtils";

interface BudgetUsageCardProps {
  budget: IMonthlyBudget | null;
  totalExpense: number;
}

export const BudgetUsageCard: React.FC<BudgetUsageCardProps> = ({
  budget,
  totalExpense,
}) => {
  const isBudgetUnset = budget === null;
  const monthlyLimit = budget?.monthlyLimit ?? 0;
  const usagePercentage =
    !isBudgetUnset && monthlyLimit > 0
      ? Math.round((totalExpense / monthlyLimit) * 1000) / 10
      : 0;

  const status: BudgetHealthStatus = isBudgetUnset
    ? BudgetHealthStatus.None
    : usagePercentage > 100
    ? BudgetHealthStatus.Exceeded
    : usagePercentage >= 80
    ? BudgetHealthStatus.Warning
    : BudgetHealthStatus.Safe;

  const badgeLabel = isBudgetUnset
    ? "Chưa có ngân sách"
    : status === BudgetHealthStatus.Exceeded
    ? `Vượt hạn mức · ${usagePercentage}%`
    : status === BudgetHealthStatus.Warning
    ? `Cảnh báo >80% · ${usagePercentage}%`
    : `An toàn · ${usagePercentage}%`;

  const paletteKey =
    status === BudgetHealthStatus.Exceeded
      ? "error"
      : status === BudgetHealthStatus.Warning
      ? "warning"
      : "success";

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2 },
        borderRadius: "10px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "surface.subtle",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          mb: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <BarChartOutlinedIcon sx={{ fontSize: 18, color: "primary.main" }} />
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 700,
              color: "text.primary",
              fontSize: "0.9rem",
            }}
          >
            Tình hình sử dụng ngân sách
          </Typography>
        </Box>

        <Chip
          label={badgeLabel}
          size="small"
          sx={(theme) => {
            if (isBudgetUnset) {
              return {
                bgcolor: theme.palette.action.hover,
                color: theme.palette.text.secondary,
                border: "1px solid",
                borderColor: theme.palette.divider,
                fontWeight: 700,
                fontSize: "0.75rem",
                borderRadius: "8px",
                fontVariantNumeric: "tabular-nums",
              };
            }

            const tone = theme.palette[paletteKey];
            const isDark = theme.palette.mode === "dark";

            return {
              bgcolor: alpha(tone.main, isDark ? 0.14 : 0.1),
              color: isDark ? tone.light : tone.dark,
              border: "1px solid",
              borderColor: alpha(tone.main, isDark ? 0.35 : 0.28),
              fontWeight: 700,
              fontSize: "0.75rem",
              borderRadius: "8px",
              fontVariantNumeric: "tabular-nums",
            };
          }}
        />
      </Box>

      {isBudgetUnset ? (
        <>
          <Box
            sx={{
              display: "flex",
              alignItems: "baseline",
              gap: 0.75,
              mb: 1.25,
              flexWrap: "wrap",
            }}
          >
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: "text.primary",
                fontSize: { xs: "1.2rem", sm: "1.35rem" },
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatVndCurrency(totalExpense)}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                fontWeight: 500,
              }}
            >
              chi tiêu trong tháng
            </Typography>
          </Box>

          <Box
            sx={(theme) => ({
              p: { xs: 1.25, sm: 1.5 },
              borderRadius: "8px",
              border: "1px dashed",
              borderColor: theme.palette.divider,
              bgcolor: alpha(
                theme.palette.info.main,
                theme.palette.mode === "dark" ? 0.08 : 0.04,
              ),
              display: "flex",
              alignItems: "flex-start",
              gap: 1.25,
            })}
          >
            <InfoOutlinedIcon
              sx={{
                fontSize: 18,
                color: "info.main",
                mt: "2px",
                flexShrink: 0,
              }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: "text.primary",
                  fontSize: "0.84rem",
                  lineHeight: 1.4,
                }}
              >
                Bạn chưa thiết lập hạn mức ngân sách
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.8125rem",
                  lineHeight: 1.45,
                  display: "block",
                  mt: 0.25,
                }}
              >
                Thiết lập ngân sách để theo dõi tỷ lệ sử dụng và nhận cảnh báo
                khi chi tiêu gần chạm hạn mức.
              </Typography>
            </Box>
          </Box>
        </>
      ) : (
        <>
          <Box
            sx={{
              display: "flex",
              alignItems: "baseline",
              gap: 0.75,
              mb: 1.5,
              flexWrap: "wrap",
            }}
          >
            <Typography
              variant="h5"
              sx={(theme) => ({
                fontWeight: 700,
                color:
                  theme.palette.mode === "dark"
                    ? theme.palette[paletteKey].light
                    : theme.palette[paletteKey].dark,
                fontSize: { xs: "1.2rem", sm: "1.35rem" },
                fontVariantNumeric: "tabular-nums",
              })}
            >
              {formatVndCurrency(totalExpense)}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                fontWeight: 500,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              / {formatVndCurrency(monthlyLimit)}
            </Typography>
          </Box>

          <Box sx={{ position: "relative", mb: 0.75 }}>
            <LinearProgress
              variant="determinate"
              value={Math.min(Math.max(usagePercentage, 0), 100)}
              sx={(theme) => ({
                height: 10,
                borderRadius: 5,
                bgcolor: theme.palette.action.hover,
                "& .MuiLinearProgress-bar": {
                  borderRadius: 5,
                  bgcolor: theme.palette[paletteKey].main,
                },
              })}
            />
            <Tooltip title="Ngưỡng cảnh báo: 80%" arrow placement="top">
              <Box
                aria-label="Ngưỡng cảnh báo: 80%"
                sx={{
                  position: "absolute",
                  left: "calc(80% - 5px)",
                  top: -3,
                  bottom: -3,
                  px: "4px",
                  zIndex: 1,
                  display: "flex",
                  alignItems: "stretch",
                  cursor: "help",
                }}
              >
                <Box
                  sx={{
                    width: "2px",
                    bgcolor: "warning.main",
                    borderRadius: "1px",
                  }}
                />
              </Box>
            </Tooltip>
          </Box>

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontSize: "0.8125rem",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              0%
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontSize: "0.8125rem",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              100%
            </Typography>
          </Box>
        </>
      )}
    </Box>
  );
};
