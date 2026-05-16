'use client';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { designTokens } from '@/src/theme/theme';

export interface KpiCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  iconBgColor: string;
  trendBadge?: string;
  showSpinner?: boolean;
}

/**
 * Card KPI reutilizável — exibe métrica com ícone, valor e badge opcional.
 *
 * @param props.label - Rótulo da métrica
 * @param props.value - Valor formatado
 * @param props.icon - Ícone MUI
 * @param props.iconBgColor - Cor de fundo do quadrado do ícone
 * @param props.trendBadge - Badge de tendência (ex.: +12%)
 * @param props.showSpinner - Exibe spinner lento ao lado do valor
 */
export function KpiCard({
  label,
  value,
  icon,
  iconBgColor,
  trendBadge,
  showSpinner = false,
}: KpiCardProps) {
  const formattedValue =
    typeof value === 'number' ? value.toLocaleString('pt-BR') : value;

  return (
    <Paper
      variant="outlined"
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: '16px',
        borderColor: designTokens.borderSubtle,
        bgcolor: designTokens.surface,
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          borderColor: designTokens.textNeutralLight,
          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
        },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '12px',
            bgcolor: iconBgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: designTokens.primary,
          }}
        >
          {icon}
        </Box>
        {trendBadge && (
          <Chip
            label={trendBadge}
            size="small"
            sx={{
              height: 22,
              fontSize: '0.75rem',
              fontWeight: 600,
              bgcolor: `${designTokens.statusCompleted}1A`,
              color: designTokens.statusCompleted,
              border: `1px solid ${designTokens.statusCompleted}`,
            }}
          />
        )}
      </Box>

      <Typography
        variant="caption"
        sx={{
          color: designTokens.textNeutralLight,
          textTransform: 'none',
          fontSize: '0.8125rem',
          letterSpacing: 0,
          display: 'block',
          mb: 0.5,
        }}
      >
        {label}
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography
          variant="h4"
          component="p"
          sx={{
            fontWeight: 700,
            color: designTokens.textNeutralDark,
            letterSpacing: '-0.025em',
          }}
        >
          {formattedValue}
        </Typography>
        {showSpinner && (
          <Box
            sx={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              border: `2px solid ${designTokens.borderSubtle}`,
              borderTopColor: designTokens.textNeutralLight,
              animation: 'spinSlow 3s linear infinite',
            }}
          />
        )}
      </Box>
    </Paper>
  );
}
