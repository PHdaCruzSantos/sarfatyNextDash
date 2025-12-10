import React from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, AreaChart, Area
} from 'recharts';
import type { Telemetry } from '../../types';

export interface WidgetProps {
  data?: Telemetry[];
  title?: string;
  type?: string;
}

import type { SensorStatus } from '../../utils/machineUtils';
import { useTranslation } from 'react-i18next';

export const KpiWidget: React.FC<{ label: string; value: string | number; unit?: string; status?: SensorStatus; timestamp?: string }> = ({ label, value, unit, status = 'normal', timestamp }) => {
  let color = 'text.primary';
  let borderColor = 'success.main';
  let bgColor = 'rgba(46, 125, 50, 0.05)';

  if (status === 'critical') {
    color = 'error.main';
    borderColor = 'error.main';
    bgColor = 'rgba(211, 47, 47, 0.05)';
  } else if (status === 'warning') {
    color = 'warning.main';
    borderColor = 'warning.main';
    bgColor = 'rgba(237, 108, 2, 0.05)';
  } else if (status === 'info') {
    color = 'info.main';
    borderColor = 'info.main';
    bgColor = 'rgba(2, 136, 209, 0.05)';
  }

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'space-between', 
      height: '100%',
      borderLeft: 6,
      borderColor: borderColor,
      bgcolor: bgColor,
      pl: 2,
      py: 1
    }}>
      <Box>
        <Typography variant="subtitle2" color="text.secondary"  sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {label}
        </Typography>
        <Typography variant="h4" sx={{ color: color, fontWeight: 'bold', mt: 1 }}>
          {value} <Typography component="span" variant="h6" color="text.secondary">{unit}</Typography>
        </Typography>
      </Box>
      
      {timestamp && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          {new Date(timestamp).toLocaleString()}
        </Typography>
      )}
    </Box>
  );
};

