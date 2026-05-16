import { createTheme } from '@mui/material/styles';

/** Largura da sidebar no estado expandido (px). */
export const SIDEBAR_WIDTH_EXPANDED = 256;

/** Largura da sidebar no estado colapsado (px). */
export const SIDEBAR_WIDTH_COLLAPSED = 72;

/** Tokens de design alinhados ao `.cursorrules`. */
export const designTokens = {
  primary: '#4f46e5',
  backgroundBase: '#f8fafc',
  surface: '#ffffff',
  textNeutralDark: '#0f172a',
  textNeutralLight: '#64748b',
  statusCompleted: '#10b981',
  statusFailed: '#f43f5e',
  statusPending: '#f59e0b',
  statusProcessing: '#4f46e5',
  statusEnrichment: '#7c3aed',
  borderSubtle: '#e2e8f0',
  sidebarBg: '#0f172a',
  globalPadding: 32,
  gapKpi: 24,
} as const;

/**
 * Tema MUI da aplicação com tipografia Inter e tokens do design system.
 */
export const appTheme = createTheme({
  palette: {
    primary: {
      main: designTokens.primary,
    },
    background: {
      default: designTokens.backgroundBase,
      paper: designTokens.surface,
    },
    text: {
      primary: designTokens.textNeutralDark,
      secondary: designTokens.textNeutralLight,
    },
    divider: designTokens.borderSubtle,
    success: {
      main: designTokens.statusCompleted,
    },
    error: {
      main: designTokens.statusFailed,
    },
    warning: {
      main: designTokens.statusPending,
    },
  },
  typography: {
    fontFamily: 'var(--font-inter)',
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.025em',
      color: designTokens.textNeutralDark,
    },
    h5: {
      fontWeight: 700,
      letterSpacing: '-0.025em',
      color: designTokens.textNeutralDark,
    },
    body2: {
      fontSize: '0.875rem',
      color: '#475569',
    },
    caption: {
      fontFamily: 'var(--font-jetbrains-mono)',
      fontSize: '10px',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
    },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          margin: 0,
          minHeight: '100vh',
          backgroundColor: designTokens.backgroundBase,
        },
        '@keyframes spinSlow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        '@keyframes pulseSubtle': {
          '0%, 100%': { opacity: 0.6 },
          '50%': { opacity: 1 },
        },
      },
    },
  },
});
