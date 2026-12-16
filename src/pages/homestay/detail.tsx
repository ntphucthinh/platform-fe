import React from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Button,
  Chip,
  Breadcrumbs,
  Link as MuiLink,
  CircularProgress,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import MapIcon from "@mui/icons-material/Map";
import { useParams, useNavigate } from "react-router-dom";
import { PublicHeader } from "@/components/pages/homestay/publicHeader";
import { PublicFooter } from "@/components/pages/homestay/publicFooter";
import { HomestayGallery } from "@/components/pages/homestay/homestayGallery";
import { HomestayPublicInfoCard } from "@/components/pages/homestay/detail/homestayPublicInfoCard";
import { HomestayRoomSelector } from "@/components/pages/homestay/detail/homestayRoomSelector";
import { HomestayNotFound } from "@/components/pages/homestay/detail/homestayNotFound";
import { useHomestayDetail } from "@/hooks/homestays/useHomestayDetail";
import { useHomestayRoomPreview } from "@/hooks/homestays/useHomestayRoomPreview";
import { formatRoomPrice } from "@/constants/homestay";

export const HomestayDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: homestay, isLoading } = useHomestayDetail(id);
  const { rooms, activeRoom, setSelectedRoomId, roomImages, mainImage } =
    useHomestayRoomPreview(homestay);

  const mapUrl = homestay?.googleMapsUrl?.trim() || null;
  const addressStr = homestay?.address || "";
  const roomName = activeRoom ? activeRoom.name : homestay?.name || "";
  const roomPriceText = activeRoom
    ? formatRoomPrice(activeRoom.priceAmount, activeRoom.priceUnit)
    : "Chưa cập nhật giá";
  const roomDescription = activeRoom
    ? activeRoom.description
    : homestay?.description;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        bgcolor: "background.default",
      }}
    >
      <PublicHeader />

      {isLoading ? (
        <Container
          maxWidth="md"
          sx={{
            py: 12,
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CircularProgress size={40} />
        </Container>
      ) : !homestay ? (
        <Container
          maxWidth="md"
          sx={{
            py: 10,
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <HomestayNotFound id={id} onBack={() => navigate("/")} />
        </Container>
      ) : (
        <Container maxWidth="xl" sx={{ py: 4, flex: 1 }}>
          {/* Navigation Breadcrumbs & Back Button */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 3,
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Breadcrumbs separator="›" aria-label="breadcrumb">
              <MuiLink
                underline="hover"
                color="inherit"
                onClick={() => navigate("/")}
                sx={{
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                }}
              >
                Homestay
              </MuiLink>
              <Typography
                color="text.primary"
                sx={{ fontSize: "0.875rem", fontWeight: 600 }}
              >
                {homestay.name}
              </Typography>
            </Breadcrumbs>

            <Button
              variant="outlined"
              size="small"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate("/")}
              sx={{
                textTransform: "none",
                borderRadius: "8px",
                fontWeight: 600,
                borderColor: "divider",
                color: "text.primary",
              }}
            >
              Quay Lại Danh Sách
            </Button>
          </Box>

          {/* Top Shared Information: Homestay Name, Address, Google Maps, Room Selector */}
          <Box sx={{ mb: 3 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                flexWrap: "wrap",
                mb: 1,
              }}
            >
              <Typography
                variant="h4"
                component="h1"
                sx={{
                  fontWeight: 800,
                  color: "text.primary",
                  letterSpacing: "-0.02em",
                  fontSize: { xs: "1.5rem", sm: "2rem", md: "2.25rem" },
                  wordBreak: "break-word",
                }}
              >
                {homestay.name}
              </Typography>
              {homestay.featured && (
                <Chip
                  label="Homestay Nổi Bật"
                  color="primary"
                  size="small"
                  sx={{ fontWeight: 700, borderRadius: "6px" }}
                />
              )}
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
              }}
            >
              {addressStr && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    minWidth: 0,
                  }}
                >
                  <LocationOnIcon
                    sx={{ color: "primary.main", fontSize: 20, flexShrink: 0 }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.secondary",
                      fontWeight: 600,
                      wordBreak: "break-word",
                    }}
                  >
                    {addressStr}
                  </Typography>
                </Box>
              )}

              {mapUrl && (
                <Button
                  size="small"
                  variant="text"
                  startIcon={<MapIcon sx={{ fontSize: 17 }} />}
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    color: "primary.main",
                    p: 0,
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  Xem vị trí trên Google Map
                </Button>
              )}
            </Box>

            <HomestayRoomSelector
              rooms={rooms}
              activeRoomId={activeRoom?.id}
              onSelectRoom={setSelectedRoomId}
              variant="public"
              showSingleIndicator
            />
          </Box>

          {/* Main Layout: Gallery (Left) + Information Panel (Right) */}
          <Grid container spacing={4} sx={{ alignItems: "flex-start" }}>
            <Grid size={{ xs: 12, lg: 7 }}>
              <HomestayGallery
                key={
                  activeRoom?.id ? `room-${activeRoom.id}` : "homestay-gallery"
                }
                mainImage={mainImage}
                images={roomImages}
                title={`${homestay.name} - ${roomName}`}
              />
            </Grid>

            <Grid size={{ xs: 12, lg: 5 }}>
              <HomestayPublicInfoCard
                homestayName={homestay.name}
                homestayDescription={homestay.description}
                roomName={roomName}
                roomPriceText={roomPriceText}
                roomDescription={roomDescription}
                mapUrl={mapUrl}
                onExploreMore={() => navigate("/")}
              />
            </Grid>
          </Grid>
        </Container>
      )}

      <PublicFooter />
    </Box>
  );
};

export default HomestayDetailPage;
