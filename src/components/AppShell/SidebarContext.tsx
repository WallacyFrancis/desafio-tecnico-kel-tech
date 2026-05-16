'use client';

import { createContext, useContext } from 'react';
import type { SidebarState } from '@/src/components/AppShell/useSidebarState';

export const SidebarContext = createContext<SidebarState | null>(null);

/**
 * Acesso ao estado compartilhado da sidebar dentro do AppShell.
 *
 * @returns Estado da sidebar
 */
export function useSidebarContext(): SidebarState {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error('useSidebarContext deve ser usado dentro de AppShell');
  }
  return ctx;
}
