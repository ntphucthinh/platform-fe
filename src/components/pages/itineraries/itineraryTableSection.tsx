import React, { useMemo } from "react";
import { alpha } from "@mui/material/styles";
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Tooltip,
  Typography,
} from "@mui/material";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import { tableSx } from "@/components/ui/table/tableStyles";
import { CardPagination } from "@/components/ui/pagination/cardPagination";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";
import type { PaginationModel } from "@/hooks/itineraries/useItineraryList";
import type { IItineraryListItem } from "@/types/pages/itineraries/itinerary";
import { ItineraryCard } from "./itineraryCard";

function CustomNoRowsOverlay() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        py: 4,
        px: 2,
        textAlign: "center",
      }}
    >
      <Typography variant="body1" sx={{ fontWeight: 600, color: "text.primary" }}>
        Không tìm thấy lịch trình nào
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
        Chưa có dữ liệu phù hợp với từ khóa hoặc bộ lọc đã chọn.
      </Typography>
    </Box>
  );
}

export interface ItineraryTableSectionProps {
  rows: IItineraryListItem[];
  total: number;
  page: number;
  perPage: number;
  isLoading: boolean;
  exportingId: number | null;
  paginationModel: PaginationModel;
  onPaginationModelChange: (
    updater: PaginationModel | ((prev: PaginationModel) => PaginationModel),
  ) => void;
  onPageChange: (page: number) => void;
  onView: (item: IItineraryListItem) => void;
  onEdit: (item: IItineraryListItem) => void;
  onExport: (item: IItineraryListItem) => void;
  onDelete: (item: IItineraryListItem) => void;
}

