import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  List, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText, 
  Collapse, 
  Divider,
  Drawer,
  IconButton
} from '@mui/material';
import ScatterPlotIcon from '@mui/icons-material/ScatterPlot';
import HeatPumpIcon from '@mui/icons-material/HeatPump';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import BarChartIcon from '@mui/icons-material/BarChart';
import TableChartIcon from '@mui/icons-material/TableChart';
import SpeedIcon from '@mui/icons-material/Speed';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import VibrationIcon from '@mui/icons-material/Vibration';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import BoltIcon from '@mui/icons-material/Bolt';
import GridOnIcon from '@mui/icons-material/GridOn';
import RadarIcon from '@mui/icons-material/Radar';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import { useTranslation } from 'react-i18next';

export type WidgetType = 
  | 'kpi-temp' | 'kpi-vib' | 'kpi-energy' | 'kpi-humidity'
  | 'chart-line-temp' | 'chart-bar-vib' | 'chart-area-energy'
  | 'table-history' | 'table-temp' | 'table-vib' | 'table-energy'
  | 'table-matrix' | 'chart-radar' | 'kpi-delta'
  | 'table-heatmap' | 'chart-bar-comparison' | 'chart-bubble';

export interface WidgetDefinition {
  type: WidgetType;
  title: string;
  category: 'KPI' | 'Chart' | 'Table';
  mode: 'single' | 'multi' | 'both';
  icon: React.ReactNode;
  defaultW: number;
  defaultH: number;
  description: string;
}

export const AVAILABLE_WIDGETS: WidgetDefinition[] = [
  // KPIs
  { type: 'kpi-temp', title: 'temperature', category: 'KPI', mode: 'both', icon: <ThermostatIcon />, defaultW: 3, defaultH: 2, description: 'Real-time temperature reading' },
  { type: 'kpi-vib', title: 'vibration', category: 'KPI', mode: 'both', icon: <VibrationIcon />, defaultW: 3, defaultH: 2, description: 'Real-time vibration reading' },
  { type: 'kpi-energy', title: 'energy', category: 'KPI', mode: 'both', icon: <BoltIcon />, defaultW: 3, defaultH: 2, description: 'Real-time energy consumption' },
  { type: 'kpi-humidity', title: 'humidity', category: 'KPI', mode: 'both', icon: <WaterDropIcon />, defaultW: 3, defaultH: 2, description: 'Real-time humidity reading' },
  { type: 'kpi-delta', title: 'deltaAnalysis', category: 'KPI', mode: 'multi', icon: <CompareArrowsIcon />, defaultW: 3, defaultH: 2, description: 'Max difference between machines' },
  
  // Charts
  { type: 'chart-line-temp', title: 'tempTrend', category: 'Chart', mode: 'single', icon: <ShowChartIcon />, defaultW: 6, defaultH: 4, description: 'Line chart of temperature over time' },
  { type: 'chart-bar-vib', title: 'vibAnalysis', category: 'Chart', mode: 'multi', icon: <BarChartIcon />, defaultW: 6, defaultH: 4, description: 'Bar chart of vibration levels' },
  { type: 'chart-area-energy', title: 'energyProfile', category: 'Chart', mode: 'single', icon: <ShowChartIcon />, defaultW: 6, defaultH: 4, description: 'Area chart of energy usage' },
  { type: 'chart-radar', title: 'radarComparison', category: 'Chart', mode: 'multi', icon: <RadarIcon />, defaultW: 6, defaultH: 6, description: 'Multi-metric comparison radar' },
  { type: 'chart-bar-comparison', title: 'groupedComparison', category: 'Chart', mode: 'multi', icon: <BarChartIcon />, defaultW: 6, defaultH: 4, description: 'Side-by-side metric comparison' },
  { type: 'chart-bubble', title: 'bubbleAnalysis', category: 'Chart', mode: 'multi', icon: <ScatterPlotIcon />, defaultW: 6, defaultH: 6, description: 'Multi-dimensional outlier analysis' },
  
  // Tables
  { type: 'table-history', title: 'telemetryLog', category: 'Table', mode: 'single', icon: <TableChartIcon />, defaultW: 6, defaultH: 6, description: 'Detailed log of all sensor readings' },
  { type: 'table-temp', title: 'tempTable', category: 'Table', mode: 'single', icon: <TableChartIcon />, defaultW: 6, defaultH: 6, description: 'Log of temperature readings' },
  { type: 'table-vib', title: 'vibTable', category: 'Table', mode: 'single', icon: <TableChartIcon />, defaultW: 6, defaultH: 6, description: 'Log of vibration readings' },
  { type: 'table-energy', title: 'energyTable', category: 'Table', mode: 'single', icon: <TableChartIcon />, defaultW: 6, defaultH: 6, description: 'Log of energy readings' },
  { type: 'table-matrix', title: 'matrixView', category: 'Table', mode: 'multi', icon: <GridOnIcon />, defaultW: 12, defaultH: 4, description: 'Side-by-side machine comparison' },
];

