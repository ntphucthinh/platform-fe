import React, { useMemo } from "react";
import { alpha } from "@mui/material/styles";
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Link,
  Tooltip,
  Typography,
} from "@mui/material";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { tableSx } from "@/components/ui/table/tableStyles";
import { CardPagination } from "@/components/ui/pagination/cardPagination";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";
import type { PaginationModel } from "@/hooks/homestays/useHomestayList";
import type { IHomestayItem } from "@/types/pages/homestay/homestay";
import { AdminHomestayCard } from "./adminHomestayCard";

function CustomNoRowsOverlay() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        py: 3,
        px: 2,
        textAlign: "center",
      }}
    >
      <Typography variant="body1" sx={{ fontWeight: 600, color: "text.primary" }}>
        Không tìm thấy homestay nào
      </Typography>
      <Typography variant="body2" sx={{ color: "text.disabled", mt: 0.5 }}>
        Chưa có dữ liệu homestay trong cơ sở dữ liệu hoặc từ khóa tìm kiếm không
        khớp.
      </Typography>
    </Box>
  );
}

function CustomLoadingOverlay() {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        minHeight: 200,
      }}
    >
      <CircularProgress size={32} />
    </Box>
  );
}

export interface AdminHomestayTableProps {
  rows: IHomestayItem[];
  total: number;
  page: number;
  pageSize: number;
  isSearching: boolean;
  isLoading: boolean;
  paginationModel: PaginationModel;
  onPaginationModelChange: (
    updater: PaginationModel | ((prev: PaginationModel) => PaginationModel),
  ) => void;
  onPageChange: (page: number) => void;
  onView: (item: IHomestayItem) => void;
  onEdit: (item: IHomestayItem) => void;
  onDelete: (item: IHomestayItem) => void;
}

