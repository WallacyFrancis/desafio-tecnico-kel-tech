'use client';

import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { appTheme } from '@/src/theme/theme';

export interface MuiProvidersProps {
  children: React.ReactNode;
}

/**
 * Provedores globais MUI para App Router (cache Emotion + tema + reset CSS).
 *
 * @param props.children - Árvore React da aplicação
 * @returns Provedores envolvendo a aplicação
 */
export function MuiProviders({ children }: MuiProvidersProps) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={appTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
