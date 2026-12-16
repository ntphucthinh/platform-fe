import React from 'react'
import { Card, Box, Typography, Chip, Divider } from '@mui/material'
import { alpha } from '@mui/material/styles'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import PeopleOutlineOutlinedIcon from '@mui/icons-material/PeopleOutlineOutlined'
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded'
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined'
import { getSemanticColors } from '@/theme/semanticColors'

interface ItineraryInfoPanelProps {
  duration: string
  destination?: string
  suitableFor: string
  totalActivities: number
  themes: string[]
}

export const ItineraryInfoPanel: React.FC<ItineraryInfoPanelProps> = ({
  duration,
  destination,
  suitableFor,
  totalActivities,
  themes,
}) => {
  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderRadius: '16px',
        bgcolor: 'background.paper',
        border: 1,
        borderColor: 'divider',
        boxShadow: '0 2px 12px -2px rgba(15, 23, 42, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        gap: 2,
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
        {/* Duration */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.75 }}>
          <Box
            sx={(theme) => ({
              p: 1,
              borderRadius: '10px',
              bgcolor: alpha(theme.palette.primary.main, 0.12),
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            })}
          >
            <CalendarTodayOutlinedIcon sx={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontWeight: 500,
                display: 'block',
              }}
            >
              Thời gian chuyến đi
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                color: 'text.primary',
                fontSize: '0.95rem',
              }}
            >
              {duration}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ borderColor: 'divider' }} />

        {/* Destination */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.75 }}>
          <Box
            sx={(theme) => ({
              p: 1,
              borderRadius: '10px',
              bgcolor: alpha(theme.palette.success.main, 0.12),
              color: 'success.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            })}
          >
            <PlaceOutlinedIcon sx={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontWeight: 500,
                display: 'block',
              }}
            >
              Điểm đến
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                color: 'text.primary',
                fontSize: '0.95rem',
              }}
            >
              {destination || 'Chưa cập nhật'}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ borderColor: 'divider' }} />

        {/* Suitable For */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.75 }}>
          <Box
            sx={{
              p: 1,
              borderRadius: '10px',
              bgcolor: (theme) =>
                getSemanticColors(theme, 'secondary').backgroundColor,
              color: (theme) => getSemanticColors(theme, 'secondary').color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PeopleOutlineOutlinedIcon sx={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontWeight: 500,
                display: 'block',
              }}
            >
              Phù hợp với
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                color: 'text.primary',
                fontSize: '0.95rem',
              }}
            >
              {suitableFor}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ borderColor: 'divider' }} />

        {/* Total Activities */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.75 }}>
          <Box
            sx={{
              p: 1,
              borderRadius: '10px',
              bgcolor: (theme) =>
                getSemanticColors(theme, 'warning').backgroundColor,
              color: (theme) => getSemanticColors(theme, 'warning').color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <StarOutlineRoundedIcon sx={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontWeight: 500,
                display: 'block',
              }}
            >
              Trải nghiệm trong tour
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                color: 'text.primary',
                fontSize: '0.95rem',
              }}
            >
              {totalActivities} hoạt động
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ borderColor: 'divider' }} />

        {/* Themes */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.75 }}>
          <Box
            sx={{
              p: 1,
              borderRadius: '10px',
              bgcolor: (theme) =>
                getSemanticColors(theme, 'error').backgroundColor,
              color: (theme) => getSemanticColors(theme, 'error').color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LocalOfferOutlinedIcon sx={{ fontSize: 20 }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontWeight: 500,
                display: 'block',
                mb: 0.75,
              }}
            >
              Chủ đề khám phá
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
              {(themes || []).length === 0 ? (
                <Typography
                  variant="caption"
                  sx={{ color: 'text.disabled', fontStyle: 'italic' }}
                >
                  Chưa phân loại
                </Typography>
              ) : (
                themes.map((theme) => (
                  <Chip
                    key={theme}
                    label={theme}
                    size="small"
                    sx={{
                      bgcolor: 'action.hover',
                      color: 'text.primary',
                      fontWeight: 500,
                      fontSize: '0.78rem',
                      borderRadius: '8px',
                      border: 1,
                      borderColor: 'divider',
                    }}
                  />
                ))
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Card>
  )
}
