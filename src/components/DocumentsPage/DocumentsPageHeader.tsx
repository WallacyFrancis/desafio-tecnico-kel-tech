'use client';

import FilterListOutlinedIcon from '@mui/icons-material/FilterListOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { designTokens } from '@/src/theme/theme';

export interface DocumentsPageHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onFilterClick?: () => void;
}

/**
 * Cabeçalho da fila de processamento com título, busca e filtro.
 *
 * @param props.searchQuery - Valor atual da busca
 * @param props.onSearchChange - Callback ao alterar busca
 * @param props.onFilterClick - Callback do botão de filtro (stub)
 */
export function DocumentsPageHeader({
  searchQuery,
  onSearchChange,
  onFilterClick,
}: DocumentsPageHeaderProps) {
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
          Fila de Processamento
        </Typography>
        <Typography variant="body2" sx={{ color: designTokens.textNeutralLight }}>
          Acompanhe a extração e validação de dados em tempo real.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: { xs: '100%', md: 'auto' } }}>
        <TextField
          size="small"
          placeholder="Buscar por ID ou nome..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlinedIcon sx={{ fontSize: 20, color: designTokens.textNeutralLight }} />
                </InputAdornment>
              ),
            },
          }}
          sx={{
            width: { xs: '100%', sm: 280 },
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              bgcolor: designTokens.surface,
              fontSize: '0.875rem',
              '& fieldset': {
                borderColor: designTokens.borderSubtle,
              },
              '&:hover fieldset': {
                borderColor: designTokens.textNeutralLight,
              },
            },
          }}
        />
        <IconButton
          aria-label="Filtrar documentos"
          onClick={onFilterClick}
          sx={{
            border: `1px solid ${designTokens.borderSubtle}`,
            borderRadius: '12px',
            bgcolor: designTokens.surface,
            color: designTokens.textNeutralDark,
            width: 40,
            height: 40,
            '&:hover': {
              bgcolor: designTokens.surface,
              borderColor: designTokens.textNeutralLight,
            },
          }}
        >
          <FilterListOutlinedIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
}
