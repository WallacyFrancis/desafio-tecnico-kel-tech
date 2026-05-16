'use client';

import { useMemo, useState } from 'react';
import { MOCK_DOCUMENTS_QUEUE } from '@/src/mocks/documentsMock';
import type { DocumentQueueRow } from '@/src/types/document';

export interface UseDocumentsQueueResult {
  rows: DocumentQueueRow[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  error: string | null;
}

/**
 * Fornece dados da fila de documentos. Fase atual: mock estático com filtro client-side.
 * Fase futura: fetch `GET /api/documents` + polling de status.
 *
 * @returns Linhas filtradas, busca, estado de carregamento e erro
 */
export function useDocumentsQueue(): UseDocumentsQueueResult {
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading] = useState(false);
  const [error] = useState<string | null>(null);

  // TODO: useEffect com fetch('/api/documents') e intervalo de polling quando o backend estiver pronto

  const rows = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) {
      return MOCK_DOCUMENTS_QUEUE;
    }

    return MOCK_DOCUMENTS_QUEUE.filter(
      (row) =>
        row.displayId.toLowerCase().includes(normalized) ||
        row.filename.toLowerCase().includes(normalized)
    );
  }, [searchQuery]);

  return {
    rows,
    searchQuery,
    setSearchQuery,
    isLoading,
    error,
  };
}
