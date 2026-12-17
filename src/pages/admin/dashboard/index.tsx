import { useMemo } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Button,
  Chip,
  Tooltip,
} from "@mui/material";
import { alpha, type Theme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import AddIcon from "@mui/icons-material/Add";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import CollectionsBookmarkOutlinedIcon from "@mui/icons-material/CollectionsBookmarkOutlined";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import PhotoCameraBackOutlinedIcon from "@mui/icons-material/PhotoCameraBackOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import AddHomeWorkOutlinedIcon from "@mui/icons-material/AddHomeWorkOutlined";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { getSemanticColors } from "@/theme/semanticColors";
import { HeaderTitle } from "@/components/ui/header/headerTitle";
import { useItineraryList } from "@/hooks/itineraries/useItineraryList";
import { useTravelMemoryList } from "@/hooks/travel-memories/useTravelMemoryList";
import { useHomestayList } from "@/hooks/homestays/useHomestayList";
import {
  countTotalPhotos,
  getTravelMemoryLocationName,
  formatDateRangeVietnamese,
  calculateCalendarDuration,
} from "@/utils/travelMemoryUtils";
import { useThemeImageFallback } from "@/hooks/common/useDefaultNoImage";

interface RecentlyUpdatedItem {
  id: string;
  title: string;
  type: "homestay" | "itinerary" | "memory";
  typeLabel: string;
  typeColor: "primary" | "success" | "info";
  dateDisplay: string;
  rawDate: number;
  targetUrl: string;
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { resolveSrc, markFailed, isFallback } = useThemeImageFallback();

  // 1. Data States
  const { data: homestays } = useHomestayList();
  const { data: itineraries } = useItineraryList();
  const { data: memories = [], total: totalMemories } = useTravelMemoryList({
    page: 1,
  });

  // 2. Derived Metrics
  const totalPhotosCount = useMemo(() => {
    return memories.reduce(
      (acc, memory) => acc + countTotalPhotos(memory.days),
      0,
    );
  }, [memories]);

  // 4. Latest 3-4 Travel Memories (sorted by startDate descending)
  const recentMemories = useMemo(() => {
    return [...memories]
      .sort((a, b) => {
        const dateA = a.startDate || "";
        const dateB = b.startDate || "";
        return dateB.localeCompare(dateA);
      })
      .slice(0, 3);
  }, [memories]);

  // 5. Recently Updated Content
  const recentlyUpdatedItems = useMemo<RecentlyUpdatedItem[]>(() => {
    const items: RecentlyUpdatedItem[] = [];

    // Memories
    memories.forEach((mem) => {
      const timeStr = mem.startDate;
      if (timeStr) {
        const parsed = dayjs(timeStr);
        items.push({
          id: `mem-${mem.id}`,
          title: mem.title,
          type: "memory",
          typeLabel: "Kỷ niệm",
          typeColor: "info",
          dateDisplay: parsed.isValid() ? parsed.format("DD/MM/YYYY") : timeStr,
          rawDate: parsed.isValid() ? parsed.valueOf() : 0,
          targetUrl: `/admin/travel-memories/${mem.id}`,
        });
      }
    });

    // Itineraries
    itineraries.forEach((it) => {
      const timeStr = it.updatedAt;
      if (timeStr) {
        const parsed = dayjs(timeStr, [
          "DD/MM/YYYY",
          "YYYY-MM-DD",
          "YYYY-MM-DDTHH:mm:ss.SSSZ",
        ]);
        items.push({
          id: `it-${it.id}`,
          title: it.itineraryName,
          type: "itinerary",
          typeLabel: "Lịch trình",
          typeColor: "success",
          dateDisplay: parsed.isValid() ? parsed.format("DD/MM/YYYY") : timeStr,
          rawDate: parsed.isValid() ? parsed.valueOf() : 0,
          targetUrl: `/admin/itineraries/${it.id}/detail`,
        });
      }
    });

    // Homestays
    homestays.forEach((hs) => {
      const timeStr = hs.updatedAt || hs.createdAt;
      if (timeStr) {
        const parsed = dayjs(timeStr);
        items.push({
          id: `hs-${hs.id}`,
          title: hs.name,
          type: "homestay",
          typeLabel: "Homestay",
          typeColor: "primary",
          dateDisplay: parsed.isValid() ? parsed.format("DD/MM/YYYY") : timeStr,
          rawDate: parsed.isValid() ? parsed.valueOf() : 0,
          targetUrl: `/admin/homestay`,
        });
      }
    });

    return items.sort((a, b) => b.rawDate - a.rawDate).slice(0, 5);
  }, [memories, itineraries, homestays]);

  // Summary statistics cards definition
  const summaryCards = [
    {
      title: "Homestays",
      value: homestays.length,
      subtitle: "Chỗ nghỉ đang quản lý",
      icon: (
        <HomeWorkOutlinedIcon
          sx={{
            fontSize: 28,
            color: (theme) => getSemanticColors(theme, "info").color,
          }}
        />
      ),
      iconBg: (theme: Theme) =>
        theme.palette.mode === "dark"
          ? alpha(theme.palette.info.main, 0.16)
          : "#E0F2FE",
      actionUrl: "/admin/homestay",
    },
    {
      title: "Lịch trình",
      value: itineraries.length,
      subtitle: "Kế hoạch du lịch đã lập",
      icon: (
        <ExploreOutlinedIcon
          sx={{
            fontSize: 28,
            color: (theme) => getSemanticColors(theme, "success").color,
          }}
        />
      ),
      iconBg: (theme: Theme) =>
        theme.palette.mode === "dark"
          ? alpha(theme.palette.success.main, 0.16)
          : "#ECFDF5",
      actionUrl: "/admin/itineraries",
    },
    {
      title: "Kỷ niệm chuyến đi",
      value: totalMemories > 0 ? totalMemories : memories.length,
      subtitle: "Hành trình đã lưu lại",
      icon: (
        <CollectionsBookmarkOutlinedIcon
          sx={{ fontSize: 28, color: "primary.main" }}
        />
      ),
      iconBg: (theme: Theme) =>
        theme.palette.mode === "dark"
          ? alpha(theme.palette.primary.main, 0.16)
          : "#EFF6FF",
      actionUrl: "/admin/travel-memories",
    },
    {
      title: "Ảnh kỷ niệm",
      value: totalPhotosCount,
      subtitle: "Khoảnh khắc được lưu giữ",
      icon: (
        <PhotoLibraryOutlinedIcon
          sx={{
            fontSize: 28,
            color: (theme) => getSemanticColors(theme, "warning").color,
          }}
        />
      ),
      iconBg: (theme: Theme) =>
        theme.palette.mode === "dark"
          ? alpha(theme.palette.warning.main, 0.16)
          : "#FFFBEB",
      actionUrl: "/admin/travel-memories",
    },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2, sm: 2.5 },
        pb: { xs: 3, sm: 4 },
      }}
    >
      <HeaderTitle>Dashboard</HeaderTitle>

      {/* SECTION A: Welcome Header */}
      <Box
        sx={{
          bgcolor: "background.paper",
          borderRadius: "16px",
          border: "1px solid",
          borderColor: "divider",
          p: { xs: 2.5, sm: 3.5 },
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          gap: 2.5,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: "text.primary",
              fontSize: { xs: "1.5rem", sm: "1.75rem" },
              mb: 0.75,
              letterSpacing: "-0.02em",
            }}
          >
            Chào mừng trở lại!
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "0.95rem", sm: "1rem" },
            }}
          >
            Cùng lưu giữ những hành trình và khoảnh khắc đáng nhớ.
          </Typography>
        </Box>

        {/* Quick Action Buttons */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
            width: { xs: "100%", md: "auto" },
          }}
        >
          <Button
            variant="outlined"
            startIcon={<AddHomeWorkOutlinedIcon />}
            onClick={() =>
              navigate("/admin/homestay", { state: { openCreate: true } })
            }
            sx={{
              borderRadius: "8px",
              borderColor: "divider",
              color: "text.primary",
              fontWeight: 600,
              textTransform: "none",
              px: 2,
              height: 40,
              "&:hover": {
                bgcolor: "action.hover",
                borderColor: "text.disabled",
              },
            }}
          >
            Thêm Homestay
          </Button>

          <Button
            variant="outlined"
            startIcon={<MapOutlinedIcon />}
            onClick={() => navigate("/admin/itineraries/create")}
            sx={{
              borderRadius: "8px",
              borderColor: "divider",
              color: "text.primary",
              fontWeight: 600,
              textTransform: "none",
              px: 2,
              height: 40,
              "&:hover": {
                bgcolor: "action.hover",
                borderColor: "text.disabled",
              },
            }}
          >
            Tạo lịch trình
          </Button>

          <Button
            variant="contained"
            color="primary"
            startIcon={<AddPhotoAlternateOutlinedIcon />}
            onClick={() => navigate("/admin/travel-memories/create")}
            sx={{
              borderRadius: "8px",
              fontWeight: 600,
              textTransform: "none",
              px: 2.25,
              height: 40,
              boxShadow: "none",
            }}
          >
            Thêm kỷ niệm
          </Button>
        </Box>
      </Box>

      {/* SECTION B: Content Overview (Four Summary Cards) */}
      <Grid container spacing={2.5}>
        {summaryCards.map((card, idx) => (
          <Grid key={idx} sx={{ width: { xs: "100%", sm: "50%", md: "25%" } }}>
            <Card
              elevation={0}
              role="button"
              tabIndex={0}
              onClick={() => navigate(card.actionUrl)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(card.actionUrl);
                }
              }}
              sx={{
                bgcolor: "background.paper",
                borderRadius: "14px",
                border: "1px solid",
                borderColor: "divider",
                p: 2.5,
                height: "100%",
                cursor: "pointer",
                transition: "all 0.2s ease",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 6px 20px -2px rgba(0, 0, 0, 0.06)",
                  borderColor: "primary.light",
                },
                "&:focus-visible": {
                  outline: "2px solid",
                  outlineColor: "primary.main",
                  outlineOffset: 2,
                },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 2,
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 600,
                    color: "text.secondary",
                    fontSize: "0.9rem",
                  }}
                >
                  {card.title}
                </Typography>
                <Box
                  sx={{
                    p: 1.25,
                    borderRadius: "10px",
                    bgcolor: card.iconBg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {card.icon}
                </Box>
              </Box>

              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  mb: 0.5,
                  fontSize: { xs: "1.75rem", sm: "2rem" },
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {card.value.toLocaleString("vi-VN")}
              </Typography>

              <Typography
                variant="body2"
                sx={{ color: "text.secondary", fontSize: "0.85rem" }}
              >
                {card.subtitle}
              </Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* SECTION C: Quick Access Strip */}
      <Box
        sx={{
          bgcolor: "surface.subtle",
          borderRadius: "14px",
          border: "1px solid",
          borderColor: "divider",
          p: 2,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            textTransform: "uppercase",
            color: "text.secondary",
            letterSpacing: "0.06em",
            display: "block",
            mb: 1.5,
            px: 0.5,
          }}
        >
          Truy cập nhanh
        </Typography>

        <Grid container spacing={1.5}>
          <Grid sx={{ width: { xs: "100%", sm: "50%", md: "25%" } }}>
            <Button
              fullWidth
              variant="text"
              startIcon={
                <AddHomeWorkOutlinedIcon
                  sx={{
                    color: (theme) => getSemanticColors(theme, "info").color,
                  }}
                />
              }
              onClick={() =>
                navigate("/admin/homestay", { state: { openCreate: true } })
              }
              sx={{
                justifyContent: "flex-start",
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: "10px",
                p: 1.5,
                color: "text.primary",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": {
                  bgcolor: "background.paper",
                  borderColor: "info.main",
                  boxShadow: "0 2px 8px rgba(2, 132, 199, 0.08)",
                },
              }}
            >
              1. Thêm Homestay
            </Button>
          </Grid>

          <Grid sx={{ width: { xs: "100%", sm: "50%", md: "25%" } }}>
            <Button
              fullWidth
              variant="text"
              startIcon={
                <ExploreOutlinedIcon
                  sx={{
                    color: (theme) => getSemanticColors(theme, "success").color,
                  }}
                />
              }
              onClick={() => navigate("/admin/itineraries/create")}
              sx={{
                justifyContent: "flex-start",
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: "10px",
                p: 1.5,
                color: "text.primary",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": {
                  bgcolor: "background.paper",
                  borderColor: "success.main",
                  boxShadow: "0 2px 8px rgba(5, 150, 105, 0.08)",
                },
              }}
            >
              2. Tạo lịch trình
            </Button>
          </Grid>

          <Grid sx={{ width: { xs: "100%", sm: "50%", md: "25%" } }}>
            <Button
              fullWidth
              variant="text"
              startIcon={<AddIcon sx={{ color: "primary.main" }} />}
              onClick={() => navigate("/admin/travel-memories/create")}
              sx={{
                justifyContent: "flex-start",
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: "10px",
                p: 1.5,
                color: "text.primary",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": {
                  bgcolor: "background.paper",
                  borderColor: "primary.main",
                  boxShadow: "0 2px 8px rgba(25, 118, 210, 0.08)",
                },
              }}
            >
              3. Thêm kỷ niệm
            </Button>
          </Grid>

          <Grid sx={{ width: { xs: "100%", sm: "50%", md: "25%" } }}>
            <Button
              fullWidth
              variant="text"
              startIcon={
                <CollectionsBookmarkOutlinedIcon
                  sx={{ color: "primary.main" }}
                />
              }
              onClick={() => navigate("/admin/travel-memories")}
              sx={{
                justifyContent: "flex-start",
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: "10px",
                p: 1.5,
                color: "text.primary",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": {
                  bgcolor: "background.paper",
                  borderColor: "primary.main",
                  boxShadow: "0 2px 8px rgba(25, 118, 210, 0.08)",
                },
              }}
            >
              4. Xem tất cả kỷ niệm
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* SECTION D: Recent Travel Memories */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.5,
          }}
        >
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: "text.primary",
                fontSize: { xs: "1.25rem", sm: "1.45rem" },
              }}
            >
              Kỷ niệm gần đây
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", mt: 0.25 }}
            >
              Những chuyến đi đã lưu lại trong thời gian gần đây.
            </Typography>
          </Box>

          <Button
            variant="text"
            endIcon={<ArrowForwardIcon fontSize="small" />}
            onClick={() => navigate("/admin/travel-memories")}
            sx={{
              fontWeight: 600,
              textTransform: "none",
              color: "primary.main",
              p: 0,
              "&:hover": {
                bgcolor: "transparent",
                textDecoration: "underline",
              },
            }}
          >
            Xem tất cả
          </Button>
        </Box>

        {recentMemories.length === 0 ? (
          <Card
            elevation={0}
            sx={{
              bgcolor: "background.paper",
              borderRadius: "14px",
              border: "1px dashed",
              borderColor: "divider",
              p: 5,
              textAlign: "center",
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                bgcolor: "action.hover",
                color: "text.secondary",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2,
              }}
            >
              <CollectionsBookmarkOutlinedIcon fontSize="medium" />
            </Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 600, color: "text.primary", mb: 0.5 }}
            >
              Chưa có kỷ niệm chuyến đi nào
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                maxWidth: 440,
                mx: "auto",
                mb: 2.5,
              }}
            >
              Hãy tạo kỷ niệm đầu tiên để lưu lại hình ảnh và khoảnh khắc đáng
              nhớ cùng gia đình.
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate("/admin/travel-memories/create")}
              sx={{
                borderRadius: "8px",
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Tạo kỷ niệm đầu tiên
            </Button>
          </Card>
        ) : (
          <Grid container spacing={2.5}>
            {recentMemories.map((memory) => {
              const photoCount = countTotalPhotos(memory.days);
              const durationLabel = calculateCalendarDuration(
                memory.startDate,
                memory.endDate,
              ).label;
              const dateRange = formatDateRangeVietnamese(
                memory.startDate,
                memory.endDate,
              );

              return (
                <Grid
                  key={memory.id}
                  sx={{ width: { xs: "100%", sm: "50%", md: "33.333%" } }}
                >
                  <Card
                    elevation={0}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      navigate(`/admin/travel-memories/${memory.id}`)
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(`/admin/travel-memories/${memory.id}`);
                      }
                    }}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      height: "100%",
                      borderRadius: "14px",
                      overflow: "hidden",
                      border: "1px solid",
                      borderColor: "divider",
                      bgcolor: "background.paper",
                      cursor: "pointer",
                      transition: "transform 0.2s ease, box-shadow 0.2s ease",
                      "&:hover": {
                        transform: "translateY(-3px)",
                        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.08)",
                        borderColor: "primary.light",
                      },
                      "&:focus-visible": {
                        outline: "2px solid",
                        outlineColor: "primary.main",
                        outlineOffset: 2,
                      },
                    }}
                  >
                    {/* Cover Image & Badges */}
                    <Box
                      sx={{ position: "relative", width: "100%", pt: "56.25%" }}
                    >
                      <CardMedia
                        component="img"
                        loading="lazy"
                        decoding="async"
                        image={resolveSrc(memory.coverImage)}
                        alt={memory.title}
                        onError={() => markFailed(memory.coverImage)}
                        sx={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          objectFit: isFallback(memory.coverImage) ? "contain" : "cover",
                        }}
                      />
                      <Box
                        sx={{
                          position: "absolute",
                          top: 10,
                          right: 10,
                          display: "flex",
                          gap: 1,
                        }}
                      >
                        <Chip
                          icon={
                            <PhotoCameraBackOutlinedIcon
                              sx={{
                                fontSize: "0.95rem !important",
                                color: "#FFFFFF !important",
                              }}
                            />
                          }
                          label={`${photoCount} ảnh`}
                          size="small"
                          sx={{
                            bgcolor: "rgba(15, 23, 42, 0.72)",
                            backdropFilter: "blur(4px)",
                            color: "#FFFFFF",
                            fontWeight: 600,
                            fontSize: "0.75rem",
                            borderRadius: "6px",
                            height: 24,
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Content */}
                    <CardContent
                      sx={{
                        p: 2.25,
                        flexGrow: 1,
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 700,
                          color: "text.primary",
                          fontSize: "1.05rem",
                          mb: 1,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {memory.title}
                      </Typography>

                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 0.75,
                          mb: 1.5,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.75,
                          }}
                        >
                          <LocationOnOutlinedIcon
                            sx={{
                              fontSize: 16,
                              color: "text.secondary",
                              flexShrink: 0,
                            }}
                          />
                          <Typography
                            variant="body2"
                            sx={{
                              color: "text.secondary",
                              fontSize: "0.85rem",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {getTravelMemoryLocationName(memory)}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.75,
                          }}
                        >
                          <CalendarMonthOutlinedIcon
                            sx={{
                              fontSize: 16,
                              color: "text.secondary",
                              flexShrink: 0,
                            }}
                          />
                          <Typography
                            variant="body2"
                            sx={{
                              color: "text.secondary",
                              fontSize: "0.825rem",
                            }}
                          >
                            {dateRange || "Chưa đặt ngày"}{" "}
                            {durationLabel ? `• ${durationLabel}` : ""}
                          </Typography>
                        </Box>
                      </Box>

                      {memory.description && (
                        <Typography
                          variant="body2"
                          sx={{
                            color: "text.secondary",
                            fontSize: "0.825rem",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            mb: 2,
                            flexGrow: 1,
                          }}
                        >
                          {memory.description}
                        </Typography>
                      )}

                      <Box
                        sx={{
                          pt: 1.25,
                          borderTop: "1px solid",
                          borderColor: "divider",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          mt: "auto",
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            color: "primary.main",
                            fontWeight: 600,
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          Xem chi tiết{" "}
                          <ArrowForwardIcon sx={{ fontSize: 14 }} />
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>

      {/* SECTION E: Recently Updated Content */}
      {recentlyUpdatedItems.length > 0 && (
        <Card
          elevation={0}
          sx={{
            borderRadius: "14px",
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            p: { xs: 2.25, sm: 3 },
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  color: "text.primary",
                  fontSize: { xs: "1.1rem", sm: "1.2rem" },
                }}
              >
                Cập nhật gần đây
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", mt: 0.25 }}
              >
                Các mục homestay, lịch trình và kỷ niệm được chỉnh sửa gần nhất.
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column" }}>
            {recentlyUpdatedItems.map((item, index) => (
              <Box
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate(item.targetUrl)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate(item.targetUrl);
                  }
                }}
                sx={{
                  display: "flex",
                  alignItems: { xs: "flex-start", sm: "center" },
                  justifyContent: "space-between",
                  flexDirection: { xs: "column", sm: "row" },
                  gap: { xs: 1, sm: 2 },
                  py: 1.5,
                  px: 1.5,
                  borderRadius: "8px",
                  cursor: "pointer",
                  borderBottom:
                    index < recentlyUpdatedItems.length - 1
                      ? "1px solid"
                      : "none",
                  borderColor: "divider",
                  transition: "background-color 0.15s ease",
                  "&:hover": {
                    bgcolor: "surface.subtle",
                  },
                  "&:focus-visible": {
                    outline: "2px solid",
                    outlineColor: "primary.main",
                    outlineOffset: -2,
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    overflow: "hidden",
                    minWidth: 0,
                    flex: 1,
                  }}
                >
                  <Chip
                    label={item.typeLabel}
                    color={item.typeColor}
                    size="small"
                    variant="outlined"
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.75rem",
                      borderRadius: "6px",
                      flexShrink: 0,
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      color: "text.primary",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.title}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    flexShrink: 0,
                    alignSelf: { xs: "flex-end", sm: "center" },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      color: "text.secondary",
                      fontSize: "0.8125rem",
                    }}
                  >
                    <AccessTimeOutlinedIcon sx={{ fontSize: 15 }} />
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      {item.dateDisplay}
                    </Typography>
                  </Box>

                  <Tooltip title="Mở trang xem">
                    <Box
                      component="span"
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minWidth: 32,
                        p: 0.5,
                        color: "text.secondary",
                        "&:hover": { color: "primary.main" },
                      }}
                    >
                      <VisibilityOutlinedIcon fontSize="small" />
                    </Box>
                  </Tooltip>
                </Box>
              </Box>
            ))}
          </Box>
        </Card>
      )}
    </Box>
  );
}
