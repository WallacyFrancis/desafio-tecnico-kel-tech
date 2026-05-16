'use client';

import MenuIcon from '@mui/icons-material/Menu';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { SidebarContext } from '@/src/components/AppShell/SidebarContext';
import { useSidebarState } from '@/src/components/AppShell/useSidebarState';
import { AppSidebar } from '@/src/ui/AppSidebar/AppSidebar';
import {
  designTokens,
  SIDEBAR_WIDTH_COLLAPSED,
  SIDEBAR_WIDTH_EXPANDED,
} from '@/src/theme/theme';

export interface AppShellProps {
  children: React.ReactNode;
}

/**
 * Layout shell com sidebar colapsável (desktop) e drawer temporário (mobile).
 *
 * @param props.children - Conteúdo da rota atual
 */
export function AppShell({ children }: AppShellProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const sidebar = useSidebarState();

  const sidebarWidth = sidebar.isCollapsed
    ? SIDEBAR_WIDTH_COLLAPSED
    : SIDEBAR_WIDTH_EXPANDED;

  const mobileSidebar = (
    <AppSidebar
      isCollapsed={false}
      onToggleCollapsed={sidebar.toggleCollapsed}
      showToggle={false}
    />
  );

  return (
    <SidebarContext.Provider value={sidebar}>
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {!isMobile && (
          <Box
            sx={{
              width: sidebarWidth,
              flexShrink: 0,
              transition: 'width 0.25s ease',
            }}
          >
            <AppSidebar
              isCollapsed={sidebar.isCollapsed}
              onToggleCollapsed={sidebar.toggleCollapsed}
              showToggle
            />
          </Box>
        )}

        {isMobile && (
          <Drawer
            variant="temporary"
            open={sidebar.isMobileDrawerOpen}
            onClose={() => sidebar.setMobileDrawerOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              '& .MuiDrawer-paper': {
                width: SIDEBAR_WIDTH_EXPANDED,
                bgcolor: designTokens.sidebarBg,
                border: 'none',
              },
            }}
          >
            {mobileSidebar}
          </Drawer>
        )}

        <Box
          component="main"
          sx={{
            flex: 1,
            minWidth: 0,
            bgcolor: designTokens.backgroundBase,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {isMobile && (
            <Box
              sx={{
                px: 2,
                py: 1.5,
                display: 'flex',
                alignItems: 'center',
                bgcolor: designTokens.backgroundBase,
                borderBottom: `1px solid ${designTokens.borderSubtle}`,
              }}
            >
              <IconButton
                aria-label="Abrir menu"
                onClick={() => sidebar.setMobileDrawerOpen(true)}
                sx={{ color: designTokens.textNeutralDark }}
              >
                <MenuIcon />
              </IconButton>
            </Box>
          )}

          <Box
            sx={{
              flex: 1,
              p: { xs: 2, md: `${designTokens.globalPadding}px` },
            }}
          >
            {children}
          </Box>
        </Box>
      </Box>
    </SidebarContext.Provider>
  );
}
