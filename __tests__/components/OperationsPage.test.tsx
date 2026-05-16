import { screen } from '@testing-library/react';
import { OperationsPage } from '@/src/components/OperationsPage/OperationsPage';
import { renderWithProviders } from '../support/renderWithProviders';

describe('OperationsPage', () => {
  it('renderiza duas zonas de upload com labels corretos', () => {
    renderWithProviders(<OperationsPage />);

    expect(screen.getByText('Documento Core (PDF/PNG)')).toBeInTheDocument();
    expect(screen.getByText('Enriquecimento (Remessa XML)')).toBeInTheDocument();
    expect(screen.getByText('Arraste ou clique para upload')).toBeInTheDocument();
    expect(screen.getByText(/Vincule o XML na fila/i)).toBeInTheDocument();
  });
});
