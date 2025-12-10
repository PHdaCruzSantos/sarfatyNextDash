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
import { useTranslation } from 'react-i18next';

export type WidgetType = 
  | 'kpi-temp' | 'kpi-vib' | 'kpi-energy' | 'kpi-humidity'
  | 'chart-line-temp' | 'chart-bar-vib' | 'chart-area-energy'
  | 'table-history' | 'table-temp' | 'table-vib' | 'table-energy';

export interface WidgetDefinition {
  type: WidgetType;
  title: string;
  category: 'KPI' | 'Chart' | 'Table';
  icon: React.ReactNode;
  defaultW: number;
  defaultH: number;
  description: string;
}

export const AVAILABLE_WIDGETS: WidgetDefinition[] = [
  // KPIs
  { type: 'kpi-temp', title: 'temperature', category: 'KPI', icon: <ThermostatIcon />, defaultW: 3, defaultH: 2, description: 'Real-time temperature reading' },
  { type: 'kpi-vib', title: 'vibration', category: 'KPI', icon: <VibrationIcon />, defaultW: 3, defaultH: 2, description: 'Real-time vibration reading' },
  { type: 'kpi-energy', title: 'energy', category: 'KPI', icon: <BoltIcon />, defaultW: 3, defaultH: 2, description: 'Real-time energy consumption' },
  { type: 'kpi-humidity', title: 'humidity', category: 'KPI', icon: <WaterDropIcon />, defaultW: 3, defaultH: 2, description: 'Real-time humidity reading' },
  
  // Charts
  { type: 'chart-line-temp', title: 'tempTrend', category: 'Chart', icon: <ShowChartIcon />, defaultW: 6, defaultH: 4, description: 'Line chart of temperature over time' },
  { type: 'chart-bar-vib', title: 'vibAnalysis', category: 'Chart', icon: <BarChartIcon />, defaultW: 6, defaultH: 4, description: 'Bar chart of vibration levels' },
  { type: 'chart-area-energy', title: 'energyProfile', category: 'Chart', icon: <ShowChartIcon />, defaultW: 6, defaultH: 4, description: 'Area chart of energy usage' },
  
  // Tables
  { type: 'table-history', title: 'telemetryLog', category: 'Table', icon: <TableChartIcon />, defaultW: 6, defaultH: 6, description: 'Detailed log of all sensor readings' },
  { type: 'table-temp', title: 'tempTable', category: 'Table', icon: <TableChartIcon />, defaultW: 6, defaultH: 6, description: 'Log of temperature readings' },
  { type: 'table-vib', title: 'vibTable', category: 'Table', icon: <TableChartIcon />, defaultW: 6, defaultH: 6, description: 'Log of vibration readings' },
  { type: 'table-energy', title: 'energyTable', category: 'Table', icon: <TableChartIcon />, defaultW: 6, defaultH: 6, description: 'Log of energy readings' },
];

interface WidgetSelectorProps {
  onAddWidget: (widget: WidgetDefinition) => void;
  open: boolean;
  onClose: () => void;
}

export const WidgetSelector: React.FC<WidgetSelectorProps> = ({ onAddWidget, open, onClose }) => {
  const { t } = useTranslation();
  const [openKPI, setOpenKPI] = useState(true);
  const [openChart, setOpenChart] = useState(true);
  const [openTable, setOpenTable] = useState(true);

  const handleAdd = (widget: WidgetDefinition) => {
    onAddWidget(widget);
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: 320, p: 2 } }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" fontWeight="bold">{t('analysis.addWidget')}</Typography>
        <IconButton onClick={onClose}><CloseIcon /></IconButton>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Select a widget to add to your analysis board.
      </Typography>

      <List component="nav">
        {/* KPIs */}
        <ListItemButton onClick={() => setOpenKPI(!openKPI)}>
          <ListItemIcon><SpeedIcon /></ListItemIcon>
          <ListItemText primary={t('analysis.widgets.kpi')} />
          {openKPI ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={openKPI} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {AVAILABLE_WIDGETS.filter(w => w.category === 'KPI').map((widget) => (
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

        {/* Charts */}
        <ListItemButton onClick={() => setOpenChart(!openChart)}>
          <ListItemIcon><ShowChartIcon /></ListItemIcon>
          <ListItemText primary={t('analysis.widgets.charts')} />
          {openChart ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={openChart} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {AVAILABLE_WIDGETS.filter(w => w.category === 'Chart').map((widget) => (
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

        {/* Tables */}
        <ListItemButton onClick={() => setOpenTable(!openTable)}>
          <ListItemIcon><TableChartIcon /></ListItemIcon>
          <ListItemText primary={t('analysis.widgets.tables')} />
          {openTable ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={openTable} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {AVAILABLE_WIDGETS.filter(w => w.category === 'Table').map((widget) => (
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
      </List>
    </Drawer>
  );
};
