'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { motion } from 'framer-motion';
import { DocumentsPageHeader } from '@/src/components/DocumentsPage/DocumentsPageHeader';
import { DocumentsTable } from '@/src/components/DocumentsPage/DocumentsTable';
import { XmlInjectDialog } from '@/src/components/DocumentsPage/XmlInjectDialog';
import { useDocumentsQueue } from '@/src/hooks/useDocumentsQueue';
import { useState } from 'react';

/**
 * Página da fila de processamento — listagem e acompanhamento de documentos.
 */
export function DocumentsPage() {
  const { rows, searchQuery, setSearchQuery, isLoading, error, refetch } = useDocumentsQueue();
  const [injectDocumentId, setInjectDocumentId] = useState<string | null>(null);

  const handleFilterClick = () => {
    // TODO: abrir painel/modal de filtros por status
  };

  const handleOpenDocument = (documentId: string) => {
    // TODO: navegar para /documents/[id] ou abrir drawer de detalhe
    void documentId;
  };

  const handleInjectXml = (documentId: string) => {
    setInjectDocumentId(documentId);
  };

  const handleInjectClose = () => {
    setInjectDocumentId(null);
  };

  const handleInjectSuccess = () => {
    refetch();
  };

  const showTableSkeleton = isLoading && rows.length === 0;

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

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {showTableSkeleton ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton
              key={`documents-skeleton-${index}`}
              variant="rounded"
              height={56}
              sx={{ borderRadius: '12px' }}
            />
          ))}
        </Box>
      ) : (
        <DocumentsTable
          rows={rows}
          onOpenDocument={handleOpenDocument}
          onInjectXml={handleInjectXml}
        />
      )}

      <XmlInjectDialog
        open={injectDocumentId !== null}
        documentId={injectDocumentId}
        onClose={handleInjectClose}
        onSuccess={handleInjectSuccess}
      />
    </Box>
  );
}
