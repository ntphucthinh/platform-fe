import { ReactNode, useMemo, useState } from 'react'
import { ThemeProvider as MuiThemeProvider, CssBaseline } from '@mui/material'
import { createAppTheme } from '@/theme/theme'
import {
  AppearanceModeContext,
  APPEARANCE_MODE_STORAGE_KEY,
  getStoredAppearanceMode,
} from '@/components/theme/appearanceMode'
import type {
  AppearanceMode,
  AppearanceModeContextValue,
} from '@/components/theme/appearanceMode'

export function CustomThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AppearanceMode>(getStoredAppearanceMode)
  const theme = useMemo(() => createAppTheme(mode), [mode])

  const value = useMemo<AppearanceModeContextValue>(() => ({
    mode,
    toggleMode: () => {
      setMode((currentMode) => {
        const nextMode = currentMode === 'light' ? 'dark' : 'light'
        try {
          window.localStorage.setItem(APPEARANCE_MODE_STORAGE_KEY, nextMode)
        } catch {
          // Ignore unavailable browser storage.
        }
        return nextMode
      })
    },
  }), [mode])

  return (
    <AppearanceModeContext.Provider value={value}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </AppearanceModeContext.Provider>
  )
}
