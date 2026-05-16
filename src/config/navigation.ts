/** Identificadores de ícones da navegação lateral. */
export type NavIconId = 'dashboard' | 'upload' | 'queue';

/** Item de navegação da sidebar. */
export interface NavItem {
  label: string;
  href: string;
  icon: NavIconId;
}

/** Itens de navegação compartilhados entre as três páginas principais. */
export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard & Métricas', href: '/', icon: 'dashboard' },
  { label: 'Operações (Upload)', href: '/operations', icon: 'upload' },
  { label: 'Fila de Documentos', href: '/documents', icon: 'queue' },
];
