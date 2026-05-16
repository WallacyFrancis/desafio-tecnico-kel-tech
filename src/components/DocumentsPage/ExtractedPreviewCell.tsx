'use client';

import Typography from '@mui/material/Typography';
import { designTokens } from '@/src/theme/theme';

const PREVIEW_MAX_LENGTH = 48;

export interface ExtractedPreviewCellProps {
  rawText: string | null;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

/**
 * Exibe preview truncado do texto extraído ou placeholder conforme status.
 *
 * @param props.rawText - Texto bruto extraído pelo OCR
 * @param props.status - Status do documento
 */
export function ExtractedPreviewCell({ rawText, status }: ExtractedPreviewCellProps) {
  if (!rawText) {
    const placeholder =
      status === 'PENDING' ? 'Aguardando processamento...' : '—';
    return (
      <Typography variant="body2" sx={{ color: designTokens.textNeutralLight, fontStyle: 'italic' }}>
        {placeholder}
      </Typography>
    );
  }

  const isError = rawText.includes('ERRO NA LEITURA');
  const display =
    rawText.length > PREVIEW_MAX_LENGTH
      ? `${rawText.slice(0, PREVIEW_MAX_LENGTH)}...`
      : rawText;

  return (
    <Typography
      variant="body2"
      sx={{
        fontFamily: 'var(--font-jetbrains-mono)',
        fontSize: '0.75rem',
        color: isError ? designTokens.statusFailed : designTokens.textNeutralLight,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        maxWidth: 220,
      }}
    >
      {display}
    </Typography>
  );
}
