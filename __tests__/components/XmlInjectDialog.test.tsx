import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { XmlInjectDialog } from '@/src/components/DocumentsPage/XmlInjectDialog';
import {
  createFileFromBuffer,
  FIXTURE_DOCUMENT_ID,
  VALID_XML_STRING,
} from '../support/fixtures';
import { server } from '../support/msw/server';
import { renderWithProviders } from '../support/renderWithProviders';

describe('XmlInjectDialog', () => {
  it('envia XML válido para /api/enrich e chama onSuccess', async () => {
    const user = userEvent.setup();
    const onSuccess = jest.fn();
    const onClose = jest.fn();
    const xmlFile = createFileFromBuffer(
      Buffer.from(VALID_XML_STRING),
      'enriquecimento.xml',
      'application/xml',
    );

    renderWithProviders(
      <XmlInjectDialog
        open
        documentId={FIXTURE_DOCUMENT_ID}
        onClose={onClose}
        onSuccess={onSuccess}
      />,
    );

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, xmlFile);

    await user.click(screen.getByRole('button', { name: /vincular xml/i }));

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('exibe mensagem de erro quando enrich falha', async () => {
    const user = userEvent.setup();

    server.use(
      http.post('/api/enrich', () =>
        HttpResponse.json(
          { error: 'XML sem campos essenciais', missingFields: ['cliente_id'] },
          { status: 400 },
        ),
      ),
    );

    const xmlFile = createFileFromBuffer(
      Buffer.from(VALID_XML_STRING),
      'enriquecimento.xml',
      'application/xml',
    );

    renderWithProviders(
      <XmlInjectDialog
        open
        documentId={FIXTURE_DOCUMENT_ID}
        onClose={jest.fn()}
        onSuccess={jest.fn()}
      />,
    );

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, xmlFile);
    await user.click(screen.getByRole('button', { name: /vincular xml/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/campos essenciais/i);
      expect(screen.getByRole('alert')).toHaveTextContent(/cliente_id/i);
    });
  });
});
