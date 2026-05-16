import { prisma } from '@/src/lib/db/client';

export type MockPrismaDocument = {
  create: jest.Mock;
  findUnique: jest.Mock;
  update: jest.Mock;
};

/**
 * Retorna referências tipadas aos mocks do Prisma usados nas rotas de API.
 */
export function getPrismaDocumentMocks(): MockPrismaDocument {
  const document = prisma.document as unknown as MockPrismaDocument;
  return document;
}

/**
 * Reinicia todos os mocks do cliente Prisma entre testes.
 */
export function resetPrismaMocks(): void {
  const document = getPrismaDocumentMocks();
  document.create.mockReset();
  document.findUnique.mockReset();
  document.update.mockReset();
}
