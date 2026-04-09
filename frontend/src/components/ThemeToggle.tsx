import React from 'react'
import { Box, Tooltip, IconButton, alpha } from '@mui/material'
import LightModeIcon from '@mui/icons-material/LightMode'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import SettingsBrightnessIcon from '@mui/icons-material/SettingsBrightness'
import { useThemeMode, ThemeMode } from '../theme/ThemeContext'

const OPTIONS: { value: ThemeMode; icon: React.ReactNode; label: string }[] = [
  { value: 'light', icon: <LightModeIcon sx={{ fontSize: 16 }} />, label: 'Light' },
  { value: 'system', icon: <SettingsBrightnessIcon sx={{ fontSize: 16 }} />, label: 'System' },
  { value: 'dark', icon: <DarkModeIcon sx={{ fontSize: 16 }} />, label: 'Dark' },
]

export const ThemeToggle: React.FC = () => {
  const { mode, setMode } = useThemeMode()

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        background: (t) => alpha(t.palette.action.selected, 0.08),
        border: (t) => `1px solid ${t.palette.divider}`,
        borderRadius: '6px',
        p: '2px',
        gap: '2px',
      }}
    >
      {OPTIONS.map((opt) => {
        const active = mode === opt.value
        return (
          <Tooltip key={opt.value} title={opt.label} placement="bottom" arrow>
            <IconButton
              size="small"
              onClick={() => setMode(opt.value)}
              aria-label={opt.label}
              sx={{
                width: 30,
                height: 30,
                minWidth: 30,
                minHeight: 30,
                borderRadius: '4px',
                color: active ? '#fff' : 'text.secondary',
                background: active
                  ? 'linear-gradient(135deg, #FF6B35, #E85520)'
                  : 'transparent',
                boxShadow: active ? '0 1px 6px rgba(255,107,53,0.4)' : 'none',
                transition: 'all 0.18s',
                '&:hover': {
                  background: active
                    ? 'linear-gradient(135deg, #E85520, #C94010)'
                    : (t: any) => alpha(t.palette.primary.main, 0.1),
                  color: active ? '#fff' : 'primary.main',
                },
              }}
            >
              {opt.icon}
            </IconButton>
          </Tooltip>
        )
      })}
    </Box>
  )
}
