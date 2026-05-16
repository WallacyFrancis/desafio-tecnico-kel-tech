import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import { http, HttpResponse } from 'msw';
import { FileDropZone } from '@/src/ui/FileDropZone/FileDropZone';
import { createFileFromBuffer, FIXTURE_DOCUMENT_ID, PDF_BUFFER } from '../support/fixtures';
import { server } from '../support/msw/server';
import { renderWithProviders } from '../support/renderWithProviders';

describe('FileDropZone', () => {
  it('rejeita arquivo acima do limite configurado', async () => {
    const user = userEvent.setup();
    const onUploadError = jest.fn();
    const largeFile = createFileFromBuffer(
      Buffer.alloc(2 * 1024 * 1024, 0),
      'grande.pdf',
      'application/pdf',
    );

    renderWithProviders(
      <FileDropZone
        zoneLabel="Upload"
        icon={<CloudUploadOutlinedIcon />}
        title="Enviar"
        subtitle="Máx 1MB"
        maxSizeMb={1}
        onUploadError={onUploadError}
      />,
    );

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, largeFile);

    expect(screen.getByText(/excede o limite de 1MB/i)).toBeInTheDocument();
    expect(onUploadError).not.toHaveBeenCalled();
  });

  it('envia multipart para /api/upload e exibe sucesso em 202', async () => {
    const user = userEvent.setup();
    const onUploadAccepted = jest.fn();
    const validFile = createFileFromBuffer(PDF_BUFFER, 'nota.pdf', 'application/pdf');

    renderWithProviders(
      <FileDropZone
        zoneLabel="Upload"
        icon={<CloudUploadOutlinedIcon />}
        title="Enviar"
        subtitle="PDF"
        uploadEndpoint="/api/upload"
        onUploadAccepted={onUploadAccepted}
      />,
    );

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, validFile);

    await waitFor(() => {
      expect(screen.getByText(/processando em background/i)).toBeInTheDocument();
    });

    expect(onUploadAccepted).toHaveBeenCalledWith(FIXTURE_DOCUMENT_ID);
  });

  it('exibe erro quando a API retorna 400', async () => {
    const user = userEvent.setup();

    server.use(
      http.post('/api/upload', () =>
        HttpResponse.json({ error: 'Formato inválido' }, { status: 400 }),
      ),
    );

    const validFile = createFileFromBuffer(PDF_BUFFER, 'nota.pdf', 'application/pdf');

    renderWithProviders(
      <FileDropZone
        zoneLabel="Upload"
        icon={<CloudUploadOutlinedIcon />}
        title="Enviar"
        subtitle="PDF"
        uploadEndpoint="/api/upload"
      />,
    );

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, validFile);

    await waitFor(() => {
      expect(screen.getByText('Formato inválido')).toBeInTheDocument();
    });
  });
});
