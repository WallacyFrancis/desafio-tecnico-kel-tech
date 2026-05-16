'use client';

import { useCallback, useState, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'docprocessor-sidebar-collapsed';
const COLLAPSE_CHANGE_EVENT = 'docprocessor-sidebar-collapse-change';

function subscribeToSidebarCollapse(onStoreChange: () => void): () => void {
  window.addEventListener(COLLAPSE_CHANGE_EVENT, onStoreChange);
  window.addEventListener('storage', onStoreChange);
  return () => {
    window.removeEventListener(COLLAPSE_CHANGE_EVENT, onStoreChange);
    window.removeEventListener('storage', onStoreChange);
  };
}

function getCollapsedSnapshot(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function getCollapsedServerSnapshot(): boolean {
  return false;
}

export interface SidebarState {
  isCollapsed: boolean;
  isHydrated: boolean;
  isMobileDrawerOpen: boolean;
  toggleCollapsed: () => void;
  setMobileDrawerOpen: (open: boolean) => void;
}

/**
 * Gerencia estado da sidebar (colapso desktop + drawer mobile) com persistência em localStorage.
 *
 * @returns Estado e ações da sidebar
 */
export function useSidebarState(): SidebarState {
  const isCollapsed = useSyncExternalStore(
    subscribeToSidebarCollapse,
    getCollapsedSnapshot,
    getCollapsedServerSnapshot,
  );
  const [isMobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const toggleCollapsed = useCallback(() => {
    const next = !getCollapsedSnapshot();
    try {
      localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // ignora falha de persistência
    }
    window.dispatchEvent(new Event(COLLAPSE_CHANGE_EVENT));
  }, []);

  return {
    isCollapsed,
    isHydrated: true,
    isMobileDrawerOpen,
    toggleCollapsed,
    setMobileDrawerOpen,
  };
}
