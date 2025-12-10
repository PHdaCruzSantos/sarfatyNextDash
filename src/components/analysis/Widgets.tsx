import React from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, AreaChart, Area
} from 'recharts';
import type { Telemetry } from '../../types';

interface WidgetProps {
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

export const ChartWidget: React.FC<WidgetProps & { type: 'line' | 'bar' | 'area' }> = ({ type, title, data = [] }) => {
  const { t } = useTranslation();
  const chartData = data.map(d => ({
    time: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    value: d.value,
    unit: d.unit
  })).reverse();

  const unit = chartData.length > 0 ? chartData[0].unit : '';

  const theme = useTheme();

  const primaryColor = theme.palette.primary.main;
  const secondaryColor = theme.palette.secondary.main;
  const gridColor = theme.palette.divider;

  const renderChart = () => {
    switch (type) {
      case 'line':
        return (
          <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#666' }} tickLine={false} axisLine={false} />
            <YAxis 
              tick={{ fontSize: 11, fill: '#666' }} 
              tickLine={false} 
              axisLine={false}
              label={{ value: unit, angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#666', fontSize: 12 } }} 
            />
            <RechartsTooltip 
              contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 8, border: '1px solid #eee', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              itemStyle={{ color: primaryColor, fontWeight: 'bold' }}
              labelStyle={{ color: '#666', marginBottom: 4 }}
              formatter={(value: number) => [`${value.toFixed(2)} ${unit}`, t('table.value')]}
            />
            <Line type="monotone" dataKey="value" stroke={primaryColor} strokeWidth={3} dot={{ r: 3, fill: primaryColor }} activeDot={{ r: 6, strokeWidth: 0 }} />
          </LineChart>
        );
      case 'bar':
        return (
          <BarChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#666' }} tickLine={false} axisLine={false} />
            <YAxis 
              tick={{ fontSize: 11, fill: '#666' }} 
              tickLine={false} 
              axisLine={false}
              label={{ value: unit, angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#666', fontSize: 12 } }}
            />
            <RechartsTooltip 
              cursor={{ fill: 'rgba(0,0,0,0.03)' }}
              contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 8, border: '1px solid #eee', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              itemStyle={{ color: secondaryColor, fontWeight: 'bold' }}
              labelStyle={{ color: '#666', marginBottom: 4 }}
              formatter={(value: number) => [`${value.toFixed(2)} ${unit}`, t('table.value')]}
            />
            <Bar dataKey="value" fill={secondaryColor} radius={[4, 4, 0, 0]} barSize={20} />
          </BarChart>
        );
      case 'area':
        return (
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#666' }} tickLine={false} axisLine={false} />
            <YAxis 
              tick={{ fontSize: 11, fill: '#666' }} 
              tickLine={false} 
              axisLine={false}
              label={{ value: unit, angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#666', fontSize: 12 } }}
            />
            <RechartsTooltip 
              contentStyle={{ backgroundColor: 'rgba(205, 223, 197, 0.95)', borderRadius: 8, border: '1px solid #eee', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              itemStyle={{ color: primaryColor, fontWeight: 'bold' }}
              labelStyle={{ color: '#666', marginBottom: 4 }}
              formatter={(value: number) => [`${value.toFixed(2)} ${unit}`, t('table.value')]}
            />
            <Area type="monotone" dataKey="value" stroke={primaryColor} strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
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
  const [orderBy, setOrderBy] = useState<keyof Telemetry | 'status'>('timestamp');
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'success';
    }
  };

  const handleRequestSort = (property: keyof Telemetry | 'status') => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      let aValue: any = a[orderBy as keyof Telemetry];
      let bValue: any = b[orderBy as keyof Telemetry];

      if (orderBy === 'status') {
        aValue = getSensorStatus(a.sensor, typeof a.value === 'number' ? a.value : 0);
        bValue = getSensorStatus(b.sensor, typeof b.value === 'number' ? b.value : 0);
      }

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
