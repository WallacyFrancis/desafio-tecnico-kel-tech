'use client';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { VolumeDataPoint } from '@/src/types/dashboard';
import { designTokens } from '@/src/theme/theme';

export interface ProcessingVolumeChartProps {
  title?: string;
  data: VolumeDataPoint[];
  legendLabel: string;
}

/**
 * Gráfico de área da volumetria de processamento (Recharts).
 *
 * @param props.title - Título do card
 * @param props.data - Série temporal
 * @param props.legendLabel - Texto da legenda (ex.: meta diária)
 */
export function ProcessingVolumeChart({
  title = 'Volumetria de Processamento',
  data,
  legendLabel,
}: ProcessingVolumeChartProps) {
  const chartData = data.map((point) => ({
    name: point.label,
    value: point.value,
  }));

  const maxValue = Math.max(...data.map((d) => d.value), 0);
  const yMax = Math.ceil(maxValue / 550) * 550 || 2200;
  const yTicks = Array.from({ length: 5 }, (_, i) => i * (yMax / 4));

  return (
    <Paper
      variant="outlined"
      elevation={0}
      sx={{
        p: 3,
        borderRadius: '16px',
        borderColor: designTokens.borderSubtle,
        bgcolor: designTokens.surface,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          mb: 3,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, color: designTokens.textNeutralDark }}>
          {title}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: designTokens.primary,
            }}
          />
          <Typography variant="body2" sx={{ color: designTokens.textNeutralLight, fontSize: '0.8125rem' }}>
            {legendLabel}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ width: '100%', height: 280, minHeight: 280, minWidth: 0 }}>
        <ResponsiveContainer width="100%" height={280} minWidth={0}>
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={designTokens.primary} stopOpacity={0.25} />
                <stop offset="100%" stopColor={designTokens.primary} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke={designTokens.borderSubtle}
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: designTokens.textNeutralLight, fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              ticks={yTicks}
              tick={{ fill: designTokens.textNeutralLight, fontSize: 12 }}
              width={48}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: `1px solid ${designTokens.borderSubtle}`,
                fontSize: '0.875rem',
              }}
              formatter={(value) => [
                typeof value === 'number' ? value.toLocaleString('pt-BR') : String(value ?? ''),
                'Documentos',
              ]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={designTokens.primary}
              strokeWidth={2}
              fill="url(#volumeGradient)"
              dot={false}
              activeDot={{ r: 5, fill: designTokens.primary }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}
