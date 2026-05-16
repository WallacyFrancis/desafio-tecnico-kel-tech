import '@testing-library/jest-dom';
import React from 'react';

jest.mock('framer-motion', () => {
  const motionHandler =
    (tag: keyof React.JSX.IntrinsicElements) =>
    ({
      children,
      ...props
    }: React.PropsWithChildren<Record<string, unknown>>) =>
      React.createElement(tag, props, children);

  return {
    motion: new Proxy(
      {},
      {
        get: (_target, prop: string) => motionHandler(prop as keyof React.JSX.IntrinsicElements),
      },
    ),
  };
});

// MSW depende de APIs de browser; testes com `@jest-environment node` não carregam o servidor.
if (typeof document !== 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- import condicional evita ESM do MSW em ambiente node
  const { server } = require('./__tests__/support/msw/server') as typeof import('./__tests__/support/msw/server');

  beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' });
  });

  afterEach(() => {
    server.resetHandlers();
    jest.clearAllMocks();
  });

  afterAll(() => {
    server.close();
  });
} else {
  afterEach(() => {
    jest.clearAllMocks();
  });
}
