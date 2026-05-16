import { setupServer } from 'msw/node';
import { defaultHandlers } from './handlers';

/** Servidor MSW compartilhado pelo jest.setup.ts. */
export const server = setupServer(...defaultHandlers);
