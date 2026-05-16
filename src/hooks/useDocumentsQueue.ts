'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { DocumentQueueRow } from '@/src/types/document';

const POLL_INTERVAL_MS = 3000;
const SEARCH_DEBOUNCE_MS = 300;

export interface UseDocumentsQueueResult {
  rows: DocumentQueueRow[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Verifica se ainda há documentos em processamento assíncrono (OCR em background).
 * O upload retorna HTTP 202 antes do término do job — o polling mantém a UI atualizada.
 */
function hasActiveProcessingDocuments(rows: DocumentQueueRow[]): boolean {
  return rows.some(
    (row) => row.status === 'PENDING' || row.status === 'PROCESSING',
  );
}

/**
 * Fornece dados da fila via GET /api/documents com debounce de busca e polling automático.
 *
 * @returns Linhas, busca, loading, erro e refetch manual
 */
export function useDocumentsQueue(): UseDocumentsQueueResult {
  const [rows, setRows] = useState<DocumentQueueRow[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fetchIdRef = useRef(0);

  // Debounce da busca para não disparar FTS a cada tecla
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const fetchDocuments = useCallback(async () => {
    const fetchId = fetchIdRef.current + 1;
    fetchIdRef.current = fetchId;

    try {
      const params = new URLSearchParams();
      if (debouncedQuery) {
        params.set('q', debouncedQuery);
      }

      const queryString = params.toString();
      const url = queryString ? `/api/documents?${queryString}` : '/api/documents';

      const response = await fetch(url);

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? `Erro ao carregar documentos (${response.status})`);
      }

      const data = (await response.json()) as DocumentQueueRow[];

      if (fetchIdRef.current !== fetchId) {
        return;
      }

      setRows(data);
      setError(null);
    } catch (fetchError: unknown) {
      if (fetchIdRef.current !== fetchId) {
        return;
      }

      const message =
        fetchError instanceof Error ? fetchError.message : 'Falha ao carregar documentos';
      setError(message);
    } finally {
      if (fetchIdRef.current === fetchId) {
        setIsLoading(false);
      }
    }
  }, [debouncedQuery]);

  const refetch = useCallback(() => {
    setIsLoading(true);
    void fetchDocuments();
  }, [fetchDocuments]);

  // Carga inicial e quando a busca debounced mudar
  useEffect(() => {
    setIsLoading(true);
    void fetchDocuments();
  }, [fetchDocuments]);

  // Polling: enquanto existir PENDING ou PROCESSING, refetch a cada 3s
  useEffect(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }

    if (!hasActiveProcessingDocuments(rows)) {
      return;
    }

    pollIntervalRef.current = setInterval(() => {
      void fetchDocuments();
    }, POLL_INTERVAL_MS);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [rows, fetchDocuments]);

  return {
    rows,
    searchQuery,
    setSearchQuery,
    isLoading,
    error,
    refetch,
  };
}