interface WidgetSelectorProps {
  onAddWidget: (widget: WidgetDefinition) => void;
  open: boolean;
  onClose: () => void;
  selectionCount?: number;
  analysisMode: 'single' | 'multi';
}

export const WidgetSelector: React.FC<WidgetSelectorProps> = ({ onAddWidget, open, onClose, analysisMode }) => {
  const { t } = useTranslation();
  
  const [openKPI, setOpenKPI] = useState(true);
  const [openChart, setOpenChart] = useState(true);
  const [openTable, setOpenTable] = useState(true);

  const handleAdd = (widget: WidgetDefinition) => {
    onAddWidget(widget);
  };

  const getFilteredWidgets = (category: 'KPI' | 'Chart' | 'Table') => {
    return AVAILABLE_WIDGETS.filter(w => 
      w.category === category && 
      (w.mode === analysisMode || w.mode === 'both')
    );
  };

  const renderWidgetList = (category: 'KPI' | 'Chart' | 'Table', isOpen: boolean, toggleOpen: () => void) => {
    const widgets = getFilteredWidgets(category);
    if (widgets.length === 0) return null;

    return (
      <>
        <ListItemButton onClick={toggleOpen}>
          <ListItemIcon>
            {category === 'KPI' ? <SpeedIcon /> : category === 'Chart' ? <ShowChartIcon /> : <TableChartIcon />}
          </ListItemIcon>
          <ListItemText primary={t(`analysis.widgets.${category.toLowerCase()}s`)} />
          {isOpen ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={isOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {widgets.map((widget) => (
              <ListItemButton key={widget.type} sx={{ pl: 4 }} onClick={() => handleAdd(widget)}>
                <ListItemIcon sx={{ minWidth: 36 }}>{widget.icon}</ListItemIcon>
                <ListItemText 
                  primary={t(`analysis.widgets.${widget.title}`)} 
                  secondary={widget.description} 
                  secondaryTypographyProps={{ fontSize: '0.75rem' }} 
                />
                <AddIcon fontSize="small" color="action" />
              </ListItemButton>
            ))}
          </List>
        </Collapse>
        <Divider sx={{ my: 1 }} />
      </>
    );
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: 340, p: 2 } }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" fontWeight="bold">{t('analysis.addWidget')}</Typography>
        <IconButton onClick={onClose}><CloseIcon /></IconButton>
      </Box>
      
      <Box sx={{ mb: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
        <Typography variant="subtitle2" color="primary" gutterBottom>
           {analysisMode === 'single' ? t('analysis.modes.individual') : t('analysis.modes.comparative')}
        </Typography>
        <Typography variant="caption" color="text.secondary">
            {analysisMode === 'single' 
            ? t('analysis.selector.standardDesc')
            : t('analysis.selector.comparisonDesc')}
        </Typography>
      </Box>

      <List component="nav">
        {renderWidgetList('KPI', openKPI, () => setOpenKPI(!openKPI))}
        {renderWidgetList('Chart', openChart, () => setOpenChart(!openChart))}
        {renderWidgetList('Table', openTable, () => setOpenTable(!openTable))}
      </List>
    </Drawer>
  );
};
