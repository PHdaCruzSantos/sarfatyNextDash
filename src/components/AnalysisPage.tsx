import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Grid, Box, Typography, Button, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import RGL, { WidthProvider } from 'react-grid-layout';
import type { Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { useTranslation } from 'react-i18next';
import { LocationFilter } from './LocationFilter';
import { WidgetCard } from './analysis/WidgetCard';
import { KpiWidget, ChartWidget, TableWidget } from './analysis/Widgets';
import { WidgetSelector } from './analysis/WidgetSelector';
import type { WidgetDefinition, WidgetType } from './analysis/WidgetSelector';
import { TimeRangeFilter } from './analysis/TimeRangeFilter';
import type { TimeRange } from './analysis/TimeRangeFilter';
import iotDataRaw from '../db/iot_data.json';
import type { IotData } from '../types';
import { enrichMachineData, getSensorStatus } from '../utils/machineUtils';
import AddIcon from '@mui/icons-material/Add';

const ReactGridLayout = WidthProvider(RGL);
const iotData = iotDataRaw as IotData;

// Shift data to be current
const shiftDataToNow = (telemetry: typeof iotData.telemetry) => {
  if (telemetry.length === 0) return telemetry;
  
  const maxTime = Math.max(...telemetry.map(t => new Date(t.timestamp).getTime()));
  const now = new Date().getTime();
  const offset = now - maxTime;

  return telemetry.map(t => ({
    ...t,
    timestamp: new Date(new Date(t.timestamp).getTime() + offset).toISOString()
  }));
};

const currentTelemetry = shiftDataToNow(iotData.telemetry);
const enrichedMachines = enrichMachineData(iotData.machines, currentTelemetry);

interface WidgetItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type: WidgetType;
  title: string;
}

