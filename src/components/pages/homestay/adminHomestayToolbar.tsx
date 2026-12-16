import React from "react";
import {
  Box,
  Button,
  Card,
  InputAdornment,
  TextField,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";

export interface AdminHomestayToolbarProps {
  searchTerm: string;
  isLoading: boolean;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
  onCreate: () => void;
}

export const AdminHomestayToolbar: React.FC<AdminHomestayToolbarProps> =
  React.memo(
    ({ searchTerm, isLoading, onSearchChange, onRefresh, onCreate }) => {
      return (
        <Card
          elevation={0}
          sx={{
            p: { xs: 1.25, sm: 1.5 },
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
            borderRadius: "12px",
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <TextField
            placeholder="Tìm kiếm homestay theo tên, địa điểm, mô tả..."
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
              width: { xs: "100%", sm: 360 },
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

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              width: { xs: "100%", sm: "auto" },
              justifyContent: { xs: "space-between", sm: "flex-end" },
            }}
          >
            <Tooltip title="Tải lại dữ liệu">
              <Button
                variant="outlined"
                color="inherit"
                onClick={onRefresh}
                disabled={isLoading}
                sx={{
                  minWidth: 40,
                  width: 40,
                  height: 40,
                  minHeight: 40,
                  maxHeight: 40,
                  p: 0,
                  borderRadius: "8px",
                }}
              >
                <RefreshIcon fontSize="small" />
              </Button>
            </Tooltip>

            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={onCreate}
              sx={{
                flex: { xs: 1, sm: "initial" },
                height: 40,
                minHeight: 40,
                maxHeight: 40,
                px: 2,
                borderRadius: "8px",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.85rem",
                whiteSpace: "nowrap",
                boxShadow: "0 1px 3px 0 rgba(25, 118, 210, 0.25)",
                "&:hover": {
                  boxShadow: "0 2px 6px 0 rgba(25, 118, 210, 0.35)",
                },
              }}
            >
              Thêm Homestay Mới
            </Button>
          </Box>
        </Card>
      );
    },
  );

AdminHomestayToolbar.displayName = "AdminHomestayToolbar";
