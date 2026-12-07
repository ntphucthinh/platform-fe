import React, { useRef, useEffect } from 'react'
import { Box, Button, type SxProps, type Theme } from '@mui/material'

export type ItineraryTabKey =
  | 'overview'
  | 'day-1'
  | 'day-2'
  | 'day-3'
  | `day-${number}`

export interface ItineraryDayTabsProps {
  activeTab: ItineraryTabKey
  onSelectTab: (tab: ItineraryTabKey) => void
  dayCount: number
  sx?: SxProps<Theme>
}

export const ItineraryDayTabs: React.FC<ItineraryDayTabsProps> = ({
  activeTab,
  onSelectTab,
  dayCount,
  sx,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const tabs: Array<{ key: ItineraryTabKey; label: string }> = [
    { key: 'overview', label: 'Tổng quan' },
    ...Array.from({ length: dayCount }, (_, idx) => {
      const num = idx + 1
      return {
        key: `day-${num}` as ItineraryTabKey,
        label: `Ngày ${num}`,
      }
    }),
  ]

  // Keep the active tab visible inside the horizontal scroll area on mobile
  useEffect(() => {
    const container = containerRef.current
    const tabEl = tabRefs.current[activeTab]
    if (container && tabEl) {
      const containerRect = container.getBoundingClientRect()
      const tabRect = tabEl.getBoundingClientRect()
      if (tabRect.left < containerRect.left) {
        container.scrollLeft -= containerRect.left - tabRect.left + 16
      } else if (tabRect.right > containerRect.right) {
        container.scrollLeft += tabRect.right - containerRect.right + 16
      }
    }
  }, [activeTab])

  return (
    <Box
      ref={containerRef}
      sx={[
        (theme) => ({
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          overflowX: 'auto',
          pb: { xs: 0.75, sm: 0.5 },
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: { xs: 'none', sm: 'thin' },
          scrollbarColor: `${theme.palette.divider} transparent`,
          '&::-webkit-scrollbar': {
            display: { xs: 'none', sm: 'block' },
            height: 3,
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: theme.palette.divider,
            borderRadius: 2,
          },
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key
        return (
          <Button
            key={tab.key}
            ref={(el) => {
              tabRefs.current[tab.key] = el
            }}
            variant="contained"
            onClick={() => onSelectTab(tab.key)}
            sx={{
              minWidth: { xs: 90, sm: 110 },
              px: { xs: 2.5, sm: 3 },
              py: 1,
              borderRadius: '24px',
              fontSize: '0.9rem',
              fontWeight: 700,
              textTransform: 'none',
              whiteSpace: 'nowrap',
              boxShadow: 'none',
              bgcolor: isActive ? 'primary.main' : 'action.hover',
              color: isActive ? 'primary.contrastText' : 'text.secondary',
              border: '1px solid',
              borderColor: isActive ? 'transparent' : 'divider',
              '&:hover': {
                bgcolor: isActive ? 'primary.dark' : 'action.selected',
                boxShadow: 'none',
              },
              transition: 'all 0.2s ease-in-out',
            }}
          >
            {tab.label}
          </Button>
        )
      })}
    </Box>
  )
}
