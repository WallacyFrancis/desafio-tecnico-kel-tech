'use client';

import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS, type NavIconId, type NavItem } from '@/src/config/navigation';
import { designTokens, SIDEBAR_WIDTH_COLLAPSED, SIDEBAR_WIDTH_EXPANDED } from '@/src/theme/theme';

export interface AppSidebarProps {
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
  showToggle?: boolean;
}

const ICON_MAP: Record<NavIconId, React.ReactElement> = {
  dashboard: <DashboardOutlinedIcon fontSize="small" />,
  upload: <CloudUploadOutlinedIcon fontSize="small" />,
  queue: <ListAltOutlinedIcon fontSize="small" />,
};

/**
 * Verifica se o item de navegação corresponde à rota atual.
 */
function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Renderiza um item de navegação com suporte a modo colapsado (tooltip).
 */
function NavLinkItem({
  item,
  isActive,
  isCollapsed,
}: {
  item: NavItem;
  isActive: boolean;
  isCollapsed: boolean;
}) {
  const button = (
    <ListItemButton
      component={Link}
      href={item.href}
      selected={isActive}
      sx={{
        borderRadius: '12px',
        mb: 0.5,
        minHeight: 44,
        color: isActive ? '#ffffff' : 'rgba(255,255,255,0.75)',
        bgcolor: isActive ? designTokens.primary : 'transparent',
        '&:hover': {
          bgcolor: isActive ? designTokens.primary : 'rgba(255,255,255,0.08)',
        },
        '&.Mui-selected': {
          bgcolor: designTokens.primary,
          color: '#ffffff',
          '&:hover': { bgcolor: designTokens.primary },
        },
        justifyContent: isCollapsed ? 'center' : 'flex-start',
        px: isCollapsed ? 1 : 2,
      }}
    >
      <ListItemIcon
        sx={{
          minWidth: isCollapsed ? 0 : 36,
          color: 'inherit',
          justifyContent: 'center',
        }}
      >
        {ICON_MAP[item.icon]}
      </ListItemIcon>
      {!isCollapsed && (
        <ListItemText
          primary={item.label}
          sx={{
            '& .MuiListItemText-primary': {
              fontSize: '0.875rem',
              fontWeight: isActive ? 600 : 500,
            },
          }}
        />
      )}
    </ListItemButton>
  );

  if (isCollapsed) {
    return (
      <Tooltip title={item.label} placement="right">
        <ListItem disablePadding sx={{ display: 'block' }}>
          {button}
        </ListItem>
      </Tooltip>
    );
  }

  return (
    <ListItem disablePadding sx={{ display: 'block' }}>
      {button}
    </ListItem>
  );
}

/**
 * Sidebar de navegação principal — reutilizada nas três rotas do app.
 *
 * @param props.isCollapsed - Se true, exibe apenas ícones
 * @param props.onToggleCollapsed - Callback do botão expandir/encolher
 * @param props.showToggle - Exibe botão de toggle (default: true)
 */
export function AppSidebar({
  isCollapsed,
  onToggleCollapsed,
  showToggle = true,
}: AppSidebarProps) {
  const pathname = usePathname();
  const width = isCollapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED;

  return (
    <Box
      component="nav"
      sx={{
        width,
        minWidth: width,
        height: '100vh',
        bgcolor: designTokens.sidebarBg,
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s ease, min-width 0.25s ease',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          gap: 1,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            overflow: 'hidden',
            justifyContent: isCollapsed ? 'center' : 'flex-start',
            width: '100%',
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '12px',
              bgcolor: designTokens.primary,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <AutoAwesomeIcon sx={{ fontSize: 22, color: '#fff' }} />
          </Box>
          {!isCollapsed && (
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 700, color: '#fff', lineHeight: 1.2 }}
              >
                DocProcessor AI
              </Typography>
              <Chip
                label="v1.0"
                size="small"
                sx={{
                  mt: 0.5,
                  height: 20,
                  fontSize: '10px',
                  fontFamily: 'var(--font-jetbrains-mono)',
                  bgcolor: 'rgba(255,255,255,0.12)',
                  color: 'rgba(255,255,255,0.7)',
                  border: '1px solid rgba(255,255,255,0.15)',
                }}
              />
            </Box>
          )}
        </Box>
      </Box>

      {showToggle && (
        <Box sx={{ px: 1, mb: 1, display: 'flex', justifyContent: isCollapsed ? 'center' : 'flex-end' }}>
          <IconButton
            onClick={onToggleCollapsed}
            size="small"
            aria-label={isCollapsed ? 'Expandir menu' : 'Recolher menu'}
            sx={{
              color: 'rgba(255,255,255,0.7)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
            }}
          >
            {isCollapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        </Box>
      )}

      <List sx={{ px: 1, flex: 1 }}>
        {NAV_ITEMS.map((item) => (
          <NavLinkItem
            key={item.href}
            item={item}
            isActive={isNavItemActive(pathname, item.href)}
            isCollapsed={isCollapsed}
          />
        ))}
      </List>

      <Box
        sx={{
          p: 2,
          borderTop: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          justifyContent: isCollapsed ? 'center' : 'flex-start',
        }}
      >
        <Avatar
          sx={{
            width: 36,
            height: 36,
            bgcolor: designTokens.primary,
            fontSize: '0.875rem',
          }}
        >
          W
        </Avatar>
        {!isCollapsed && (
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#fff' }}>
              Wallacy
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              Administrador
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
