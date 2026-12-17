import React, { useState } from 'react'
import {
  Card,
  Box,
  Typography,
  Dialog,
  DialogContent,
  IconButton,
  Button,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import type { IItineraryGalleryImage } from '@/types/pages/itineraries/itinerary'
import { useThemeImageFallback } from '@/hooks/common/useDefaultNoImage'

interface ItineraryImageGalleryProps {
  images: IItineraryGalleryImage[]
}

export const ItineraryImageGallery: React.FC<ItineraryImageGalleryProps> = ({
  images,
}) => {
  const { resolveSrc, markFailed, isFallback } = useThemeImageFallback()
  const [selectedImage, setSelectedImage] = useState<IItineraryGalleryImage | null>(null)

  const validImages = images.filter((img) => !isFallback(img.url))

  return (
    <>
      <Card
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3 },
          borderRadius: '16px',
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          boxShadow: '0 2px 12px -2px rgba(15, 23, 42, 0.05)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Typography
            variant="h6"
            component="h3"
            sx={{
              fontWeight: 700,
              color: 'text.primary',
              fontSize: '1rem',
            }}
          >
            Hình ảnh nổi bật
          </Typography>

          {validImages.length > 0 && (
            <Button
              size="small"
              onClick={() => setSelectedImage(validImages[0])}
              sx={{
                p: 0,
                fontSize: '0.8125rem',
                color: 'text.secondary',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { color: 'primary.main', bgcolor: 'transparent' },
              }}
            >
              Xem tất cả ({validImages.length})
            </Button>
          )}
        </Box>

        {/* 2x2 Image Grid or Empty State */}
        {validImages.length === 0 ? (
          <Box
            sx={{
              py: 3.5,
              px: 2,
              textAlign: 'center',
              bgcolor: 'surface.subtle',
              borderRadius: '10px',
              border: '1px dashed',
              borderColor: 'divider',
            }}
          >
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
              Chưa có hình ảnh nổi bật nào.
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 1.5,
            }}
          >
            {validImages.map((img) => (
              <Box
                key={img.id}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSelectedImage(img)
                  }
                }}
                onClick={() => setSelectedImage(img)}
                sx={{
                  position: 'relative',
                  width: '100%',
                  paddingTop: '75%', // 4:3 Aspect Ratio
                  borderRadius: '10px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  bgcolor: 'action.hover',
                  border: 1,
                  borderColor: 'divider',
                  '&:hover img': {
                    transform: 'scale(1.06)',
                  },
                  '&:focus-visible': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                    outlineOffset: 2,
                  },
                }}
              >
                <Box
                  component="img"
                  loading="lazy"
                  decoding="async"
                  src={resolveSrc(img.url)}
                  alt={img.caption || img.title || 'Ảnh nổi bật'}
                  onError={() => markFailed(img.url)}
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: isFallback(img.url) ? 'contain' : 'cover',
                    transition: 'transform 0.3s ease',
                  }}
                />
              </Box>
            ))}
          </Box>
        )}
      </Card>

      {/* Lightbox Preview Modal */}
      {selectedImage && (
        <Dialog
          open={Boolean(selectedImage)}
          onClose={() => setSelectedImage(null)}
          maxWidth="md"
          fullWidth
          sx={{
            "& .MuiDialog-container": {
              alignItems: "center",
              justifyContent: "center",
              px: { xs: 1.5, sm: 2 },
              py: {
                xs: "calc(12px + env(safe-area-inset-top, 0px))",
                sm: 2,
              },
            },
          }}
          slotProps={{
            paper: {
              sx: {
                borderRadius: '16px',
                overflow: 'hidden',
                bgcolor: '#0F172A',
                color: '#FFFFFF',
                width: { xs: '100%', sm: 'auto' },
                maxWidth: { xs: '100%', sm: 'md' },
                m: 0,
                maxHeight: {
                  xs: 'calc(100dvh - 24px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))',
                  sm: 'calc(100dvh - 48px)',
                  md: 'calc(100vh - 64px)',
                },
                display: 'flex',
                flexDirection: 'column',
              },
            },
          }}
        >
          <Box
            sx={{
              position: 'relative',
              p: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 700, px: 1, color: '#FFFFFF' }}>
              {selectedImage.title}
            </Typography>
            <IconButton
              onClick={() => setSelectedImage(null)}
              aria-label="Đóng ảnh"
              sx={{ color: '#FFFFFF', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Box
              component="img"
              src={resolveSrc(selectedImage.url)}
              alt={selectedImage.title}
              onError={() => {
                markFailed(selectedImage.url)
                setSelectedImage(null)
              }}
              sx={{
                width: '100%',
                maxHeight: '65vh',
                objectFit: 'contain',
                bgcolor: '#000000',
              }}
            />
            {selectedImage.caption && (
              <Box sx={{ p: 2.5, width: '100%', bgcolor: '#1E293B' }}>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)', lineHeight: 1.6 }}>
                  {selectedImage.caption}
                </Typography>
              </Box>
            )}
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}
