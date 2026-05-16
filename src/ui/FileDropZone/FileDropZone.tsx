'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { useCallback, useRef, useState } from 'react';
import { designTokens } from '@/src/theme/theme';

export interface FileDropZoneProps {
  zoneLabel: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  formatBadges?: string[];
  accept?: string;
  multiple?: boolean;
  maxSizeMb?: number;
  onFileSelect?: (file: File | null) => void;
  /** Quando definido, envia o arquivo via POST multipart para o endpoint informado. */
  uploadEndpoint?: string;
  /** Callback após HTTP 202 Accepted (upload assíncrono aceito). */
  onUploadAccepted?: (documentId: string) => void;
  /** Callback em falha de validação ou erro HTTP. */
  onUploadError?: (message: string) => void;
}

/**
 * Zona de arrastar e soltar para upload de arquivos.
 *
 * @param props.zoneLabel - Rótulo exibido acima da área tracejada
 * @param props.icon - Ícone central da zona
 * @param props.title - Texto principal em destaque
 * @param props.subtitle - Texto secundário (formatos, limite, etc.)
 * @param props.formatBadges - Badges de formato no rodapé (ex.: .PDF, .PNG)
 * @param props.accept - Valor do atributo accept do input file
 * @param props.multiple - Permite múltiplos arquivos (default false)
 * @param props.maxSizeMb - Tamanho máximo em MB; rejeita arquivos maiores
 * @param props.onFileSelect - Callback após seleção válida ou limpeza
 * @param props.uploadEndpoint - URL para POST automático (ex.: /api/upload)
 * @param props.onUploadAccepted - Disparado quando o servidor retorna 202
 * @param props.onUploadError - Disparado em erros de upload
 */
export function FileDropZone({
  zoneLabel,
  icon,
  title,
  subtitle,
  formatBadges,
  accept,
  multiple = false,
  maxSizeMb,
  onFileSelect,
  uploadEndpoint,
  onUploadAccepted,
  onUploadError,
}: FileDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  /**
   * Valida tamanho do arquivo quando maxSizeMb está definido.
   */
  const validateFile = useCallback(
    (file: File): boolean => {
      if (maxSizeMb !== undefined) {
        const maxBytes = maxSizeMb * 1024 * 1024;
        if (file.size > maxBytes) {
          setErrorMessage(`Arquivo excede o limite de ${maxSizeMb}MB.`);
          setSuccessMessage(null);
          return false;
        }
      }
      setErrorMessage(null);
      return true;
    },
    [maxSizeMb],
  );

  /**
   * Envia o arquivo para a API quando uploadEndpoint está configurado.
   * HTTP 202 Accepted indica que o job OCR foi enfileirado em background.
   */
  const uploadFile = useCallback(
    async (file: File) => {
      if (!uploadEndpoint) {
        return;
      }

      setIsUploading(true);
      setSuccessMessage(null);
      setErrorMessage(null);

      try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(uploadEndpoint, {
          method: 'POST',
          body: formData,
        });

        const body = (await response.json().catch(() => ({}))) as {
          documentId?: string;
          error?: string;
        };

        // 202 Accepted: arquivo aceito; processamento OCR continua em background
        if (response.status === 202 && body.documentId) {
          setSuccessMessage('Arquivo aceito! Processando em background...');
          onUploadAccepted?.(body.documentId);
          return;
        }

        const errorText = body.error ?? `Falha no upload (${response.status})`;
        setErrorMessage(errorText);
        onUploadError?.(errorText);
      } catch {
        const fallback = 'Não foi possível enviar o arquivo. Tente novamente.';
        setErrorMessage(fallback);
        onUploadError?.(fallback);
      } finally {
        setIsUploading(false);
      }
    },
    [uploadEndpoint, onUploadAccepted, onUploadError],
  );

  /**
   * Processa arquivo(s) selecionado(s) via input, clique ou drop.
   */
  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) {
        return;
      }
      const file = files[0];
      if (!validateFile(file)) {
        onFileSelect?.(null);
        return;
      }
      setSelectedFileName(file.name);
      setSuccessMessage(null);
      onFileSelect?.(file);

      if (uploadEndpoint) {
        await uploadFile(file);
      }
    },
    [onFileSelect, uploadEndpoint, uploadFile, validateFile],
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      event.stopPropagation();
      setIsDragging(false);
      void handleFiles(event.dataTransfer.files);
    },
    [handleFiles],
  );

  const handleClick = useCallback(() => {
    if (!isUploading) {
      inputRef.current?.click();
    }
  }, [isUploading]);

  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      void handleFiles(event.target.files);
      event.target.value = '';
    },
    [handleFiles],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleClick();
      }
    },
    [handleClick],
  );

  return (
    <Box>
      <Typography
        variant="body2"
        sx={{
          fontWeight: 600,
          color: designTokens.textNeutralDark,
          mb: 1.5,
        }}
      >
        {zoneLabel}
      </Typography>

      <Box
        role="button"
        tabIndex={0}
        aria-label={title}
        aria-busy={isUploading}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        sx={{
          border: '2px dashed',
          borderColor: isDragging ? designTokens.primary : designTokens.textNeutralLight,
          borderRadius: '24px',
          bgcolor: isDragging ? `${designTokens.primary}0D` : designTokens.surface,
          p: { xs: 3, md: 4 },
          minHeight: 280,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          cursor: isUploading ? 'wait' : 'pointer',
          opacity: isUploading ? 0.85 : 1,
          transition: 'border-color 0.2s ease, background-color 0.2s ease',
          '&:hover': {
            borderColor: designTokens.primary,
            bgcolor: `${designTokens.primary}08`,
          },
        }}
      >
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={accept}
          multiple={multiple}
          disabled={isUploading}
          onChange={handleInputChange}
        />

        {isUploading && (
          <CircularProgress
            size={32}
            sx={{ color: designTokens.primary, mb: 2 }}
            aria-label="Enviando arquivo"
          />
        )}

        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '12px',
            bgcolor: '#f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2,
            color: designTokens.textNeutralLight,
          }}
        >
          {icon}
        </Box>

        <Typography
          variant="body1"
          sx={{
            fontWeight: 700,
            color: designTokens.textNeutralDark,
            mb: 0.75,
          }}
        >
          {title}
        </Typography>

        <Typography variant="body2" sx={{ color: designTokens.textNeutralLight, mb: 1 }}>
          {subtitle}
        </Typography>

        {selectedFileName && (
          <Chip
            label={selectedFileName}
            size="small"
            sx={{
              mt: 1,
              mb: 1,
              maxWidth: '100%',
              fontFamily: 'var(--font-jetbrains-mono)',
              fontSize: '11px',
              bgcolor: `${designTokens.primary}14`,
              color: designTokens.primary,
              border: `1px solid ${designTokens.primary}33`,
            }}
          />
        )}

        {successMessage && (
          <Alert severity="success" sx={{ mt: 1, width: '100%', textAlign: 'left' }}>
            {successMessage}
          </Alert>
        )}

        {errorMessage && (
          <Typography variant="caption" sx={{ color: designTokens.statusFailed, mt: 0.5 }}>
            {errorMessage}
          </Typography>
        )}

        {formatBadges && formatBadges.length > 0 && (
          <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
            {formatBadges.map((badge) => (
              <Typography
                key={badge}
                variant="caption"
                component="span"
                sx={{
                  px: 1.25,
                  py: 0.5,
                  borderRadius: '6px',
                  bgcolor: '#f1f5f9',
                  color: designTokens.textNeutralLight,
                  border: `1px solid ${designTokens.borderSubtle}`,
                }}
              >
                {badge}
              </Typography>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
