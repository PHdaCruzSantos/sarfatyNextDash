
import React, { useMemo } from 'react';
import { 
  Box, 
  Typography, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  useTheme 
} from '@mui/material';
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell
} from 'recharts';
import { useTranslation } from 'react-i18next';
import type { Telemetry, Machine } from '../../types';
import { getSensorStatus } from '../../utils/machineUtils';


export interface ComparisonWidgetProps {
  machines: Machine[];
  telemetryData: (Telemetry & { machineName?: string })[];
  title?: string;
  type?: string;
}

const getLatestValue = (machineId: string, sensor: string, data: (Telemetry & { machineName?: string })[]) => {
  const readings = data
    .filter(d => d.machineId === machineId && d.sensor === sensor)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  return readings.length > 0 ? readings[0].value : null;
};

// --- Heatmap Table Widget ---
export const MachineHeatmapTable: React.FC<ComparisonWidgetProps> = ({ machines, telemetryData }) => {
  const { t } = useTranslation();
  const theme = useTheme();

  const metrics = ['temperature', 'vibration', 'energy', 'humidity']; 

  const getCellBorderColor = (status: string) => {
    switch (status) {
      case 'critical': return theme.palette.error.main;
      case 'warning': return theme.palette.warning.main;
      case 'normal': return theme.palette.success.light; 
      default: return theme.palette.divider;
    }
  };

  return (
    <TableContainer component={Paper} elevation={0} sx={{ height: '100%', maxHeight: 400, border: `1px solid ${theme.palette.divider}`, overflow: 'auto' }}>
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold', bgcolor: theme.palette.background.default, borderBottom: `1px solid ${theme.palette.divider}` }}>
              {t('analysis.metric')}
            </TableCell>
            {machines.map(m => (
              <TableCell key={m.id} align="center" sx={{ fontWeight: 'bold', bgcolor: theme.palette.background.default, color: theme.palette.text.primary, borderBottom: `2px solid ${theme.palette.divider}`, borderLeft: `1px solid ${theme.palette.divider}` }}>
                {m.name}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {metrics.map(metric => (
            <TableRow key={metric} hover>
              <TableCell component="th" scope="row" sx={{ textTransform: 'capitalize', fontWeight: 600, position: 'sticky', left: 0, bgcolor: 'background.paper', borderRight: `2px solid ${theme.palette.divider}` }}>
                {t(`analysis.widgets.${metric}`)}
              </TableCell>
              {machines.map(m => {
                const val = getLatestValue(m.id, metric, telemetryData);
                const status = val !== null ? getSensorStatus(metric, val) : 'unknown';
                const borderColor = val !== null ? getCellBorderColor(status) : theme.palette.divider;
                const isAlarm = status === 'critical' || status === 'warning';
                
                return (
                  <TableCell key={m.id} align="center" sx={{ 
                      position: 'relative',
                      border: `2px solid ${borderColor}`,
                      bgcolor: isAlarm ? 'rgba(0,0,0,0.02)' : 'transparent',
                      transition: 'all 0.3s',
                      borderRadius: 1, 
                      p: 1
                  }}>
                    {val !== null ? (
                      <Typography variant="body2" sx={{ fontWeight: isAlarm ? 'bold' : 'regular', color: isAlarm ? borderColor : 'text.primary' }}>
                         {val.toFixed(1)}
                      </Typography>
                    ) : (
                      <Typography variant="caption" color="text.disabled">N/A</Typography>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

// --- Comparison Bar Chart Widget ---
export const ComparisonBarChart: React.FC<ComparisonWidgetProps> = ({ machines, telemetryData }) => {
  const theme = useTheme();
  const { t } = useTranslation();

  const data = useMemo(() => {
    const metrics = ['temperature', 'vibration', 'energy'];
    return metrics.map(metric => {
       const point: any = { name: t(`analysis.widgets.${metric}`) };
       machines.forEach(m => {
          const val = getLatestValue(m.id, metric, telemetryData);
          point[m.name] = val || 0;
       });
       return point;
    });
  }, [machines, telemetryData, t]);

  const colors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.info.main,
    theme.palette.warning.main,
    theme.palette.success.main,
    theme.palette.error.main, 
  ];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip cursor={{fill: theme.palette.action.hover}} />
        <Legend />
        {machines.map((m, i) => (
          <Bar key={m.id} dataKey={m.name} fill={colors[i % colors.length]} radius={[4, 4, 0, 0]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
};

// --- Multi-Metric Bubble Chart ---
export const MultiMetricBubbleChart: React.FC<ComparisonWidgetProps> = ({ machines, telemetryData }) => {
  const theme = useTheme();
  
  const colors = [
     theme.palette.primary.main,
     theme.palette.secondary.main,
     theme.palette.info.main,
     theme.palette.warning.main,
     theme.palette.success.main,
     theme.palette.error.main, 
  ];

  const data = useMemo(() => {
     return machines.map((m, i) => {
        const temp = getLatestValue(m.id, 'temperature', telemetryData) || 0;
        const vib = getLatestValue(m.id, 'vibration', telemetryData) || 0;
        const energy = getLatestValue(m.id, 'energy', telemetryData) || 0; // Size
        
        return {
           name: m.name,
           data: [{ x: temp, y: vib, z: energy, name: m.name }],
           color: colors[i % colors.length]
        };
     });
  }, [machines, telemetryData]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
        <CartesianGrid />
        <XAxis type="number" dataKey="x" name="Temperature" unit="°C" />
        <YAxis type="number" dataKey="y" name="Vibration" unit="mm/s" />
        <ZAxis type="number" dataKey="z" range={[60, 400]} name="Energy" unit="kWh" />
        <Tooltip cursor={{ strokeDasharray: '3 3' }} />
        <Legend />
        {data.map((entry, index) => (
           <Scatter key={entry.name} name={entry.name} data={entry.data} fill={entry.color} />
        ))}
      </ScatterChart>
    </ResponsiveContainer>
  );
};

export const MachineMatrixTable: React.FC<ComparisonWidgetProps> = MachineHeatmapTable;


export const MachineRadarChart: React.FC<ComparisonWidgetProps> = ({ machines, telemetryData }) => {
  const theme = useTheme();
  const { t } = useTranslation();

  const limits: Record<string, number> = {
     temperature: 100, // °C
     vibration: 10,    // mm/s
     energy: 500       // kWh
  };
  
  const radarData = useMemo(() => {
    const metrics = ['temperature', 'vibration', 'energy'];
    
    
    return metrics.map(metric => {
      const point: any = { subject: t(`analysis.widgets.${metric}`) };
      machines.forEach(m => {
          const val = getLatestValue(m.id, metric, telemetryData);
          const normalized = val ? Math.min((val / limits[metric]) * 100, 100) : 0;
          point[m.name] = normalized;
          point[`${m.name}_original`] = val; 
      });
      return point;
    });
  }, [machines, telemetryData, t]);

  const colors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.error.main,
    theme.palette.success.main,
    theme.palette.warning.main,
  ];

  const renderTooltip = ({ active, payload, label }: any) => {
     if (active && payload && payload.length) {
       return (
         <Box sx={{ bgcolor: 'background.paper', p: 1.5, border: '1px solid #ccc', borderRadius: 1, boxShadow: 1 }}>
           <Typography variant="subtitle2" gutterBottom>{label}</Typography>
           {payload.map((p: any, i: number) => {
              const machineName = p.name;
              const originalVal = p.payload[`${machineName}_original`];
              return (
                 <Typography key={i} variant="body2" sx={{ color: p.color }}>
                    {machineName}: <b>{originalVal?.toFixed(1) || 'N/A'}</b>
                 </Typography>
              );
           })}
         </Box>
       );
     }
     return null;
  };

  return (
    <Box sx={{ width: '100%', height: '100%', p: 1 }}>
       <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
          <PolarGrid />
          <PolarAngleAxis dataKey="subject" />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          {machines.map((m, i) => (
             <Radar
               key={m.id}
               name={m.name}
               dataKey={m.name}
               stroke={colors[i % colors.length]}
               fill={colors[i % colors.length]}
               fillOpacity={0.3}
             />
          ))}
          <Legend />
          <Tooltip content={renderTooltip} />
        </RadarChart>
      </ResponsiveContainer>
    </Box>
  );
};

export const DeltaKpiWidget: React.FC<ComparisonWidgetProps> = ({ machines, telemetryData }) => {
  const { t } = useTranslation();
  const theme = useTheme();

  const deltaInfo = useMemo(() => {
    let maxDelta = 0;
    let worstMetric = '';
    let bestMachine = '';
    let worstMachine = '';

    ['temperature', 'vibration', 'energy'].forEach(metric => {
       let minCHECK = Number.MAX_VALUE;
       let maxCHECK = Number.MIN_VALUE;
       let minMachine = '';
       let maxMachine = '';

       machines.forEach(m => {
          const val = getLatestValue(m.id, metric, telemetryData);
          if (val !== null) {
             if (val < minCHECK) { minCHECK = val; minMachine = m.name; }
             if (val > maxCHECK) { maxCHECK = val; maxMachine = m.name; }
          }
       });

       if (maxCHECK > Number.MIN_VALUE && minCHECK < Number.MAX_VALUE) {
          const delta = maxCHECK - minCHECK;
          if (delta > maxDelta) {
             maxDelta = delta;
             worstMetric = metric;
             bestMachine = minMachine; 
             worstMachine = maxMachine;
          }
       }
    });

    return { maxDelta, worstMetric, bestMachine, worstMachine };
  }, [machines, telemetryData]);

  if (!deltaInfo.worstMetric) return <Box sx={{ p: 2 }}>{t('analysis.noData')}</Box>;

  return (
    <Box sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
       <Typography variant="overline" color="text.secondary">
          {t('analysis.widgets.maxDiff')}
       </Typography>
       <Typography variant="h3" fontWeight="bold" color="primary">
          {deltaInfo.maxDelta.toFixed(1)}
       </Typography>
       <Typography variant="body2" color="text.secondary" gutterBottom>
          {t(`analysis.widgets.${deltaInfo.worstMetric}`)}
       </Typography>
       
       <Box sx={{ mt: 2, p: 1, bgcolor: theme.palette.action.hover, borderRadius: 1 }}>
          <Typography variant="caption" display="block">
             Best: <b>{deltaInfo.bestMachine}</b>
          </Typography>
          <Typography variant="caption" display="block" color="error.main">
             Worst: <b>{deltaInfo.worstMachine}</b>
          </Typography>
       </Box>
    </Box>
  );
};
export const MultiKpiWidget: React.FC<ComparisonWidgetProps & { metric: string, unit: string }> = ({ machines, telemetryData, metric, unit }) => {
  const theme = useTheme();
  
  return (
    <Box sx={{ height: '100%', overflow: 'auto', p: 1 }}>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Machine</TableCell>
              <TableCell align="right">Value ({unit})</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {machines.map(m => {
              const val = getLatestValue(m.id, metric, telemetryData);
              const status = val !== null ? getSensorStatus(metric, val) : 'normal';
              let color = theme.palette.text.primary;
              if (status === 'critical') color = theme.palette.error.main;
              if (status === 'warning') color = theme.palette.warning.main;

              return (
                <TableRow key={m.id}>
                  <TableCell component="th" scope="row">
                    <Typography variant="body2" sx={{ fontWeight: 'medium' }}>{m.name}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ color: color, fontWeight: 'bold' }}>
                      {val !== null ? val.toFixed(1) : 'N/A'}
                    </Typography>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
