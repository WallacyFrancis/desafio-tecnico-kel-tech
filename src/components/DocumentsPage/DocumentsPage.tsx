'use client';

import Box from '@mui/material/Box';
import { motion } from 'framer-motion';
import { DocumentsPageHeader } from '@/src/components/DocumentsPage/DocumentsPageHeader';
import { DocumentsTable } from '@/src/components/DocumentsPage/DocumentsTable';
import { useDocumentsQueue } from '@/src/hooks/useDocumentsQueue';

/**
 * Página da fila de processamento — listagem e acompanhamento de documentos.
 */
export function DocumentsPage() {
  const { rows, searchQuery, setSearchQuery } = useDocumentsQueue();

  const handleFilterClick = () => {
    // TODO: abrir painel/modal de filtros por status
  };

  const handleOpenDocument = (documentId: string) => {
    // TODO: navegar para /documents/[id] ou abrir drawer de detalhe
    void documentId;
  };

  const handleInjectXml = (documentId: string) => {
    // TODO: abrir modal de upload XML vinculado ao documento
    void documentId;
  };

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <DocumentsPageHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onFilterClick={handleFilterClick}
      />

      <DocumentsTable
        rows={rows}
        onOpenDocument={handleOpenDocument}
        onInjectXml={handleInjectXml}
      />
    </Box>
  );
}
