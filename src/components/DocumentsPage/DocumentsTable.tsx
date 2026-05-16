'use client';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { PatternTag } from '@/src/ui/PatternTag/PatternTag';
import { StatusChip } from '@/src/ui/StatusChip/StatusChip';
import { designTokens } from '@/src/theme/theme';
import type { DocumentQueueRow, ExtractedPatterns } from '@/src/types/document';
import { DocumentFileCell } from '@/src/components/DocumentsPage/DocumentFileCell';
import { DocumentsTableActionsCell } from '@/src/components/DocumentsPage/DocumentsTableActionsCell';
import { ExtractedPreviewCell } from '@/src/components/DocumentsPage/ExtractedPreviewCell';
import { XmlLinkCell } from '@/src/components/DocumentsPage/XmlLinkCell';

export interface DocumentsTableProps {
  rows: DocumentQueueRow[];
  onOpenDocument?: (documentId: string) => void;
  onInjectXml?: (documentId: string) => void;
}

const HEADER_CELL_SX = {
  fontFamily: 'var(--font-jetbrains-mono)',
  fontSize: '10px',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: designTokens.textNeutralLight,
  borderBottom: `1px solid ${designTokens.borderSubtle}`,
  py: 2,
  whiteSpace: 'nowrap',
} as const;

/**
 * Converte padrões extraídos em lista de tags para exibição.
 *
 * @param patterns - Objeto JSONB de padrões
 */
function buildPatternTags(patterns: ExtractedPatterns): React.ReactNode[] {
  const tags: React.ReactNode[] = [];

  patterns.dates?.forEach((date) => {
    tags.push(<PatternTag key={`date-${date}`} type="date" label={date} />);
  });
  patterns.amounts?.forEach((amount) => {
    tags.push(<PatternTag key={`amount-${amount}`} type="amount" label={amount} />);
  });
  patterns.cpfs?.forEach((cpf) => {
    tags.push(<PatternTag key={`cpf-${cpf}`} type="cpf" label="CPF" />);
  });
  patterns.properties?.forEach((prop) => {
    tags.push(<PatternTag key={`prop-${prop}`} type="property" label={prop} />);
  });

  return tags;
}

/**
 * Tabela da fila de documentos com colunas do design system.
 *
 * @param props.rows - Linhas filtradas da fila
 * @param props.onOpenDocument - Callback ao abrir detalhe
 * @param props.onInjectXml - Callback ao injetar XML
 */
export function DocumentsTable({ rows, onOpenDocument, onInjectXml }: DocumentsTableProps) {
  return (
    <Paper
      variant="outlined"
      elevation={0}
      sx={{
        borderRadius: '16px',
        borderColor: designTokens.borderSubtle,
        bgcolor: designTokens.surface,
        overflow: 'hidden',
      }}
    >
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: 960 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={HEADER_CELL_SX}>ID / Arquivo</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Status</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Extraído (Preview)</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Padrões Identificados</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Vínculo XML</TableCell>
              <TableCell sx={{ ...HEADER_CELL_SX, width: 72 }} align="right">
                Ações
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" sx={{ color: designTokens.textNeutralLight }}>
                    Nenhum documento encontrado para a busca atual.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => {
                const patternTags = buildPatternTags(row.extractedPatterns);

                return (
                  <TableRow
                    key={row.id}
                    hover
                    sx={{
                      '&:hover': {
                        bgcolor: `${designTokens.backgroundBase}80`,
                      },
                      '& td': {
                        borderBottom: `1px solid ${designTokens.borderSubtle}`,
                        py: 2,
                      },
                    }}
                  >
                    <TableCell>
                      <DocumentFileCell filename={row.filename} displayId={row.displayId} />
                    </TableCell>
                    <TableCell>
                      <StatusChip status={row.status} />
                    </TableCell>
                    <TableCell>
                      <ExtractedPreviewCell rawText={row.rawText} status={row.status} />
                    </TableCell>
                    <TableCell>
                      {patternTags.length > 0 ? (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                          {patternTags}
                        </Box>
                      ) : (
                        <Typography
                          variant="body2"
                          sx={{ color: designTokens.textNeutralLight, fontSize: '0.75rem' }}
                        >
                          Nenhum padrão
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <XmlLinkCell
                        xmlImportedAt={row.xmlImportedAt}
                        onInjectClick={() => onInjectXml?.(row.id)}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <DocumentsTableActionsCell
                        documentId={row.id}
                        onOpenClick={onOpenDocument}
                      />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
