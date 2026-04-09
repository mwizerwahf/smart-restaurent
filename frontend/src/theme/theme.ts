import { createTheme, alpha, Theme } from '@mui/material/styles'

const ORANGE = '#FF6B35'
const ORANGE_DARK = '#E85520'
const GOLD = '#C9A84C'

// ── Dark palette ──────────────────────────────────────────────────────────────
const DARK_BG = '#1A1A1A'
const DARK_PAPER = '#242424'
const DARK_TEXT = '#FAF7F0'

// ── Light palette ─────────────────────────────────────────────────────────────
const LIGHT_BG = '#F5F3EF'
const LIGHT_PAPER = '#FFFFFF'
const LIGHT_TEXT = '#1A1A1A'

const sharedComponents = (mode: 'light' | 'dark') => ({
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        textTransform: 'none' as const,
        padding: '10px 24px',
        fontSize: '0.95rem',
        minHeight: 44,
      },
      sizeSmall: { minHeight: 36, padding: '6px 16px' },
      sizeLarge: { minHeight: 52, padding: '12px 32px' },
      containedPrimary: {
        background: `linear-gradient(135deg, ${ORANGE} 0%, ${ORANGE_DARK} 100%)`,
        color: '#fff',
        boxShadow: `0 2px 12px ${alpha(ORANGE, 0.35)}`,
        '&:hover': {
          background: `linear-gradient(135deg, ${ORANGE_DARK} 0%, #C94010 100%)`,
          boxShadow: `0 4px 18px ${alpha(ORANGE, 0.45)}`,
        },
      },
      containedSecondary: {
        background: `linear-gradient(135deg, ${GOLD} 0%, #E8C56A 100%)`,
        color: '#1A1A1A',
      },
      outlinedPrimary: {
        borderColor: ORANGE,
        color: ORANGE,
        '&:hover': { background: alpha(ORANGE, 0.08) },
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        border: `1px solid ${alpha(ORANGE, 0.12)}`,
        borderRadius: 4,
        overflow: 'hidden',
        backgroundImage: 'none',
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: { backgroundImage: 'none', borderRadius: 4 },
    },
  },
  MuiChip: {
    styleOverrides: {
      root: { borderRadius: 4, fontWeight: 600, height: 28 },
      colorPrimary: {
        background: alpha(ORANGE, 0.15),
        color: ORANGE,
        border: `1px solid ${alpha(ORANGE, 0.3)}`,
      },
      sizeSmall: { height: 22 },
    },
  },
  MuiTextField: {
    defaultProps: { variant: 'outlined' as const },
    styleOverrides: {
      root: {
        '& .MuiOutlinedInput-root': {
          borderRadius: 4,
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: ORANGE },
        },
        '& label.Mui-focused': { color: ORANGE },
      },
    },
  },
  MuiSelect: { styleOverrides: { outlined: { borderRadius: 4 } } },
  MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 4 } } },
  MuiDialog: { styleOverrides: { paper: { borderRadius: 6 } } },
  MuiDrawer: { styleOverrides: { paper: { borderRadius: 0 } } },
  MuiAppBar: { styleOverrides: { root: { backgroundImage: 'none', borderRadius: 0 } } },
  MuiTab: {
    styleOverrides: {
      root: {
        textTransform: 'none' as const,
        fontWeight: 600,
        minHeight: 40,
        '&.Mui-selected': { color: ORANGE },
      },
    },
  },
  MuiTabs: {
    styleOverrides: {
      indicator: { backgroundColor: ORANGE, height: 2, borderRadius: 0 },
    },
  },
  MuiIconButton: {
    styleOverrides: {
      root: { borderRadius: 6, minWidth: 40, minHeight: 40 },
    },
  },
  MuiListItem: { styleOverrides: { root: { borderRadius: 0 } } },
})

export function createIkoroTheme(mode: 'light' | 'dark'): Theme {
  const isDark = mode === 'dark'
  return createTheme({
    palette: {
      mode,
      primary: { main: ORANGE, contrastText: '#fff' },
      secondary: { main: GOLD, contrastText: '#1A1A1A' },
      background: {
        default: isDark ? DARK_BG : LIGHT_BG,
        paper: isDark ? DARK_PAPER : LIGHT_PAPER,
      },
      text: {
        primary: isDark ? DARK_TEXT : LIGHT_TEXT,
        secondary: isDark ? alpha(DARK_TEXT, 0.65) : alpha(LIGHT_TEXT, 0.6),
      },
      divider: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)',
      success: { main: '#4CAF50' },
      warning: { main: '#FF9800' },
      error: { main: '#F44336' },
    },
    typography: {
      fontFamily: '"Inter", "Helvetica Neue", sans-serif',
      h1: { fontWeight: 800, letterSpacing: '-0.03em' },
      h2: { fontWeight: 700, letterSpacing: '-0.02em' },
      h3: { fontWeight: 700 },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      button: { fontWeight: 600, letterSpacing: '0.02em', textTransform: 'none' },
    },
    shape: { borderRadius: 3 },
    components: sharedComponents(mode) as any,
  })
}
