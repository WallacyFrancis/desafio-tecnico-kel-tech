'use client';

import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import Chip from '@mui/material/Chip';
import { designTokens } from '@/src/theme/theme';

export type PatternTagType = 'date' | 'amount' | 'cpf' | 'property';

export interface PatternTagProps {
  type: PatternTagType;
  label: string;
}

const TAG_CONFIG: Record<
  PatternTagType,
  { color: string; icon: React.ReactElement }
> = {
  date: {
    color: designTokens.statusProcessing,
    icon: <CalendarTodayOutlinedIcon sx={{ fontSize: 12 }} />,
  },
  amount: {
    color: designTokens.statusCompleted,
    icon: <AttachMoneyOutlinedIcon sx={{ fontSize: 12 }} />,
  },
  cpf: {
    color: designTokens.statusEnrichment,
    icon: <BadgeOutlinedIcon sx={{ fontSize: 12 }} />,
  },
  property: {
    color: designTokens.statusPending,
    icon: <HomeOutlinedIcon sx={{ fontSize: 12 }} />,
  },
};

/**
 * Chip compacto para padrões extraídos (data, valor, CPF, imóvel, etc.).
 *
 * @param props.type - Tipo semântico do padrão
 * @param props.label - Texto exibido no chip
 */
export function PatternTag({ type, label }: PatternTagProps) {
  const config = TAG_CONFIG[type];

  return (
    <Chip
      icon={config.icon}
      label={label}
      size="small"
      sx={{
        height: 24,
        fontSize: '0.7rem',
        fontWeight: 600,
        bgcolor: `${config.color}1A`,
        color: config.color,
        border: `1px solid ${config.color}`,
        borderRadius: '8px',
        '& .MuiChip-icon': {
          color: config.color,
          ml: 0.5,
        },
        '& .MuiChip-label': {
          px: 0.75,
        },
      }}
    />
  );
}
