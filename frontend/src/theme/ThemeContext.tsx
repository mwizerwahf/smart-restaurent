import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { ThemeProvider, CssBaseline, useMediaQuery } from '@mui/material'
import { createIkoroTheme } from './theme'

export type ThemeMode = 'light' | 'dark' | 'system'

interface ThemeCtx {
  mode: ThemeMode
  resolvedMode: 'light' | 'dark'
  setMode: (m: ThemeMode) => void
}

const Ctx = createContext<ThemeCtx>({
  mode: 'system',
  resolvedMode: 'dark',
  setMode: () => {},
})

export const useThemeMode = () => useContext(Ctx)

const STORAGE_KEY = 'ikoro-theme-mode'

export const IkoroThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true })

  const [mode, setModeState] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
    return 'system'
  })

  const resolvedMode: 'light' | 'dark' =
    mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode

  const setMode = (m: ThemeMode) => {
    setModeState(m)
    localStorage.setItem(STORAGE_KEY, m)
  }

  const theme = useMemo(() => createIkoroTheme(resolvedMode), [resolvedMode])

  const ctx = useMemo(() => ({ mode, resolvedMode, setMode }), [mode, resolvedMode])

  return (
    <Ctx.Provider value={ctx}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </Ctx.Provider>
  )
}
