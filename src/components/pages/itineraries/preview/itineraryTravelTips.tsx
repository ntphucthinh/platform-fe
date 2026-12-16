import React from 'react'
import { Card, Box, Typography } from '@mui/material'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'

interface ItineraryTravelTipsProps {
  tips: string[]
}

export const ItineraryTravelTips: React.FC<ItineraryTravelTipsProps> = ({ tips }) => {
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
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 2 }}>
        <InfoOutlinedIcon sx={{ fontSize: 20, color: 'primary.main' }} />
        <Typography
          variant="h6"
          component="h3"
          sx={{
            fontWeight: 700,
            color: 'text.primary',
            fontSize: '1rem',
          }}
        >
          Lưu ý cho chuyến đi
        </Typography>
      </Box>

      {tips.length === 0 ? (
        <Typography
          variant="body2"
          sx={{ color: 'text.secondary', fontStyle: 'italic', fontSize: '0.86rem' }}
        >
          Chưa có lưu ý đặc biệt nào cho chuyến đi này.
        </Typography>
      ) : (
        <Box
          component="ul"
          sx={{
            m: 0,
            pl: 2.5,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.25,
          }}
        >
          {(() => {
            const seenCounts = new Map<string, number>()
            const tipItems = tips.map((tip) => {
              const count = (seenCounts.get(tip) ?? 0) + 1
              seenCounts.set(tip, count)
              return { key: `${tip}-${count}`, text: tip }
            })
            return tipItems.map((item) => (
              <Box
                component="li"
                key={item.key}
                sx={{
                  color: 'text.primary',
                  fontSize: '0.86rem',
                  lineHeight: 1.55,
                  wordBreak: 'break-word',
                  '&::marker': {
                    color: 'primary.main',
                  },
                }}
              >
                {item.text}
              </Box>
            ))
          })()}
        </Box>
      )}
    </Card>
  )
}
