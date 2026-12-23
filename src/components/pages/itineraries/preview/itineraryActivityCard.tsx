import React, { useId, useState } from 'react'
import { Box, Button, Checkbox, FormControlLabel, Typography, Tooltip } from '@mui/material'
import { alpha } from '@mui/material/styles'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import type { IItineraryActivity } from '@/types/pages/itineraries/itinerary'
import { canSelectActivityForRoute } from '@/utils/itineraryUtils'
import { useThemeImageFallback } from '@/hooks/common/useDefaultNoImage'
import { RichTextEditor } from '@/components/common/richTextEditor'

interface ItineraryActivityCardProps {
  activity: IItineraryActivity
  isLast?: boolean
  routeSelected: boolean
  onToggleRoute: () => void
}

export const ItineraryActivityCard: React.FC<ItineraryActivityCardProps> = ({
  activity,
  routeSelected,
  onToggleRoute,
}) => {
  const { resolveSrc, markFailed, isFallback } = useThemeImageFallback()
  const isRouteSelectable = canSelectActivityForRoute(activity)
  const [isDescriptionOpen, setDescriptionOpen] = useState(false)
  const descriptionId = useId()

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
          {/* Header Block: Row 1 (Time Left + Route Checkbox Top-Right), Row 2 (Location Below) */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 0.75,
              mb: 1.25,
            }}
          >
            {/* Row 1: Time (Left) & Route Checkbox (Top-Right) */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1,
                minWidth: 0,
              }}
            >
              <Typography
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  px: 1,
                  py: 0.5,
                  borderRadius: '6px',
                  bgcolor: activity.startTime ? 'action.selected' : 'surface.subtle',
                  fontWeight: 700,
                  fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                  color: activity.startTime ? 'text.primary' : 'text.secondary',
                  fontVariantNumeric: 'tabular-nums',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {activity.startTime || "Chưa có giờ"}
              </Typography>

              <FormControlLabel
                sx={{
                  m: 0,
                  ml: 'auto',
                  flexShrink: 0,
                  maxWidth: '100%',
                  gap: 0.25,
                  '& .MuiFormControlLabel-label': {
                    fontSize: { xs: '0.78rem', sm: '0.8125rem' },
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                  },
                }}
                control={
                  <Checkbox
                    size="small"
                    checked={routeSelected && isRouteSelectable}
                    disabled={!isRouteSelectable}
                    onChange={onToggleRoute}
                    sx={{ p: 0.5 }}
                    slotProps={{
                      input: {
                        'aria-label': `Chọn ${activity.title} vào cung đường`,
                      },
                    }}
                  />
                }
                label="Thêm vào cung đường"
              />
            </Box>

            {/* Row 2: Location */}
            {(activity.location || activity.googleMapsUrl) && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  minWidth: 0,
                  maxWidth: '100%',
                }}
              >
                {activity.googleMapsUrl ? (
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
                        minWidth: 0,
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
                        {activity.location || 'Mở Google Maps'}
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
                      minWidth: 0,
                      maxWidth: '100%',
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
                        wordBreak: 'break-word',
                      }}
                    >
                      {activity.location}
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </Box>

          {/* Main Body: Image on the Left (vertically centered with content), Title + Description on the Right */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: { xs: 1.5, sm: 2 },
            }}
          >
            {/* Image container on the left: Synchronized 4:3 landscape ratio matching Tab Tổng quan */}
            {activity.image && !isFallback(activity.image) && (
              <Box
                sx={{
                  width: { xs: '100%', sm: 140 },
                  height: { xs: 160, sm: 105 },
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

            {/* Content: Title and Description (to the right of image, or full width if no image) */}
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
                    activity.description
                      ? 0.75
                      : 0,
                }}
              >
                {activity.title}
              </Typography>

              {activity.description && (
                <Button
                  size="small"
                  variant="text"
                  onClick={() => setDescriptionOpen((open) => !open)}
                  endIcon={isDescriptionOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                  aria-expanded={isDescriptionOpen}
                  aria-controls={descriptionId}
                  sx={{
                    display: { xs: 'inline-flex', sm: 'none' },
                    alignSelf: 'flex-start',
                    px: 0,
                    minHeight: 40,
                    color: 'text.secondary',
                    textTransform: 'none',
                    fontWeight: 600,
                    '&:hover': {
                      color: 'text.primary',
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  {isDescriptionOpen ? 'Thu gọn mô tả' : 'Xem mô tả'}
                </Button>
              )}

              {/* Suggestion Callout Box */}
              {activity.description && (
                <Box
                  id={descriptionId}
                  sx={{
                    bgcolor: 'surface.subtle',
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: '8px',
                    p: { xs: 1.25, sm: 1.5 },
                    display: { xs: isDescriptionOpen ? 'flex' : 'none', sm: 'flex' },
                    alignItems: 'flex-start',
                    gap: 1,
                    mt: 1,
                  }}
                >
                  <Typography
                    component="span"
                    sx={{ fontSize: '0.9rem', lineHeight: 1.2, flexShrink: 0 }}
                  >
                    <InfoOutlinedIcon fontSize="small" />
                  </Typography>
                  <Box sx={{ minWidth: 0, flex: 1, fontSize: '0.82rem', lineHeight: 1.5 }}>
                    <Box component="strong" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      Mô tả / Chi tiết:
                    </Box>
                    <RichTextEditor value={activity.description} readOnly />
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    )
  }