export const TimeSeriesWidget: React.FC<WidgetProps & { type: 'line' | 'bar' | 'area' }> = ({ type, title, data = [] }) => {
  const { t } = useTranslation();
  const theme = useTheme();

  interface ChartPoint {
    time: string;
    formattedTime: string;
    unit: string;
    [key: string]: string | number;
  }
  
  const pivotedData = useMemo(() => {
    const groupedByTime: Record<number, ChartPoint> = {};
    const machines = new Set<string>();

    data.forEach(d => {
      const timeKey = new Date(d.timestamp).getTime();
      const machineKey = d.machineName || 'default';
      machines.add(machineKey);

      if (!groupedByTime[timeKey]) {
        groupedByTime[timeKey] = {
          time: d.timestamp,
          formattedTime: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          unit: d.unit,
          [`value_${machineKey}`]: d.value
        };
      } else {
        groupedByTime[timeKey][`value_${machineKey}`] = d.value;
      }
    });

    return {
      data: Object.values(groupedByTime).sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()),
      machines: Array.from(machines),
      unit: data.length > 0 ? data[0].unit : ''
    };
  }, [data]);

  const { data: chartData, machines, unit } = pivotedData;
  const isMultiMachine = machines.length > 1 && machines[0] !== 'default';

  const getMachineColor = (index: number) => {
    const colors = [
      theme.palette.primary.main,
      theme.palette.secondary.main,
      theme.palette.error.main,
      theme.palette.info.main,
      theme.palette.success.main,
      theme.palette.warning.main,
    ];
    return colors[index % colors.length];
  };

  const gridColor = theme.palette.divider;

  const renderChart = () => {
    switch (type) {
      case 'line':
        return (
          <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey="formattedTime" tick={{ fontSize: 11, fill: '#666' }} tickLine={false} axisLine={false} />
            <YAxis 
              tick={{ fontSize: 11, fill: '#666' }} 
              tickLine={false} 
              axisLine={false}
              label={{ value: unit, angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#666', fontSize: 12 } }} 
            />
            <RechartsTooltip 
              contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 8, border: '1px solid #eee', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              labelStyle={{ color: '#666', marginBottom: 4 }}
              formatter={(value: number, name: string) => {
                 const machineName = name.replace('value_', '');
                 const label = machineName === 'default' ? t('table.value') : machineName;
                 return [`${value.toFixed(2)} ${unit}`, label];
              }}
            />
            {machines.map((machine, index) => (
              <Line 
                key={machine}
                type="monotone" 
                dataKey={`value_${machine}`} 
                stroke={getMachineColor(index)} 
                strokeWidth={isMultiMachine ? 2 : 3} 
                dot={!isMultiMachine ? { r: 3, fill: getMachineColor(index) } : false} 
                activeDot={{ r: 6, strokeWidth: 0 }} 
                name={machine}
              />
            ))}
          </LineChart>
        );
      case 'bar':
        return (
          <BarChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey="formattedTime" tick={{ fontSize: 11, fill: '#666' }} tickLine={false} axisLine={false} />
            <YAxis 
              tick={{ fontSize: 11, fill: '#666' }} 
              tickLine={false} 
              axisLine={false}
              label={{ value: unit, angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#666', fontSize: 12 } }}
            />
            <RechartsTooltip 
               contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 8, border: '1px solid #eee', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
               labelStyle={{ color: '#666', marginBottom: 4 }}
               formatter={(value: number, name: string) => {
                 const machineName = name.replace('value_', '');
                 const label = machineName === 'default' ? t('table.value') : machineName;
                 return [`${value.toFixed(2)} ${unit}`, label];
               }}
            />
            {machines.map((machine, index) => (
              <Bar 
                key={machine}
                dataKey={`value_${machine}`} 
                fill={getMachineColor(index)} 
                radius={[4, 4, 0, 0]} 
                barSize={isMultiMachine ? 10 : 20} 
                name={machine}
              />
            ))}
          </BarChart>
        );
      case 'area':
        return (
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
             <defs>
              {machines.map((machine, index) => (
                <linearGradient key={machine} id={`colorValue_${machine}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={getMachineColor(index)} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={getMachineColor(index)} stopOpacity={0}/>
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey="formattedTime" tick={{ fontSize: 11, fill: '#666' }} tickLine={false} axisLine={false} />
            <YAxis 
              tick={{ fontSize: 11, fill: '#666' }} 
              tickLine={false} 
              axisLine={false}
              label={{ value: unit, angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#666', fontSize: 12 } }}
            />
            <RechartsTooltip 
              contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 8, border: '1px solid #eee', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              labelStyle={{ color: '#666', marginBottom: 4 }}
              formatter={(value: number, name: string) => {
                 const machineName = name.replace('value_', '');
                 const label = machineName === 'default' ? t('table.value') : machineName;
                 return [`${value.toFixed(2)} ${unit}`, label];
              }}
            />
             {machines.map((machine, index) => (
              <Area 
                key={machine}
                type="monotone" 
                dataKey={`value_${machine}`} 
                stroke={getMachineColor(index)} 
                strokeWidth={2} 
                fillOpacity={1} 
                fill={`url(#colorValue_${machine})`} 
                name={machine}
              />
            ))}
          </AreaChart>
        );
      default:
        return null;
    }
  };

  return (
    <Box sx={{ width: '100%', height: '100%', p: 1, display: 'flex', flexDirection: 'column' }}>
      {title && <Typography variant="subtitle2" color="text.secondary" gutterBottom align="center" fontWeight="medium">{title}</Typography>}
      <Box sx={{ flexGrow: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          {renderChart() || <Box />}
        </ResponsiveContainer>
      </Box>
    </Box>
  );
};



import { useState, useMemo } from 'react';
import { getSensorStatus } from '../../utils/machineUtils';
import { Chip, TableSortLabel } from '@mui/material';

type Order = 'asc' | 'desc';

export const TableWidget: React.FC<WidgetProps> = ({ data = [] }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [order, setOrder] = useState<Order>('desc');
  const [orderBy, setOrderBy] = useState<keyof Telemetry | 'status' | 'machineName'>('timestamp');
  
  const hasMultipleMachines = useMemo(() => {
    const machines = new Set(data.map(d => d.machineName));
    return machines.size > 1;
  }, [data]);
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'success';
    }
  };

  const handleRequestSort = (property: keyof Telemetry | 'status' | 'machineName') => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      let aValue: string | number | undefined = a[orderBy as keyof Telemetry];
      let bValue: string | number | undefined = b[orderBy as keyof Telemetry];
      
      if (orderBy === 'status') {
        aValue = getSensorStatus(a.sensor, typeof a.value === 'number' ? a.value : 0);
        bValue = getSensorStatus(b.sensor, typeof b.value === 'number' ? b.value : 0);
      } else if (orderBy === 'machineName') {
         aValue = a.machineName || '';
         bValue = b.machineName || '';
      }

      if (aValue === undefined) aValue = '';
      if (bValue === undefined) bValue = '';

      if (bValue < aValue) {
        return order === 'asc' ? 1 : -1;
      }
      if (bValue > aValue) {
        return order === 'asc' ? -1 : 1;
      }
      return 0;
    });
  }, [data, order, orderBy]);

  return (
    <TableContainer sx={{ height: '100%', '&::-webkit-scrollbar': { width: 6, height: 6 }, '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(0,0,0,0.2)', borderRadius: 3 } }}>
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            <TableCell 
              sortDirection={orderBy === 'timestamp' ? order : false}
              sx={{ bgcolor: theme.palette.primary.main, color: theme.palette.primary.contrastText, fontWeight: 'bold' }}
            >
              <TableSortLabel
                active={orderBy === 'timestamp'}
                direction={orderBy === 'timestamp' ? order : 'asc'}
                onClick={() => handleRequestSort('timestamp')}
                sx={{ 
                  '&.MuiTableSortLabel-root': { color: 'inherit' },
                  '&.MuiTableSortLabel-root:hover': { color: 'inherit' },
                  '&.Mui-active': { color: 'inherit' },
                  '& .MuiTableSortLabel-icon': { color: 'inherit !important' }
                }}
              >
                {t('table.history.date')}
              </TableSortLabel>
            </TableCell>
            {hasMultipleMachines && (
              <TableCell 
                sortDirection={orderBy === 'machineName' ? order : false}
                sx={{ bgcolor: theme.palette.primary.main, color: theme.palette.primary.contrastText, fontWeight: 'bold' }}
              >
                 <TableSortLabel
                  active={orderBy === 'machineName'}
                  direction={orderBy === 'machineName' ? order : 'asc'}
                  onClick={() => handleRequestSort('machineName')}
                  sx={{ 
                    '&.MuiTableSortLabel-root': { color: 'inherit' },
                  '&.MuiTableSortLabel-root:hover': { color: 'inherit' },
                    '&.Mui-active': { color: 'inherit' },
                    '& .MuiTableSortLabel-icon': { color: 'inherit !important' }
                  }}
                >
                  {t('analysis.machine')}
                </TableSortLabel>
              </TableCell>
            )}
            <TableCell 
              sortDirection={orderBy === 'value' ? order : false}
              sx={{ bgcolor: theme.palette.primary.main, color: theme.palette.primary.contrastText, fontWeight: 'bold' }}
            >
              <TableSortLabel
                active={orderBy === 'value'}
                direction={orderBy === 'value' ? order : 'asc'}
                onClick={() => handleRequestSort('value')}
                sx={{ 
                  '&.MuiTableSortLabel-root': { color: 'inherit' },
                  '&.MuiTableSortLabel-root:hover': { color: 'inherit' },
                  '&.Mui-active': { color: 'inherit' },
                  '& .MuiTableSortLabel-icon': { color: 'inherit !important' }
                }}
              >
                {t('table.history.value')}
              </TableSortLabel>
            </TableCell>
            <TableCell 
              sortDirection={orderBy === 'status' ? order : false}
              sx={{ bgcolor: theme.palette.primary.main, color: theme.palette.primary.contrastText, fontWeight: 'bold' }}
            >
              <TableSortLabel
                active={orderBy === 'status'}
                direction={orderBy === 'status' ? order : 'asc'}
                onClick={() => handleRequestSort('status')}
                sx={{ 
                  '&.MuiTableSortLabel-root': { color: 'inherit' },
                  '&.MuiTableSortLabel-root:hover': { color: 'inherit' },
                  '&.Mui-active': { color: 'inherit' },
                  '& .MuiTableSortLabel-icon': { color: 'inherit !important' }
                }}
              >
                {t('table.history.status')}
              </TableSortLabel>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedData.map((row, index) => {
            const status = getSensorStatus(row.sensor, typeof row.value === 'number' ? row.value : 0);
            return (
              <TableRow 
                key={index} 
                hover
                sx={{ '&:nth-of-type(even)': { bgcolor: theme.palette.action.hover } }}
              >
                <TableCell>{new Date(row.timestamp).toLocaleString()}</TableCell>
                {hasMultipleMachines && (
                  <TableCell>
                    <Chip label={row.machineName} size="small" variant="outlined" />
                  </TableCell>
                )}
                <TableCell>
                  {typeof row.value === 'number' ? row.value.toFixed(2) : row.value} {row.unit}
                </TableCell>
                <TableCell>
                  <Chip 
                    label={t(`status.${status}`)} 
                    color={getStatusColor(status)} 
                    size="small" 
                    variant="outlined"
                    sx={{ fontWeight: 'bold', height: 24 }}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
