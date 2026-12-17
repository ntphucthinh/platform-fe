import React from 'react'
import { Box, Typography, Tooltip } from '@mui/material'
import { alpha } from '@mui/material/styles'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined'
import { getItineraryActivityLabel } from '@/constants/itinerary'
import type { IItineraryActivity } from '@/types/pages/itineraries/itinerary'
import {
  getActivityCategoryStyle,
  formatMinutesToDuration,
} from '@/utils/itineraryUtils'
import { useThemeImageFallback } from '@/hooks/common/useDefaultNoImage'

interface ItineraryActivityCardProps {
  activity: IItineraryActivity
  isLast?: boolean
}

export const ItineraryActivityCard: React.FC<ItineraryActivityCardProps> = ({
  activity,
}) => {
  const { resolveSrc, markFailed, isFallback } = useThemeImageFallback()
  const colors = getActivityCategoryStyle(activity.activityCategory)

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        pl: { xs: 3.25, sm: 3.75 },
      }}
    >
      {/* Concentric Node Circle: perfectly centered on the 8px timeline line axis */}
      <Box
        sx={(theme) => ({
          position: 'absolute',
          left: 8,
          transform: 'translateX(-50%)',
          top: { xs: 13, sm: 15 },
          width: 14,
          height: 14,
          borderRadius: '50%',
          bgcolor: 'primary.main',
          border: `2px solid ${theme.palette.background.paper}`,
          boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.6)}`,
          zIndex: 1,
          flexShrink: 0,
        })}
      />

      {/* Activity Card */}
      <Box
        sx={{
          p: { xs: 1.75, sm: 2 },
          borderRadius: '12px',
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            borderColor: 'text.secondary',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)',
          },
        }}
      >
          {/* Header Row: Time + Duration + Badge (Left), Location (Right) */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
              mb: 1,
            }}
          >
            {/* Left: Time, Duration, Category Badge */}
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <Typography
                sx={{
                  fontFamily: 'monospace, inherit',
                  fontWeight: 700,
                  fontSize: { xs: '0.85rem', sm: '0.9rem' },
                  color: 'text.primary',
                }}
              >
                {activity.startTime}
              </Typography>

              {activity.durationMinutes && (
                <Typography
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                  }}
                >
                  ({formatMinutesToDuration(activity.durationMinutes) || activity.durationMinutes})
                </Typography>
              )}

              {activity.activityCategory && (
                <Box
                  component="span"
                  sx={{
                    px: 1,
                    py: 0.25,
                    borderRadius: '6px',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    bgcolor: colors.bg,
                    color: colors.text,
                    border: `1px solid ${colors.border}`,
                    lineHeight: 1.3,
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  {getItineraryActivityLabel(activity.activityCategory)}
                </Box>
              )}
            </Box>

            {/* Right: Location */}
            {activity.location &&
              (activity.googleMapsUrl ? (
                <Tooltip
                  title="Mở địa điểm trên Google Maps (tab mới)"
                  arrow
                  placement="top"
                >
                  <Box
                    component="a"
                    href={activity.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={(theme) => ({
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      px: { xs: 1, sm: 1.25 },
                      py: 0.35,
                      borderRadius: '6px',
                      bgcolor: 'surface.subtle',
                      border: 1,
                      borderColor: 'divider',
                      color: 'primary.main',
                      textDecoration: 'none',
                      fontSize: { xs: '0.8125rem', sm: '0.8125rem' },
                      fontWeight: 600,
                      minHeight: 28,
                      transition: 'all 0.15s ease-in-out',
                      cursor: 'pointer',
                      maxWidth: '100%',
                      '&:hover': {
                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                        borderColor: alpha(theme.palette.primary.main, 0.4),
                        color: 'primary.dark',
                        boxShadow: `0 1px 3px ${alpha(theme.palette.primary.main, 0.12)}`,
                      },
                      '&:active': {
                        bgcolor: alpha(theme.palette.primary.main, 0.16),
                        transform: 'scale(0.98)',
                      },
                    })}
                  >
                    <PlaceOutlinedIcon
                      sx={{ fontSize: 14, color: 'primary.main', flexShrink: 0 }}
                    />
                    <Typography
                      component="span"
                      sx={{
                        fontSize: 'inherit',
                        fontWeight: 'inherit',
                        color: 'inherit',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {activity.location}
                    </Typography>
                    <LaunchOutlinedIcon
                      sx={{
                        fontSize: 12,
                        color: 'primary.main',
                        flexShrink: 0,
                        ml: 0.25,
                      }}
                    />
                  </Box>
                </Tooltip>
              ) : (
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    color: 'text.secondary',
                    fontSize: { xs: '0.8125rem', sm: '0.8125rem' },
                    fontWeight: 500,
                    py: 0.35,
                  }}
                >
                  <PlaceOutlinedIcon
                    sx={{ fontSize: 14, color: 'text.disabled', flexShrink: 0 }}
                  />
                  <Typography
                    component="span"
                    sx={{
                      fontSize: 'inherit',
                      fontWeight: 'inherit',
                      color: 'inherit',
                    }}
                  >
                    {activity.location}
                  </Typography>
                </Box>
              ))}
          </Box>

          {/* Main Body: Image on the Left (vertically centered with content), Title + Notes on the Right */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 1.5, sm: 2 },
              mt: 1,
            }}
          >
            {/* Image container on the left: Synchronized 4:3 landscape ratio matching Tab Tổng quan */}
            {activity.image && (
              <Box
                sx={{
                  width: { xs: 100, sm: 140 },
                  height: { xs: 75, sm: 105 },
                  aspectRatio: '4 / 3',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  border: 1,
                  borderColor: 'divider',
                  flexShrink: 0,
                  boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
                  position: 'relative',
                  bgcolor: 'action.hover',
                }}
              >
                <Box
                  component="img"
                  src={resolveSrc(activity.image)}
                  alt={activity.title}
                  loading="lazy"
                  onError={() => markFailed(activity.image)}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: isFallback(activity.image) ? 'contain' : 'cover',
                    objectPosition: 'center',
                    display: 'block',
                    transition: 'transform 0.25s ease',
                    '&:hover': {
                      transform: 'scale(1.04)',
                    },
                  }}
                />
              </Box>
            )}

            {/* Content: Title, Description, Notes (to the right of image, or full width if no image) */}
            <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
              {/* Activity Title */}
              <Typography
                variant="subtitle1"
                component="h3"
                sx={{
                  fontWeight: 700,
                  color: 'text.primary',
                  fontSize: { xs: '0.92rem', sm: '0.98rem' },
                  lineHeight: 1.4,
                  mb:
                    activity.notes ||
                    (activity.description && activity.description !== activity.title)
                      ? 0.75
                      : 0,
                }}
              >
                {activity.title}
              </Typography>

              {/* Optional Activity Description (if distinct from title) */}
              {activity.description && activity.description !== activity.title && (
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.84rem',
                    lineHeight: 1.5,
                    mb: activity.notes ? 1 : 0,
                  }}
                >
                  {activity.description}
                </Typography>
              )}

              {/* Suggestion Callout Box */}
              {activity.notes && (
                <Box
                  sx={{
                    bgcolor: 'surface.subtle',
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: '8px',
                    p: { xs: 1.25, sm: 1.5 },
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1,
                    mt: 1,
                  }}
                >
                  <Typography
                    component="span"
                    sx={{ fontSize: '0.9rem', lineHeight: 1.2, flexShrink: 0 }}
                  >
                    💡
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.primary',
                      fontSize: '0.82rem',
                      lineHeight: 1.5,
                    }}
                  >
                    <Box component="strong" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      Gợi ý:
                    </Box>{' '}
                    {activity.notes}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    )
  }


