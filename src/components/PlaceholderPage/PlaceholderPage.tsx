'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { motion } from 'framer-motion';
import { designTokens } from '@/src/theme/theme';

export interface PlaceholderPageProps {
  title: string;
  subtitle?: string;
}

/**
 * Página placeholder para rotas ainda não implementadas.
 *
 * @param props.title - Título da página
 * @param props.subtitle - Descrição opcional
 */
export function PlaceholderPage({ title, subtitle }: PlaceholderPageProps) {
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Typography variant="h4" component="h1" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ color: designTokens.textNeutralLight }}>
        {subtitle ?? 'Esta seção será implementada em breve.'}
      </Typography>
    </Box>
  );
}
