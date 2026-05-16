'use client';

import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { designTokens } from '@/src/theme/theme';

export interface DocumentFileCellProps {
  filename: string;
  displayId: string;
}

/**
 * Obtém ícone e cor de fundo conforme extensão do arquivo.
 *
 * @param filename - Nome do arquivo com extensão
 */
function getFileIconConfig(filename: string): {
  icon: React.ReactNode;
  bgColor: string;
  iconColor: string;
} {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';

  if (ext === 'pdf') {
    return {
      icon: <PictureAsPdfOutlinedIcon sx={{ fontSize: 20 }} />,
      bgColor: 'rgba(244, 63, 94, 0.12)',
      iconColor: designTokens.statusFailed,
    };
  }

  if (ext === 'png' || ext === 'jpg' || ext === 'jpeg') {
    return {
      icon: <ImageOutlinedIcon sx={{ fontSize: 20 }} />,
      bgColor: 'rgba(79, 70, 229, 0.12)',
      iconColor: designTokens.statusProcessing,
    };
  }

  if (ext === 'xml') {
    return {
      icon: <CodeOutlinedIcon sx={{ fontSize: 20 }} />,
      bgColor: 'rgba(245, 158, 11, 0.12)',
      iconColor: designTokens.statusPending,
    };
  }

  return {
    icon: <PictureAsPdfOutlinedIcon sx={{ fontSize: 20 }} />,
    bgColor: 'rgba(100, 116, 139, 0.12)',
    iconColor: designTokens.textNeutralLight,
  };
}

/**
 * Célula da tabela com ícone do tipo de arquivo, nome e ID curto.
 *
 * @param props.filename - Nome do arquivo
 * @param props.displayId - Identificador curto exibido (ex.: DOC-001)
 */
export function DocumentFileCell({ filename, displayId }: DocumentFileCellProps) {
  const { icon, bgColor, iconColor } = getFileIconConfig(filename);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: '10px',
          bgcolor: bgColor,
          color: iconColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            color: designTokens.textNeutralDark,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {filename}
        </Typography>
        <Typography
          component="span"
          sx={{
            fontFamily: 'var(--font-jetbrains-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: designTokens.textNeutralLight,
          }}
        >
          {displayId}
        </Typography>
      </Box>
    </Box>
  );
}
