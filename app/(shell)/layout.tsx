import { AppShell } from '@/src/components/AppShell/AppShell';

/**
 * Layout compartilhado das páginas autenticadas com sidebar.
 */
export default function ShellLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}
