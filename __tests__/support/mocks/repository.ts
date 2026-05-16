import * as documentsRepository from '@/src/lib/db/documentsRepository';

/**
 * Referências aos mocks do repositório de documentos.
 */
export function getRepositoryMocks() {
  return {
    listDocuments: documentsRepository.listDocuments as jest.Mock,
    getDashboardData: documentsRepository.getDashboardData as jest.Mock,
  };
}

/**
 * Reinicia mocks do repositório entre testes.
 */
export function resetRepositoryMocks(): void {
  const { listDocuments, getDashboardData } = getRepositoryMocks();
  listDocuments.mockReset();
  getDashboardData.mockReset();
}
