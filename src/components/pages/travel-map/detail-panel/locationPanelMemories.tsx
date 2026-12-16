import React from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardMedia,
  CardContent,
} from "@mui/material";
import FlightTakeoffRoundedIcon from "@mui/icons-material/FlightTakeoffRounded";
import PhotoCameraBackOutlinedIcon from "@mui/icons-material/PhotoCameraBackOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router-dom";
import type { ILocationWithDetails } from "@/types/pages/travel-map/travelMap";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";
import {
  countTotalPhotos,
  formatDateRangeVietnamese,
} from "@/utils/travelMemoryUtils";

export interface LocationPanelMemoriesProps {
  location: ILocationWithDetails;
  isVisited: boolean;
}

export const LocationPanelMemories: React.FC<LocationPanelMemoriesProps> = ({
  location,
  isVisited,
}) => {
  const navigate = useNavigate();
  const { resolveSrc, markFailed, isFallback } = useThemeImageFallback();

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1.5,
        }}
      >
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 700, color: "text.primary" }}
        >
          Kỷ niệm tại đây ({location.memories.length})
        </Typography>

        <Button
          size="small"
          startIcon={<AddIcon sx={{ fontSize: 14 }} />}
          onClick={() => navigate("/admin/travel-memories/create")}
          sx={{
            fontSize: "0.8125rem",
            textTransform: "none",
            fontWeight: 600,
            color: "primary.main",
          }}
        >
          Thêm kỷ niệm
        </Button>
      </Box>

      {location.memories.length === 0 ? (
        <Card
          elevation={0}
          sx={{
            p: 2.5,
            textAlign: "center",
            borderRadius: "10px",
            border: "1px dashed",
            borderColor: "divider",
            bgcolor: "action.hover",
          }}
        >
          <FlightTakeoffRoundedIcon
            sx={{ fontSize: 32, color: "text.disabled", mb: 1 }}
          />
          <Typography
            variant="body2"
            sx={{ color: "text.secondary", fontWeight: 600, mb: 1 }}
          >
            Chưa có chuyến đi nào được lưu
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "text.disabled", display: "block", mb: 1.5 }}
          >
            {isVisited
              ? "Bạn đã ghé thăm nơi này nhưng chưa nhập kỷ niệm hoặc album ảnh."
              : "Địa điểm này đang nằm trong danh sách muốn đến trong tương lai."}
          </Typography>
          <Button
            size="small"
            variant="outlined"
            color="primary"
            onClick={() => navigate("/admin/travel-memories/create")}
            sx={{
              borderRadius: "6px",
              fontSize: "0.8125rem",
              textTransform: "none",
              fontWeight: 600,
            }}
          >
            Tạo kỷ niệm chuyến đi
          </Button>
        </Card>
      ) : (
        <Box
          sx={(theme) => ({
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            ...(location.memories.length > 2 && {
              maxHeight: 280,
              overflowY: "auto",
              pr: 0.5,
              "&::-webkit-scrollbar": {
                width: "4px",
              },
              "&::-webkit-scrollbar-track": {
                backgroundColor: "transparent",
              },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: theme.palette.divider,
                borderRadius: "4px",
              },
              "&::-webkit-scrollbar-thumb:hover": {
                backgroundColor: theme.palette.text.disabled,
              },
              scrollbarWidth: "thin",
              scrollbarColor: `${theme.palette.divider} transparent`,
            }),
          })}
        >
          {location.memories.map((mem) => {
            const fallback = isFallback(mem.coverImage);
            const photosCount =
              typeof mem.photoCount === "number"
                ? mem.photoCount
                : countTotalPhotos(mem.days);
            const dateText = formatDateRangeVietnamese(
              mem.startDate,
              mem.endDate,
            );

            return (
              <Card
                key={mem.id}
                elevation={0}
                onClick={() => navigate(`/admin/travel-memories/${mem.id}`)}
                sx={{
                  borderRadius: "12px",
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "background.paper",
                  display: "flex",
                  overflow: "hidden",
                  cursor: "pointer",
                  transition: "all 0.15s ease-in-out",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                    borderColor: "primary.main",
                  },
                }}
              >
                <CardMedia
                  component="img"
                  image={resolveSrc(mem.coverImage)}
                  alt={mem.title}
                  onError={() => markFailed(mem.coverImage)}
                  sx={{
                    width: 90,
                    minHeight: 85,
                    objectFit: fallback ? "contain" : "cover",
                    p: fallback ? 1 : 0,
                    bgcolor: fallback ? "transparent" : "action.hover",
                    boxSizing: "border-box",
                    flexShrink: 0,
                  }}
                />

                <CardContent
                  sx={{
                    p: 1.5,
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    "&:last-child": { pb: 1.5 },
                  }}
                >
                  <Box>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        fontWeight: 700,
                        color: "text.primary",
                        fontSize: "0.9rem",
                        lineHeight: 1.3,
                        mb: 0.5,
                      }}
                    >
                      {mem.title}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.5,
                        color: "text.secondary",
                        fontSize: "0.8125rem",
                      }}
                    >
                      <CalendarMonthOutlinedIcon sx={{ fontSize: 13 }} />
                      {dateText}
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      color: "primary.main",
                      fontSize: "0.8125rem",
                      fontWeight: 600,
                      mt: 1,
                    }}
                  >
                    <PhotoCameraBackOutlinedIcon sx={{ fontSize: 14 }} />
                    {photosCount} ảnh
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}
    </Box>
  );
};