export const AdminHomestayTable: React.FC<AdminHomestayTableProps> = React.memo(
  ({
    rows,
    total,
    page,
    pageSize,
    isSearching,
    isLoading,
    paginationModel,
    onPaginationModelChange,
    onPageChange,
    onView,
    onEdit,
    onDelete,
  }) => {
    const { resolveSrc, markFailed, isFallback } = useThemeImageFallback();

    const columns: GridColDef<IHomestayItem>[] = useMemo(
      () => [
        {
          field: "image",
          headerName: "Hình Ảnh",
          width: 100,
          sortable: false,
          filterable: false,
          renderCell: ({ row }) => {
            const firstImage =
              row.mainImage ||
              (row.images && row.images.length > 0 && row.images[0]
                ? row.images[0]
                : null);
            return (
              <Box
                sx={{ display: "flex", alignItems: "center", height: "100%" }}
              >
                <Avatar
                  variant="rounded"
                  src={resolveSrc(firstImage)}
                  alt={row.name}
                  sx={{
                    width: 48,
                    height: 44,
                    borderRadius: "8px",
                    bgcolor: "action.hover",
                    "& img": {
                      objectFit: isFallback(firstImage) ? "contain" : "cover",
                    },
                  }}
                  slotProps={{
                    img: {
                      onError: () => markFailed(firstImage),
                    },
                  }}
                />
              </Box>
            );
          },
        },
        {
          field: "name",
          headerName: "Tên Homestay",
          flex: 1.5,
          minWidth: 200,
          renderCell: ({ value }) => (
            <Typography
              noWrap
              sx={{
                fontWeight: 600,
                color: "text.primary",
                fontSize: "13.5px",
              }}
            >
              {value as string}
            </Typography>
          ),
        },
        {
          field: "address",
          headerName: "Địa Điểm",
          flex: 1.2,
          minWidth: 160,
          renderCell: ({ value }) => (
            <Typography
              noWrap
              sx={{
                color: "text.secondary",
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              {(value as string) || "—"}
            </Typography>
          ),
        },
        {
          field: "rooms",
          headerName: "Loại Phòng",
          width: 160,
          sortable: false,
          renderCell: ({ row }) => (
            <Box sx={{ display: "flex", alignItems: "center", height: "100%" }}>
              <Chip
                label={`${(row.rooms || []).length} loại phòng`}
                size="small"
                sx={{
                  bgcolor: "action.hover",
                  color: "text.primary",
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  borderRadius: "6px",
                }}
              />
            </Box>
          ),
        },
        {
          field: "googleMapsUrl",
          headerName: "Google Map",
          width: 150,
          sortable: false,
          filterable: false,
          align: "center",
          headerAlign: "center",
          renderCell: ({ value }) =>
            value ? (
              <Tooltip title={value as string}>
                <Link
                  href={value as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="none"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Chip
                    label="Xem Map"
                    size="small"
                    sx={(theme) => ({
                      bgcolor: alpha(theme.palette.success.main, 0.12),
                      color:
                        theme.palette.mode === "dark"
                          ? "success.main"
                          : "success.dark",
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      cursor: "pointer",
                      borderRadius: "6px",
                      "&:hover": {
                        bgcolor: alpha(theme.palette.success.main, 0.2),
                      },
                    })}
                  />
                </Link>
              </Tooltip>
            ) : (
              <Typography sx={{ color: "text.secondary", fontSize: "0.8125rem" }}>
                —
              </Typography>
            ),
        },
        {
          field: "actions",
          headerName: "Hành Động",
          width: 160,
          sortable: false,
          filterable: false,
          disableColumnMenu: true,
          align: "center",
          headerAlign: "center",
          renderCell: ({ row }) => (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
              <Tooltip title="Xem chi tiết homestay">
                <Button
                  variant="outlined"
                  color="primary"
                  aria-label="Xem chi tiết homestay"
                  onClick={() => onView(row)}
                  sx={(theme) => ({
                    minWidth: 0,
                    width: { xs: 36, sm: 34 },
                    height: { xs: 36, sm: 34 },
                    p: 0,
                    borderRadius: "8px",
                    borderColor: alpha(theme.palette.primary.main, 0.4),
                  })}
                >
                  <VisibilityOutlinedIcon sx={{ fontSize: 17 }} />
                </Button>
              </Tooltip>

              <Tooltip title="Chỉnh sửa homestay">
                <Button
                  variant="contained"
                  color="info"
                  aria-label="Chỉnh sửa homestay"
                  onClick={() => onEdit(row)}
                  sx={{
                    minWidth: 0,
                    width: { xs: 36, sm: 34 },
                    height: { xs: 36, sm: 34 },
                    p: 0,
                    borderRadius: "8px",
                  }}
                >
                  <EditOutlinedIcon sx={{ fontSize: 17, color: "inherit" }} />
                </Button>
              </Tooltip>

              <Tooltip title="Xóa homestay">
                <Button
                  variant="contained"
                  color="error"
                  aria-label="Xóa homestay"
                  onClick={() => onDelete(row)}
                  sx={{
                    minWidth: 0,
                    width: { xs: 36, sm: 34 },
                    height: { xs: 36, sm: 34 },
                    p: 0,
                    borderRadius: "8px",
                  }}
                >
                  <DeleteOutlinedIcon sx={{ fontSize: 17, color: "inherit" }} />
                </Button>
              </Tooltip>
            </Box>
          ),
        },
      ],
      [isFallback, markFailed, onDelete, onEdit, onView, resolveSrc],
    );

    const effectiveTotal = isSearching ? rows.length : total;

    return (
      <>
        {/* DataGrid (Desktop sm+) */}
        <Card
          elevation={0}
          sx={{
            display: { xs: "none", sm: "block" },
            width: "100%",
            bgcolor: "background.paper",
            borderRadius: "12px",
            border: "1px solid",
            borderColor: "divider",
            overflow: "hidden",
          }}
        >
          <DataGrid
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            loading={isLoading}
            paginationMode={isSearching ? "client" : "server"}
            rowCount={isSearching ? undefined : total}
            paginationModel={paginationModel}
            onPaginationModelChange={onPaginationModelChange}
            pageSizeOptions={[5, 10, 25, 50]}
            rowHeight={64}
            columnHeaderHeight={48}
            autoHeight
            disableColumnMenu
            disableColumnSelector
            disableDensitySelector
            disableRowSelectionOnClick
            slots={{
              noRowsOverlay: CustomNoRowsOverlay,
              loadingOverlay: CustomLoadingOverlay,
            }}
            sx={tableSx}
          />
        </Card>

        {/* Mobile Card Grid & Pagination (xs only) */}
        <Box
          sx={{
            display: { xs: "flex", sm: "none" },
            flexDirection: "column",
            gap: 1.5,
            width: "100%",
          }}
        >
          {rows.length === 0 ? (
            <Card
              elevation={0}
              sx={{
                borderRadius: "12px",
                border: "1px dashed",
                borderColor: "divider",
                bgcolor: "surface.subtle",
                p: 4,
                textAlign: "center",
              }}
            >
              <Typography
                variant="body1"
                sx={{ fontWeight: 600, color: "text.primary" }}
              >
                Không tìm thấy homestay nào
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", mt: 0.5 }}
              >
                Chưa có dữ liệu homestay trong cơ sở dữ liệu hoặc từ khóa tìm
                kiếm không khớp.
              </Typography>
            </Card>
          ) : (
            <>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: 1.25,
                  width: "100%",
                }}
              >
                {rows.map((item) => (
                  <AdminHomestayCard
                    key={item.id}
                    homestay={item}
                    onView={onView}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </Box>

              <CardPagination
                mode="mobile-only"
                page={page}
                totalItems={effectiveTotal}
                perPage={pageSize}
                itemLabel="homestay"
                onPageChange={onPageChange}
                isLoading={isLoading}
              />
            </>
          )}
        </Box>
      </>
    );
  },
);

AdminHomestayTable.displayName = "AdminHomestayTable";
