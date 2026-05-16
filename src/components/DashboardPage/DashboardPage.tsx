'use client';

import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import { motion } from 'framer-motion';
import { DashboardPageHeader } from '@/src/components/DashboardPage/DashboardPageHeader';
import { useDashboardData } from '@/src/hooks/useDashboardData';
import { KpiCard } from '@/src/ui/KpiCard/KpiCard';
import { ProcessingVolumeChart } from '@/src/ui/ProcessingVolumeChart/ProcessingVolumeChart';
import { designTokens } from '@/src/theme/theme';

/**
 * Página principal do dashboard — KPIs e gráfico de volumetria.
 */
export function DashboardPage() {
  const { data, isLoading, error } = useDashboardData('7d');
  const { metrics, volumeSeries, volumeMetaLabel } = data;

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <DashboardPageHeader
        onDateFilterClick={() => {
          // TODO: abrir seletor de período / refetch com novo range
        }}
        onExportClick={() => {
          // TODO: GET /api/dashboard/export
        }}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          {isLoading ? (
            <Skeleton variant="rounded" height={120} sx={{ borderRadius: '16px' }} />
          ) : (
            <KpiCard
              label="Total de Documentos"
              value={metrics.totalDocuments}
              icon={<DescriptionOutlinedIcon sx={{ color: designTokens.primary }} />}
              iconBgColor={`${designTokens.primary}1A`}
              trendBadge={metrics.totalDocumentsTrend}
            />
          )}
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          {isLoading ? (
            <Skeleton variant="rounded" height={120} sx={{ borderRadius: '16px' }} />
          ) : (
            <KpiCard
              label="Sucesso no OCR"
              value={metrics.ocrSuccess}
              icon={
                <CheckCircleOutlineOutlinedIcon sx={{ color: designTokens.statusCompleted }} />
              }
              iconBgColor={`${designTokens.statusCompleted}1A`}
            />
          )}
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          {isLoading ? (
            <Skeleton variant="rounded" height={120} sx={{ borderRadius: '16px' }} />
          ) : (
            <KpiCard
              label="Em Fila / Processando"
              value={metrics.queueProcessing}
              icon={<AccessTimeOutlinedIcon sx={{ color: '#3b82f6' }} />}
              iconBgColor="rgba(59, 130, 246, 0.12)"
              showSpinner
            />
          )}
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          {isLoading ? (
            <Skeleton variant="rounded" height={120} sx={{ borderRadius: '16px' }} />
          ) : (
            <KpiCard
              label="Falhas / Atenção"
              value={metrics.failures}
              icon={<ErrorOutlineOutlinedIcon sx={{ color: designTokens.statusFailed }} />}
              iconBgColor={`${designTokens.statusFailed}1A`}
            />
          )}
        </Grid>
      </Grid>

      {isLoading ? (
        <Skeleton variant="rounded" height={320} sx={{ borderRadius: '16px' }} />
      ) : (
        <ProcessingVolumeChart data={volumeSeries} legendLabel={volumeMetaLabel} />
      )}
    </Box>
  );
}
