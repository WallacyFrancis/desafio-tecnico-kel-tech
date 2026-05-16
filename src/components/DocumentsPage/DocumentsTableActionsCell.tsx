'use client';

import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import IconButton from '@mui/material/IconButton';
import { designTokens } from '@/src/theme/theme';

export interface DocumentsTableActionsCellProps {
  documentId: string;
  onOpenClick?: (documentId: string) => void;
}

/**
 * Ações da linha da fila — abrir detalhe do documento (stub).
 *
 * @param props.documentId - UUID do documento
 * @param props.onOpenClick - Callback ao abrir detalhe
 */
export function DocumentsTableActionsCell({
  documentId,
  onOpenClick,
}: DocumentsTableActionsCellProps) {
  return (
    <IconButton
      size="small"
      aria-label="Abrir detalhe do documento"
      onClick={() => onOpenClick?.(documentId)}
      sx={{
        color: designTokens.textNeutralLight,
        '&:hover': {
          color: designTokens.primary,
          bgcolor: `${designTokens.primary}14`,
        },
      }}
    >
      <OpenInNewOutlinedIcon fontSize="small" />
    </IconButton>
  );
}
