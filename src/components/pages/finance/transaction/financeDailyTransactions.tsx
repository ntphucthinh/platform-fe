import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import React from "react";
import {
  getFilledSemanticColors,
  getSemanticColors,
} from "@/theme/semanticColors";
import { FinanceCategoryIcon } from "@/components/pages/finance/common/financeCategoryIcon";
import { TransactionType } from "@/constants/finance";
import type { IFinanceTransaction } from "@/types/pages/finance/finance";
import {
  formatVndCurrency,
  getTransactionCategory,
} from "@/utils/financeUtils";

interface FinanceDailyTransactionsProps {
  activeDateFormatted: string;
  activeCalendarDate: string;
  todayStr: string;
  selectedCalendarTransactions: IFinanceTransaction[];
  selectedCalendarTotals: { expense: number; income: number };
  setEditingTransaction: React.Dispatch<
    React.SetStateAction<IFinanceTransaction | null>
  >;
  setItemToDelete: React.Dispatch<
    React.SetStateAction<IFinanceTransaction | null>
  >;
  setIsAddDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export function FinanceDailyTransactions({
  activeDateFormatted,
  activeCalendarDate,
  todayStr,
  selectedCalendarTransactions,
  selectedCalendarTotals,
  setEditingTransaction,
  setItemToDelete,
  setIsAddDialogOpen,
}: FinanceDailyTransactionsProps) {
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
        display: "flex",
        flexDirection: "column",
        height: "100%",
        minHeight: 0,
      }}
    >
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
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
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
            Giao dịch ngày {activeDateFormatted}
          </Typography>
          {activeCalendarDate === todayStr && (
            <Chip
              label="Hôm nay"
              size="small"
              sx={{
                height: 20,
                borderRadius: "4px",
                bgcolor: "action.selected",
                color: "primary.main",
                fontWeight: 600,
                fontSize: "0.75rem",
              }}
            />
          )}
          <Chip
            label={`${selectedCalendarTransactions.length} giao dịch`}
            size="small"
            sx={{
              height: 20,
              borderRadius: "4px",
              bgcolor: "surface.subtle",
              color: "text.secondary",
              fontSize: "0.75rem",
              fontWeight: 600,
            }}
          />
        </Box>

        {(selectedCalendarTotals.expense > 0 ||
          selectedCalendarTotals.income > 0) && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flexWrap: "wrap",
            }}
          >
            {selectedCalendarTotals.expense > 0 && (
              <Typography
                variant="body2"
                sx={{
                  color: (theme) => getSemanticColors(theme, "error").color,
                  fontWeight: 700,
                  fontSize: "0.825rem",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                Tổng chi: -{formatVndCurrency(selectedCalendarTotals.expense)}
              </Typography>
            )}
            {selectedCalendarTotals.income > 0 && (
              <Typography
                variant="body2"
                sx={{
                  color: (theme) => getSemanticColors(theme, "success").color,
                  fontWeight: 700,
                  fontSize: "0.825rem",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                Tổng thu: +{formatVndCurrency(selectedCalendarTotals.income)}
              </Typography>
            )}
          </Box>
        )}
      </Box>

      {/* List of transactions for this selected date */}
      {selectedCalendarTransactions.length > 0 ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            overflowY: "auto",
            pr: 0.5,
            maxHeight: { xs: 360, lg: "none" },
            flex: { xs: "none", lg: 1 },
            minHeight: { xs: "auto", lg: 0 },
          }}
        >
          {selectedCalendarTransactions.map((tx) => {
            const cat = getTransactionCategory(tx.category);
            const isExpense = tx.type === TransactionType.Expense;

            return (
              <Box
                key={tx.id}
                sx={{
                  p: 1.25,
                  borderRadius: "8px",
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "surface.subtle",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.25,
                  transition:
                    "background-color 0.15s ease, border-color 0.15s ease",
                  "&:hover": {
                    bgcolor: "action.hover",
                    borderColor: "primary.light",
                  },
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
                  <FinanceCategoryIcon
                    category={cat.value}
                    color={cat.color}
                    size="small"
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        color: "text.primary",
                        fontSize: "0.825rem",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {tx.note?.trim() ? tx.note : cat.label}
                    </Typography>
                    {tx.note?.trim() && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          fontSize: "0.8125rem",
                          display: "block",
                          mt: 0.15,
                        }}
                      >
                        {cat.label}
                      </Typography>
                    )}
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    flexShrink: 0,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.875rem",
                      color: (theme) =>
                        getSemanticColors(
                          theme,
                          isExpense ? "error" : "success",
                        ).color,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {isExpense ? "-" : "+"}
                    {formatVndCurrency(tx.amount)}
                  </Typography>

                  <Box
                    sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
                  >
                    <Tooltip title="Chỉnh sửa giao dịch này">
                      <IconButton
                        size="small"
                        aria-label="Chỉnh sửa giao dịch"
                        onClick={() => setEditingTransaction(tx)}
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: "8px",
                          border: "1px solid",
                          borderColor: "primary.light",
                          bgcolor: "action.selected",
                          color: "primary.main",
                          "&:hover": {
                            color: "primary.contrastText",
                            bgcolor: "primary.main",
                            borderColor: "primary.main",
                          },
                        }}
                      >
                        <EditOutlinedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Xóa giao dịch này">
                      <IconButton
                        size="small"
                        color="error"
                        aria-label="Xóa giao dịch"
                        onClick={() => setItemToDelete(tx)}
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: "8px",
                          border: "1px solid",
                          borderColor: "error.main",
                          bgcolor: (theme) =>
                            getSemanticColors(theme, "error").backgroundColor,
                          color: (theme) =>
                            getSemanticColors(theme, "error").color,
                          "&:hover": {
                            color: (theme) =>
                              getFilledSemanticColors(theme, "error").color,
                            bgcolor: (theme) =>
                              getFilledSemanticColors(theme, "error")
                                .backgroundColor,
                            borderColor: "error.main",
                          },
                        }}
                      >
                        <DeleteOutlinedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      ) : (
        <Box
          sx={{
            py: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            flex: 1,
            textAlign: "center",
            color: "text.secondary",
            fontSize: "0.85rem",
          }}
        >
          <ReceiptLongOutlinedIcon
            sx={{ fontSize: 36, color: "text.disabled", mb: 1 }}
          />
          <Typography
            variant="body2"
            sx={{ fontWeight: 600, color: "text.secondary" }}
          >
            Không có giao dịch phát sinh
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "text.disabled", mt: 0.5, mb: 1.5 }}
          >
            Ngày {activeDateFormatted} chưa có khoản chi tiêu hoặc thu nhập nào.
          </Typography>
          <Button
            variant="outlined"
            size="small"
            startIcon={<AddIcon />}
            onClick={() => setIsAddDialogOpen(true)}
            sx={{
              borderRadius: "8px",
              fontSize: "0.8125rem",
              fontWeight: 600,
              textTransform: "none",
            }}
          >
            Thêm vào ngày này
          </Button>
        </Box>
      )}
    </Card>
  );
}
