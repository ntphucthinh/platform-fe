import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import PieChartOutlinedIcon from "@mui/icons-material/PieChartOutlined";
import {
  Box,
  Button,
  Card,
  Chip,
  Collapse,
  LinearProgress,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import React, { useState } from "react";
import { getAccentColors } from "@/theme/semanticColors";
import { FinanceCategoryIcon } from "@/components/pages/finance/common/financeCategoryIcon";
import { overviewCardSx } from "@/constants/finance";
import type { ICategoryBreakdownItem } from "@/types/pages/finance/finance";
import { formatVndCurrency } from "@/utils/financeUtils";

export interface FinanceCategoryBreakdownCardProps {
  totalExpense: number;
  categoryBreakdowns: ICategoryBreakdownItem[];
}

export const FinanceCategoryBreakdownCard: React.FC<
  FinanceCategoryBreakdownCardProps
> = ({ totalExpense, categoryBreakdowns }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  const initialItems = categoryBreakdowns.slice(0, 3);
  const remainingItems = categoryBreakdowns.slice(3);

  const renderCategoryItem = (item: ICategoryBreakdownItem) => (
    <Box
      key={item.category.value}
      sx={{
        p: 1,
        borderRadius: "8px",
        bgcolor: "background.paper",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.25,
          mb: 0.6,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.1,
            minWidth: 0,
          }}
        >
          <FinanceCategoryIcon
            category={item.category.value}
            color={item.category.color}
            size="small"
          />
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: "text.primary",
                fontSize: "0.825rem",
                lineHeight: 1.25,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {item.category.label}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontSize: "0.8125rem",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {item.transactionCount} giao dịch
            </Typography>
          </Box>
        </Box>

        <Box sx={{ textAlign: "right", flexShrink: 0 }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              color: "text.primary",
              fontSize: "0.84rem",
              lineHeight: 1.25,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {formatVndCurrency(item.totalAmount)}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: (theme) =>
                getAccentColors(theme, item.category.color).color,
              fontWeight: 700,
              fontSize: "0.8125rem",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {item.percentageOfTotal}%
          </Typography>
        </Box>
      </Box>

      {/* Individual Proportion Bar */}
      <LinearProgress
        variant="determinate"
        value={Math.min(item.percentageOfTotal, 100)}
        sx={{
          height: 4,
          borderRadius: "4px",
          bgcolor: "surface.subtle",
          "& .MuiLinearProgress-bar": {
            bgcolor: (theme) =>
              getAccentColors(theme, item.category.color).color,
            borderRadius: "4px",
          },
        }}
      />
    </Box>
  );

  return (
    <Card elevation={0} sx={overviewCardSx}>
      <Box>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.25,
            pb: 1.5,
            mb: 2,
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
            <PieChartOutlinedIcon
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
                Cơ cấu chi tiêu theo danh mục
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.8125rem",
                  lineHeight: 1.35,
                  mt: 0.25,
                  display: "block",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                Tổng chi: {formatVndCurrency(totalExpense)}
              </Typography>
            </Box>
          </Box>
          <Chip
            label={`${categoryBreakdowns.length} nhóm`}
            size="small"
            sx={{
              height: 24,
              borderRadius: "8px",
              bgcolor: "action.selected",
              color: "primary.main",
              fontWeight: 600,
              fontSize: "0.75rem",
              flexShrink: 0,
            }}
          />
        </Box>

        {/* Proportional Distribution Bar */}
        {categoryBreakdowns.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Box
              sx={{
                display: "flex",
                width: "100%",
                height: 14,
                borderRadius: "8px",
                overflow: "hidden",
                bgcolor: "surface.subtle",
                p: "2px",
                gap: "3px",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              {categoryBreakdowns
                .filter((item) => item.totalAmount > 0)
                .map((item) => (
                  <Tooltip
                    key={item.category.value}
                    title={`${item.category.label}: ${formatVndCurrency(
                      item.totalAmount,
                    )} (${item.percentageOfTotal}%)`}
                    arrow
                  >
                    <Box
                      sx={{
                        width: `${Math.max(item.percentageOfTotal, 4)}%`,
                        bgcolor: (theme) =>
                          getAccentColors(theme, item.category.color).color,
                        height: "100%",
                        borderRadius: "4px",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </Tooltip>
                ))}
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mt: 0.85,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.8125rem",
                }}
              >
                Tỷ trọng chi tiêu
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                100%
              </Typography>
            </Box>
          </Box>
        )}

        {/* Category Breakdown List */}
        {categoryBreakdowns.length === 0 ? (
          <Box
            sx={{
              py: 5,
              textAlign: "center",
              color: "text.secondary",
            }}
          >
            <Typography variant="body2">
              Chưa có khoản chi tiêu nào trong tháng này.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 0.85,
              }}
            >
              {initialItems.map(renderCategoryItem)}
            </Box>

            {remainingItems.length > 0 && (
              <Collapse in={!isMobile || isMobileExpanded} timeout={250}>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.85,
                    pt: 0.85,
                  }}
                >
                  {remainingItems.map(renderCategoryItem)}
                </Box>
              </Collapse>
            )}

            {remainingItems.length > 0 && (
              <Box
                sx={{
                  display: { xs: "flex", sm: "none" },
                  justifyContent: "center",
                  pt: 1.25,
                }}
              >
                <Button
                  variant="text"
                  size="small"
                  onClick={() => setIsMobileExpanded((prev) => !prev)}
                  endIcon={
                    isMobileExpanded ? (
                      <KeyboardArrowUpIcon
                        sx={{ fontSize: "16px !important" }}
                      />
                    ) : (
                      <KeyboardArrowDownIcon
                        sx={{ fontSize: "16px !important" }}
                      />
                    )
                  }
                  sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "0.8125rem",
                    color: "primary.main",
                    py: 0.25,
                    px: 1,
                    borderRadius: "8px",
                    "&:hover": {
                      bgcolor: "action.hover",
                    },
                  }}
                >
                  {isMobileExpanded
                    ? "Thu gọn"
                    : `Xem thêm ${remainingItems.length} nhóm còn lại`}
                </Button>
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Card>
  );
};
