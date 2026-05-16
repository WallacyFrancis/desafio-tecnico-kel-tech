import React from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MuiProviders } from '@/src/theme/MuiProviders';

/**
 * Renderiza componentes de teste com os provedores MUI da aplicação.
 * @param ui - Elemento React a renderizar
 * @param options - Opções adicionais do Testing Library
 */
export function renderWithProviders(ui: React.ReactElement, options?: RenderOptions) {
  return render(ui, {
    wrapper: ({ children }) => <MuiProviders>{children}</MuiProviders>,
    ...options,
  });
}
