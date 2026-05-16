'use client';

import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import { motion } from 'framer-motion';
import { OperationsPageHeader } from '@/src/components/OperationsPage/OperationsPageHeader';
import { FileDropZone } from '@/src/ui/FileDropZone/FileDropZone';

/**
 * Página de operações — upload de documento core e XML de enriquecimento.
 */
export function OperationsPage() {
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <OperationsPageHeader />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <FileDropZone
            zoneLabel="Documento Core (PDF/PNG)"
            icon={<CloudUploadOutlinedIcon sx={{ fontSize: 28 }} />}
            title="Arraste ou clique para upload"
            subtitle="PDF ou imagens PNG (Máx 25MB)"
            formatBadges={['.PDF', '.PNG']}
            accept=".pdf,.png,image/png,application/pdf"
            maxSizeMb={25}
            uploadEndpoint="/api/upload"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <FileDropZone
            zoneLabel="Enriquecimento (Remessa XML)"
            icon={<CodeOutlinedIcon sx={{ fontSize: 28 }} />}
            title="Opcional: Vincular XML"
            subtitle="Vincule o XML na fila de documentos (requer documentId)"
            accept=".xml,application/xml,text/xml"
          />
        </Grid>
      </Grid>
    </Box>
  );
}
