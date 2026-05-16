'use client';

import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { designTokens } from '@/src/theme/theme';

export interface DashboardPageHeaderProps {
  onDateFilterClick?: () => void;
  onExportClick?: () => void;
}

/**
 * Cabeçalho da página do dashboard com título e ações.
 *
 * @param props.onDateFilterClick - Callback do filtro de período
 * @param props.onExportClick - Callback de exportação
 */
export function DashboardPageHeader({
  onDateFilterClick,
  onExportClick,
}: DashboardPageHeaderProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'flex-start', md: 'flex-start' },
        gap: 2,
        mb: 4,
      }}
    >
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Visão do Gestor
        </Typography>
        <Typography variant="body2" sx={{ color: designTokens.textNeutralLight }}>
          Visão geral do desempenho de processamento em tempo real.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
        <Button
          variant="outlined"
          startIcon={<CalendarTodayOutlinedIcon />}
          onClick={onDateFilterClick}
          sx={{
            borderColor: designTokens.borderSubtle,
            color: designTokens.textNeutralDark,
            bgcolor: designTokens.surface,
            textTransform: 'none',
            borderRadius: '12px',
            px: 2,
            '&:hover': {
              borderColor: designTokens.textNeutralLight,
              bgcolor: designTokens.surface,
            },
          }}
        >
          Últimos 7 dias
        </Button>
        <Button
          variant="contained"
          startIcon={<FileDownloadOutlinedIcon />}
          onClick={onExportClick}
          sx={{
            textTransform: 'none',
            borderRadius: '12px',
            px: 2,
            boxShadow: 'none',
            '&:hover': { boxShadow: '0 4px 12px rgba(79, 70, 229, 0.35)' },
          }}
        >
          Exportar Relatório
        </Button>
      </Box>
    </Box>
  );
}