export const ItineraryTableSection: React.FC<ItineraryTableSectionProps> =
  React.memo(
    ({
      rows,
      total,
      page,
      perPage,
      isLoading,
      exportingId,
      paginationModel,
      onPaginationModelChange,
      onPageChange,
      onView,
      onEdit,
      onExport,
      onDelete,
    }) => {
      const { resolveSrc, markFailed, isFallback } = useThemeImageFallback();

      const columns: GridColDef<IItineraryListItem>[] = useMemo(
        () => [
          {
            field: "coverImage",
            headerName: "Lịch trình",
            flex: 2,
            minWidth: 260,
            renderCell: ({ row }) => (
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 1 }}
              >
                <Avatar
                  variant="rounded"
                  src={resolveSrc(row.coverImage)}
                  alt={row.itineraryName}
                  slotProps={{
                    img: {
                      onError: () => markFailed(row.coverImage),
                    },
                  }}
                  sx={{
                    width: 48,
                    height: 44,
                    borderRadius: "8px",
                    bgcolor: "action.hover",
                    flexShrink: 0,
                    "& img": { objectFit: isFallback(row.coverImage) ? "contain" : "cover" },
                  }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    noWrap
                    sx={{
                      fontWeight: 600,
                      color: "text.primary",
                      fontSize: "13.5px",
                      lineHeight: 1.3,
                    }}
                  >
                    {row.itineraryName}
                  </Typography>
                  <Typography
                    noWrap
                    sx={{
                      color: "text.secondary",
                      fontSize: "0.8125rem",
                      mt: 0.25,
                    }}
                  >
                    {row.description}
                  </Typography>
                </Box>
              </Box>
            ),
          },
          {
            field: "destination",
            headerName: "Địa điểm",
            flex: 1.2,
            minWidth: 150,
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
            field: "duration",
            headerName: "Thời lượng",
            width: 130,
            renderCell: ({ value }) => (
              <Typography
                noWrap
                sx={{
                  color: "text.primary",
                  fontSize: "13px",
                  fontWeight: 600,
                }}
              >
                {(value as string) || "—"}
              </Typography>
            ),
          },
          {
            field: "activityCount",
            headerName: "Hoạt động",
            width: 130,
            align: "center",
            headerAlign: "center",
            renderCell: ({ value }) => (
              <Chip
                label={`${value} hoạt động`}
                size="small"
                sx={{
                  bgcolor: "action.hover",
                  color: "text.primary",
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  borderRadius: "6px",
                }}
              />
            ),
          },
          {
            field: "actions",
            headerName: "Thao tác",
            width: 184,
            sortable: false,
            filterable: false,
            disableColumnMenu: true,
            align: "center",
            headerAlign: "center",
            renderCell: ({ row }) => {
              const isRowExporting = exportingId === row.id;
              return (
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                  <Tooltip title="Chi tiết lịch trình">
                    <Button
                      variant="outlined"
                      color="primary"
                      aria-label="Chi tiết lịch trình"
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

                  <Tooltip title="Xuất lịch trình">
                    <Button
                      variant="outlined"
                      color="primary"
                      aria-label={`Xuất lịch trình ${row.itineraryName}`}
                      disabled={exportingId !== null}
                      onClick={() => onExport(row)}
                      sx={(theme) => ({
                        minWidth: 0,
                        width: { xs: 36, sm: 34 },
                        height: { xs: 36, sm: 34 },
                        p: 0,
                        borderRadius: "8px",
                        borderColor: alpha(theme.palette.primary.main, 0.4),
                      })}
                    >
                      {isRowExporting ? (
                        <CircularProgress size={15} color="inherit" />
                      ) : (
                        <FileDownloadOutlinedIcon sx={{ fontSize: 17 }} />
                      )}
                    </Button>
                  </Tooltip>

                  <Tooltip title="Chỉnh sửa lịch trình">
                    <Button
                      variant="contained"
                      color="primary"
                      aria-label="Chỉnh sửa lịch trình"
                      onClick={() => onEdit(row)}
                      sx={{
                        minWidth: 0,
                        width: { xs: 36, sm: 34 },
                        height: { xs: 36, sm: 34 },
                        p: 0,
                        borderRadius: "8px",
                        boxShadow: "none",
                      }}
                    >
                      <EditOutlinedIcon sx={{ fontSize: 17 }} />
                    </Button>
                  </Tooltip>

                  <Tooltip title="Xóa lịch trình">
                    <Button
                      variant="contained"
                      color="error"
                      aria-label="Xóa lịch trình"
                      onClick={() => onDelete(row)}
                      sx={{
                        minWidth: 0,
                        width: { xs: 36, sm: 34 },
                        height: { xs: 36, sm: 34 },
                        p: 0,
                        borderRadius: "8px",
                        boxShadow: "none",
                      }}
                    >
                      <DeleteOutlinedIcon sx={{ fontSize: 17 }} />
                    </Button>
                  </Tooltip>
                </Box>
              );
            },
          },
        ],
        [exportingId, isFallback, markFailed, onDelete, onEdit, onExport, onView, resolveSrc],
      );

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
              border: 1,
              borderColor: "divider",
              overflow: "hidden",
            }}
          >
            <DataGrid
              rows={rows}
              columns={columns}
              getRowId={(row) => row.id}
              loading={isLoading}
              paginationMode="server"
              rowCount={total}
              paginationModel={paginationModel}
              onPaginationModelChange={onPaginationModelChange}
              pageSizeOptions={[5, 10, 20]}
              rowHeight={64}
              columnHeaderHeight={48}
              autoHeight
              disableColumnMenu
              disableColumnSelector
              disableDensitySelector
              disableRowSelectionOnClick
              slots={{
                noRowsOverlay: CustomNoRowsOverlay,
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
            {total === 0 ? (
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
                  Không tìm thấy lịch trình nào
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "text.secondary", mt: 0.5 }}
                >
                  Chưa có dữ liệu phù hợp với từ khóa hoặc bộ lọc đã chọn.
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
                    <ItineraryCard
                      key={item.id}
                      item={item}
                      onView={onView}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onExport={onExport}
                      isExporting={exportingId === item.id}
                    />
                  ))}
                </Box>

                <CardPagination
                  mode="mobile-only"
                  page={page}
                  totalItems={total}
                  perPage={perPage}
                  itemLabel="lịch trình"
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

ItineraryTableSection.displayName = "ItineraryTableSection";
