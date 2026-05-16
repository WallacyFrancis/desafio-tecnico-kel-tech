import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { DashboardPage } from '@/src/components/DashboardPage/DashboardPage';
import { FIXTURE_DASHBOARD_DATA } from '../support/fixtures';
import { server } from '../support/msw/server';
import { renderWithProviders } from '../support/renderWithProviders';

describe('DashboardPage', () => {
  it('exibe skeletons durante o carregamento inicial', async () => {
    server.use(
      http.get('/api/dashboard', async () => {
        await new Promise((resolve) => {
          setTimeout(resolve, 500);
        });
        return HttpResponse.json(FIXTURE_DASHBOARD_DATA);
      }),
    );

    const { container } = renderWithProviders(<DashboardPage />);

    expect(container.querySelector('.MuiSkeleton-root')).toBeInTheDocument();
    expect(screen.queryByText(String(FIXTURE_DASHBOARD_DATA.metrics.totalDocuments))).not.toBeInTheDocument();
  });

  it('renderiza KPIs após carregar dados da API', async () => {
    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByText(String(FIXTURE_DASHBOARD_DATA.metrics.totalDocuments))).toBeInTheDocument();
    });

    expect(screen.getByText('Total de Documentos')).toBeInTheDocument();
    expect(screen.getByText('Sucesso no OCR')).toBeInTheDocument();
  });

  it('exibe alerta de erro quando a API falha', async () => {
    server.use(
      http.get('/api/dashboard', () =>
        HttpResponse.json({ error: 'Falha ao carregar dashboard' }, { status: 500 }),
      ),
    );

    renderWithProviders(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/falha ao carregar dashboard/i);
    });
  });
});
