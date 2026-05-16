'use client';

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import { designTokens } from '@/src/theme/theme';

export interface XmlLinkCellProps {
  xmlImportedAt: string | null;
  onInjectClick?: () => void;
}

/**
 * Célula de vínculo XML — badge "Enriquecido" ou botão para injetar XML.
 *
 * @param props.xmlImportedAt - Data de importação do XML (null se não vinculado)
 * @param props.onInjectClick - Callback ao clicar em injetar XML (stub)
 */
export function XmlLinkCell({ xmlImportedAt, onInjectClick }: XmlLinkCellProps) {
  if (xmlImportedAt) {
    return (
      <Chip
        icon={<DescriptionOutlinedIcon sx={{ fontSize: 14 }} />}
        label="Enriquecido"
        size="small"
        sx={{
          height: 26,
          fontSize: '0.75rem',
          fontWeight: 600,
          bgcolor: `${designTokens.statusEnrichment}1A`,
          color: designTokens.statusEnrichment,
          border: `1px solid ${designTokens.statusEnrichment}`,
          borderRadius: '999px',
          '& .MuiChip-icon': {
            color: designTokens.statusEnrichment,
          },
        }}
      />
    );
  }

  return (
    <Button
      variant="outlined"
      size="small"
      startIcon={<AddOutlinedIcon sx={{ fontSize: 16 }} />}
      onClick={onInjectClick}
      sx={{
        textTransform: 'none',
        borderRadius: '8px',
        borderColor: designTokens.borderSubtle,
        color: designTokens.textNeutralLight,
        fontSize: '0.75rem',
        py: 0.5,
        px: 1.25,
        '&:hover': {
          borderColor: designTokens.textNeutralLight,
          bgcolor: `${designTokens.backgroundBase}80`,
        },
      }}
    >
      Injetar XML
    </Button>
  );
}
