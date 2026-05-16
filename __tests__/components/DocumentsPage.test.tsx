import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DocumentsPage } from '@/src/components/DocumentsPage/DocumentsPage';
import { createDocumentQueueRow } from '../support/fixtures';
import { server } from '../support/msw/server';
import { http, HttpResponse } from 'msw';
import { renderWithProviders } from '../support/renderWithProviders';

describe('DocumentsPage', () => {
  it('renderiza linhas da fila após carregar', async () => {
    server.use(
      http.get('/api/documents', () =>
        HttpResponse.json([
          createDocumentQueueRow({ filename: 'contrato.pdf', status: 'COMPLETED' }),
        ]),
      ),
    );

    renderWithProviders(<DocumentsPage />);

    await waitFor(() => {
      expect(screen.getByText('contrato.pdf')).toBeInTheDocument();
    });

    expect(screen.getByText('COMPLETED')).toBeInTheDocument();
  });

  it('abre XmlInjectDialog ao clicar em Injetar XML', async () => {
    const user = userEvent.setup();

    server.use(
      http.get('/api/documents', () =>
        HttpResponse.json([createDocumentQueueRow({ status: 'PENDING' })]),
      ),
    );

    renderWithProviders(<DocumentsPage />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /injetar xml/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /injetar xml/i }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Injetar XML', { selector: 'h2' })).toBeInTheDocument();
  });

  it('exibe alerta quando a listagem falha', async () => {
    server.use(
      http.get('/api/documents', () =>
        HttpResponse.json({ error: 'Falha ao listar documentos' }, { status: 500 }),
      ),
    );

    renderWithProviders(<DocumentsPage />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/falha ao listar documentos/i);
    });
  });
});
