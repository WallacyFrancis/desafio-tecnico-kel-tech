'use client';

import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useCallback, useRef, useState } from 'react';
import { designTokens } from '@/src/theme/theme';

export interface XmlInjectDialogProps {
  open: boolean;
  documentId: string | null;
  onClose: () => void;
  /** Chamado após enrich bem-sucedido (HTTP 200) para atualizar a fila. */
  onSuccess: () => void;
}

/**
 * Modal para injeção de XML vinculado a um documento via POST /api/enrich.
 *
 * @param props.open - Controla visibilidade do dialog
 * @param props.documentId - UUID do documento alvo
 * @param props.onClose - Fecha o modal
 * @param props.onSuccess - Atualiza listagem após sucesso
 */
export function XmlInjectDialog({
  open,
  documentId,
  onClose,
  onSuccess,
}: XmlInjectDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetState = useCallback(() => {
    setSelectedFile(null);
    setErrorMessage(null);
    setIsSubmitting(false);
  }, []);

  const handleClose = useCallback(() => {
    if (isSubmitting) {
      return;
    }
    resetState();
    onClose();
  }, [isSubmitting, onClose, resetState]);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
    setErrorMessage(null);
    event.target.value = '';
  }, []);

  /**
   * Envia multipart com documentId + arquivo XML para /api/enrich.
   */
  const handleSubmit = useCallback(async () => {
    if (!documentId || !selectedFile) {
      setErrorMessage('Selecione um arquivo XML válido.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const formData = new FormData();
      formData.append('documentId', documentId);
      formData.append('file', selectedFile);

      const response = await fetch('/api/enrich', {
        method: 'POST',
        body: formData,
      });

      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        missingFields?: string[];
      };

      if (!response.ok) {
        const details =
          body.missingFields && body.missingFields.length > 0
            ? ` Campos ausentes: ${body.missingFields.join(', ')}.`
            : '';
        throw new Error((body.error ?? `Falha ao enriquecer (${response.status})`) + details);
      }

      resetState();
      onSuccess();
      onClose();
    } catch (submitError: unknown) {
      const message =
        submitError instanceof Error ? submitError.message : 'Falha ao injetar XML';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }, [documentId, onClose, onSuccess, resetState, selectedFile]);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontWeight: 700,
          color: designTokens.textNeutralDark,
        }}
      >
        Injetar XML
        <IconButton aria-label="Fechar" onClick={handleClose} disabled={isSubmitting}>
          <CloseOutlinedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" sx={{ color: designTokens.textNeutralLight, mb: 2 }}>
          Documento: {documentId ?? '—'}
        </Typography>

        <Box
          sx={{
            border: '2px dashed',
            borderColor: designTokens.borderSubtle,
            borderRadius: '16px',
            p: 3,
            textAlign: 'center',
          }}
        >
          <input
            ref={inputRef}
            type="file"
            hidden
            accept=".xml,application/xml,text/xml"
            onChange={handleFileChange}
            disabled={isSubmitting}
          />

          <Button
            variant="outlined"
            onClick={() => inputRef.current?.click()}
            disabled={isSubmitting}
            sx={{ mb: 1.5 }}
          >
            Selecionar arquivo XML
          </Button>

          {selectedFile && (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                fontFamily: 'var(--font-jetbrains-mono)',
                color: designTokens.textNeutralDark,
              }}
            >
              {selectedFile.name}
            </Typography>
          )}
        </Box>

        {errorMessage && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {errorMessage}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={isSubmitting}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={() => void handleSubmit()}
          disabled={isSubmitting || !selectedFile}
          startIcon={
            isSubmitting ? <CircularProgress size={18} color="inherit" /> : undefined
          }
          sx={{ bgcolor: designTokens.primary }}
        >
          {isSubmitting ? 'Enviando...' : 'Vincular XML'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
