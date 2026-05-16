import type { Metadata } from 'next';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/jetbrains-mono/400.css';
import { MuiProviders } from '@/src/theme/MuiProviders';
import './globals.css';

export const metadata: Metadata = {
  title: 'DocProcessor AI',
  description: 'Plataforma de gestão e processamento de documentos com OCR',
};

/**
 * Layout raiz: fontes, metadata e provedores MUI.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        <MuiProviders>{children}</MuiProviders>
      </body>
    </html>
  );
}