export const AnalysisPage: React.FC = () => {
  const { t } = useTranslation();
  const { machineId } = useParams<{ machineId: string }>();
  const navigate = useNavigate();
  
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [selectedMachineId, setSelectedMachineId] = useState<string>(machineId || '');
  const [layout, setLayout] = useState<Layout[]>([]);
  const [widgets, setWidgets] = useState<WidgetItem[]>([]);
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('all');

  // Initialize with some default widgets if a machine is selected
  useEffect(() => {
    if (selectedMachineId && widgets.length === 0) {
      const initialWidgets: WidgetItem[] = [
        { i: 'kpi-temp-1', x: 0, y: 0, w: 3, h: 2, type: 'kpi-temp', title: 'temperature' },
        { i: 'kpi-vib-1', x: 3, y: 0, w: 3, h: 2, type: 'kpi-vib', title: 'vibration' },
        { i: 'chart-temp-1', x: 0, y: 2, w: 6, h: 4, type: 'chart-line-temp', title: 'tempTrend' },
        { i: 'table-history-1', x: 6, y: 0, w: 6, h: 6, type: 'table-history', title: 'telemetryLog' },
      ];
      setWidgets(initialWidgets);
      setLayout(initialWidgets);
    }
  }, [selectedMachineId]);

  // Update selected machine if URL changes
  useEffect(() => {
    if (machineId) {
      setSelectedMachineId(machineId);
      const machine = enrichedMachines.find(m => m.id === machineId);
      if (machine) {
        setSelectedLocationId(machine.locationId);
      }
    }
  }, [machineId]);

  const handleLocationChange = (locationId: string) => {
    setSelectedLocationId(locationId);
    setSelectedMachineId(''); // Reset machine when location changes
  };

  const handleMachineChange = (event: any) => {
    const newMachineId = event.target.value;
    setSelectedMachineId(newMachineId);
    navigate(`/analysis/${newMachineId}`);
  };

  const onLayoutChange = (newLayout: Layout[]) => {
    setLayout(newLayout);
    // Sync widgets state with new layout to ensure persistence
    setWidgets(prevWidgets => prevWidgets.map(w => {
      const layoutItem = newLayout.find(l => l.i === w.i);
      if (layoutItem) {
        return { ...w, x: layoutItem.x, y: layoutItem.y, w: layoutItem.w, h: layoutItem.h };
      }
      return w;
    }));
  };

  const handleAddWidget = (widgetDef: WidgetDefinition) => {
    const newId = `${widgetDef.type}-${Date.now()}`;
    const newItem: WidgetItem = {
      i: newId,
      x: (widgets.length * widgetDef.defaultW) % 12,
      y: Infinity, // puts it at the bottom
      w: widgetDef.defaultW,
      h: widgetDef.defaultH,
      type: widgetDef.type,
      title: widgetDef.title
    };
    setWidgets([...widgets, newItem]);
    setIsSelectorOpen(false);
  };

  const removeWidget = (i: string) => {
    setWidgets(widgets.filter(w => w.i !== i));
  };

  const filteredMachines = selectedLocationId
    ? enrichedMachines.filter(m => m.locationId === selectedLocationId)
    : enrichedMachines;

  const selectedMachine = enrichedMachines.find(m => m.id === selectedMachineId);

  // Filter telemetry history based on time range
  const getFilteredHistory = () => {
    if (!selectedMachine) return [];
    
    const now = new Date();
    const cutoff = new Date();

    switch (timeRange) {
      case '24h': cutoff.setHours(now.getHours() - 24); break;
      case '7d': cutoff.setDate(now.getDate() - 7); break;
      case '30d': cutoff.setDate(now.getDate() - 30); break;
      case 'all': return selectedMachine.telemetryHistory;
    }

    return selectedMachine.telemetryHistory.filter(t => new Date(t.timestamp) >= cutoff);
  };

  const filteredHistory = getFilteredHistory();

  const renderWidgetContent = (widget: WidgetItem) => {
    if (!selectedMachine) return <Typography>{t('analysis.selectMachinePrompt')}</Typography>;

    // Filter history for specific sensor types
    const tempHistory = filteredHistory.filter(t => t.sensor === 'temperature');
    const vibHistory = filteredHistory.filter(t => t.sensor === 'vibration');
    const energyHistory = filteredHistory.filter(t => t.sensor === 'energy');
    
    // Get latest value from filtered history or fallback to machine's last telemetry
    const getLatestTelemetry = (sensorType: string) => {
      const history = filteredHistory.filter(t => t.sensor === sensorType);
      if (history.length > 0) {
        const latest = history[0];
        const val = latest.value;
        return {
          value: typeof val === 'number' ? val.toFixed(1) : val,
          timestamp: latest.timestamp
        };
      }
      return { value: 'N/A', timestamp: undefined };
    };

    const getStatus = (sensorType: string, val: string | number) => {
       if (val === 'N/A') return 'normal';
       return getSensorStatus(sensorType, parseFloat(val as string));
    };

    const renderKpi = (type: string, labelKey: string, unit: string) => {
      const { value, timestamp } = getLatestTelemetry(type);
      const status = getStatus(type, value);
      return (
        <KpiWidget 
          label={t(labelKey)} 
          value={value} 
          unit={unit} 
          status={status} 
          timestamp={timestamp}
        />
      );
    };

    switch (widget.type) {
      case 'kpi-temp':
        return renderKpi('temperature', 'analysis.widgets.temperature', '°C');
      case 'kpi-vib':
        return renderKpi('vibration', 'analysis.widgets.vibration', 'mm/s');
      case 'kpi-energy':
        return renderKpi('energy', 'analysis.widgets.energy', 'kWh');
      case 'kpi-humidity':
        return renderKpi('humidity', 'analysis.widgets.humidity', '%');
      
      case 'chart-line-temp':
        return <ChartWidget type="line" title={t('analysis.widgets.tempTrend')} data={tempHistory} />;
      case 'chart-bar-vib':
        return <ChartWidget type="bar" title={t('analysis.widgets.vibAnalysis')} data={vibHistory} />;
      case 'chart-area-energy':
        return <ChartWidget type="area" title={t('analysis.widgets.energyProfile')} data={energyHistory} />;
      
      case 'table-history':
        return <TableWidget data={filteredHistory} />;
      case 'table-temp':
        return <TableWidget data={tempHistory} />;
      case 'table-vib':
        return <TableWidget data={vibHistory} />;
      case 'table-energy':
        return <TableWidget data={energyHistory} />;
      default:
        return <Typography color="error">Unknown Widget</Typography>;
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
            {t('analysis.title')}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            {t('analysis.subtitle')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TimeRangeFilter value={timeRange} onChange={setTimeRange} />
            <Button 
              variant="contained" 
              startIcon={<AddIcon />} 
              onClick={() => setIsSelectorOpen(true)}
              disabled={!selectedMachineId}
            >
              {t('analysis.addWidget')}
            </Button>
          </Box>
          {selectedMachine && (
            <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
              {timeRange === 'all' 
                ? t('analysis.showingAllData') 
                : t('analysis.showingDataFrom', { 
                    date: (() => {
                      const now = new Date();
                      const cutoff = new Date();
                      switch (timeRange) {
                        case '24h': cutoff.setHours(now.getHours() - 24); break;
                        case '7d': cutoff.setDate(now.getDate() - 7); break;
                        case '30d': cutoff.setDate(now.getDate() - 30); break;
                      }
                      return cutoff.toLocaleString();
                    })() 
                  })
              }
            </Typography>
          )}
        </Box>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <LocationFilter 
            locations={iotData.locations}
            selectedLocationId={selectedLocationId}
            onLocationChange={handleLocationChange}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <FormControl fullWidth size="small">
            <InputLabel>{t('analysis.machine')}</InputLabel>
            <Select
              value={selectedMachineId}
              label={t('analysis.machine')}
              onChange={handleMachineChange}
              disabled={!selectedLocationId && filteredMachines.length > 100} 
            >
              {filteredMachines.map((machine) => (
                <MenuItem key={machine.id} value={machine.id}>
                  {machine.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {selectedMachine ? (
        <ReactGridLayout
          className="layout"
          layout={layout}
          cols={12}
          rowHeight={100}
          width={1200} // This should be responsive
          onLayoutChange={onLayoutChange}
          draggableHandle=".MuiCardHeader-root"
        >
          {widgets.map((widget) => (
            <div key={widget.i} data-grid={widget}>
              <WidgetCard 
                title={t(`analysis.widgets.${widget.title}`)} 
                onRemove={() => removeWidget(widget.i)}
              >
                {renderWidgetContent(widget)}
              </WidgetCard>
            </div>
          ))}
        </ReactGridLayout>
      ) : (
        <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'background.paper', borderRadius: 2 }}>
          <Typography variant="h6" color="text.secondary">
            {t('analysis.selectMachinePrompt')}
          </Typography>
        </Box>
      )}

      <WidgetSelector 
        open={isSelectorOpen} 
        onClose={() => setIsSelectorOpen(false)} 
        onAddWidget={handleAddWidget} 
      />
    </Container>
  );
};
