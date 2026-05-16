'use client';

import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import Chip from '@mui/material/Chip';
import { designTokens } from '@/src/theme/theme';
import type { DocumentStatus } from '@/src/types/document';

export interface StatusChipProps {
  status: DocumentStatus;
}

const STATUS_CONFIG: Record<
  DocumentStatus,
  { label: string; color: string; icon: React.ReactElement }
> = {
  COMPLETED: {
    label: 'COMPLETED',
    color: designTokens.statusCompleted,
    icon: <CheckCircleOutlinedIcon sx={{ fontSize: 14 }} />,
  },
  PROCESSING: {
    label: 'PROCESSING',
    color: designTokens.statusProcessing,
    icon: (
      <AutorenewOutlinedIcon
        sx={{
          fontSize: 14,
          animation: 'spinSlow 3s linear infinite',
        }}
      />
    ),
  },
  PENDING: {
    label: 'PENDING',
    color: designTokens.statusPending,
    icon: <AccessTimeOutlinedIcon sx={{ fontSize: 14 }} />,
  },
  FAILED: {
    label: 'FAILED',
    color: designTokens.statusFailed,
    icon: <CancelOutlinedIcon sx={{ fontSize: 14 }} />,
  },
};

/**
 * Badge de status de documento reutilizável em listagens.
 *
 * @param props.status - Status do documento (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`)
 */
export function StatusChip({ status }: StatusChipProps) {
  const config = STATUS_CONFIG[status];

  return (
    <Chip
      icon={config.icon}
      label={config.label}
      size="small"
      sx={{
        height: 26,
        fontFamily: 'var(--font-jetbrains-mono)',
        fontSize: '10px',
        fontWeight: 600,
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
        bgcolor: `${config.color}1A`,
        color: config.color,
        border: `1px solid ${config.color}`,
        borderRadius: '999px',
        '& .MuiChip-icon': {
          color: config.color,
          ml: 0.75,
        },
        '& .MuiChip-label': {
          px: 1,
        },
        ...(status === 'PROCESSING' && {
          animation: 'pulseSubtle 2s ease-in-out infinite',
        }),
      }}
    />
  );
}
