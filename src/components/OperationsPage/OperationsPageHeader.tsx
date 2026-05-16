'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { designTokens } from '@/src/theme/theme';

/**
 * Cabeçalho da página de operações (upload).
 */
export function OperationsPageHeader() {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Área de Upload
      </Typography>
      <Typography variant="body2" sx={{ color: designTokens.textNeutralLight }}>
        Carregue documentos para análise OCR e vinculação XML.
      </Typography>
    </Box>
  );
}
