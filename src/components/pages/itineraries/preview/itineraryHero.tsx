import React from 'react'
import { Box, Typography, Chip } from '@mui/material'
import { alpha } from '@mui/material/styles'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import { useThemeImageSrc } from '@/hooks/common/useDefaultNoImage'

interface ItineraryHeroProps {
  coverImage: string
  destination?: string
  title: string
  duration: string
  description: string
}

export const ItineraryHero: React.FC<ItineraryHeroProps> = ({
  coverImage,
  destination,
  title,
  duration,
  description,
}) => {
  const { src: imgSrc, isFallback, onError } = useThemeImageSrc(coverImage)

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        minHeight: { xs: 260, sm: 300, md: 340 },
        height: isFallback ? 'auto' : '100%',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.12)',
        bgcolor: 'surface.subtle',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        p: { xs: 2, sm: 3.5, md: 4 },
      }}
    >
      {/* Background Image */}
      <Box
        component="img"
        src={imgSrc}
        alt={title}
        onError={onError}
        sx={{
          position: isFallback ? 'relative' : 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: isFallback ? 140 : '100%',
          objectFit: isFallback ? 'contain' : 'cover',
          zIndex: 0,
          transition: 'transform 0.4s ease',
        }}
      />

      {/* Dark gradient overlay for optimal readability */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: isFallback ? 'none' :
            'linear-gradient(180deg, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0.4) 40%, rgba(0, 0, 0, 0.85) 100%)',
          zIndex: 1,
        }}
      />

      {/* Top Location Badge */}
      {destination && (
        <Box sx={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center' }}>
          <Chip
            icon={<LocationOnIcon sx={{ fontSize: 18, color: '#EF4444 !important' }} />}
            label={destination}
            sx={(theme) => ({
              bgcolor: alpha(theme.palette.background.paper, 0.92),
              backdropFilter: 'blur(8px)',
              color: 'text.primary',
              fontWeight: 700,
              fontSize: '0.82rem',
              px: 0.5,
              py: 0.25,
              borderRadius: '20px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            })}
          />
        </Box>
      )}

      {/* Bottom Content Area */}
      <Box sx={{ position: 'relative', zIndex: 2, mt: { xs: 4, sm: 6 } }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontWeight: 800,
            color: isFallback ? 'text.primary' : '#FFFFFF',
            fontSize: { xs: '1.4rem', sm: '1.9rem', md: '2.5rem' },
            letterSpacing: '-0.02em',
            lineHeight: 1.2,
            textShadow: isFallback ? 'none' : '0 2px 10px rgba(0,0,0,0.5)',
            wordBreak: 'break-word',
          }}
        >
          {title}
        </Typography>

        <Typography
          variant="h6"
          component="div"
          sx={{
            color: isFallback ? 'text.primary' : 'rgba(255, 255, 255, 0.95)',
            fontWeight: 700,
            fontSize: { xs: '1.1rem', sm: '1.25rem' },
            mt: 0.5,
            mb: 1.5,
            textShadow: isFallback ? 'none' : '0 1px 4px rgba(0,0,0,0.5)',
            wordBreak: 'break-word',
          }}
        >
          {duration}
        </Typography>

        <Typography
          variant="body1"
          sx={{
            color: isFallback ? 'text.secondary' : 'rgba(255, 255, 255, 0.88)',
            fontSize: { xs: '0.9rem', sm: '0.95rem' },
            lineHeight: 1.6,
            maxWidth: '620px',
            textShadow: isFallback ? 'none' : '0 1px 4px rgba(0,0,0,0.5)',
            wordBreak: 'break-word',
          }}
        >
          {description}
        </Typography>
      </Box>
    </Box>
  )
}
