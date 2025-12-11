import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Box, Typography, Button, MenuItem, Select, FormControl, Tabs, Tab, Chip, Paper, Divider } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import { WidthProvider, Responsive } from 'react-grid-layout';
import type { Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { useTranslation } from 'react-i18next';
import { LocationFilter } from './LocationFilter';
import { WidgetCard } from './analysis/WidgetCard';
import { WidgetSelector } from './analysis/WidgetSelector';
import type {  WidgetDefinition } from './analysis/WidgetSelector';
import { KpiWidget, TimeSeriesWidget, TableWidget } from './analysis/Widgets';
import { MachineMatrixTable, MachineRadarChart, DeltaKpiWidget, ComparisonBarChart, MultiMetricBubbleChart, MultiKpiWidget } from './analysis/ComparisonWidgets';
import type { WidgetType } from './analysis/WidgetSelector';
import { TimeRangeFilter } from './analysis/TimeRangeFilter';
import type { TimeRange } from './analysis/TimeRangeFilter';
import iotDataRaw from '../db/iot_data.json';
import type { IotData } from '../types';
import { enrichMachineData, getSensorStatus } from '../utils/machineUtils';
import AddIcon from '@mui/icons-material/Add';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { InputAdornment } from '@mui/material';
import { generateCsvContent, downloadCsv } from '../utils/exportUtils';
import { generatePdfReport } from '../utils/reportUtils';

const ResponsiveGridLayout = WidthProvider(Responsive);
const iotData = iotDataRaw as IotData;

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

type AnalysisMode = 'single' | 'multi';

export const AnalysisPage: React.FC = () => {
  const { t } = useTranslation();
  const { machineId } = useParams<{ machineId: string }>();
  const navigate = useNavigate();
  
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>('single');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [selectedMachineIds, setSelectedMachineIds] = useState<string[]>(machineId ? [machineId] : []);
  const [layout, setLayout] = useState<Layout[]>([]);
  const [widgets, setWidgets] = useState<WidgetItem[]>([]);
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('all');

  useEffect(() => {
    if (selectedMachineIds.length > 0 && widgets.length === 0) {
      if (analysisMode === 'single') {
        const initialWidgets: WidgetItem[] = [
          { i: 'kpi-temp-1', x: 0, y: 0, w: 3, h: 2, type: 'kpi-temp', title: 'temperature' },
          { i: 'kpi-vib-1', x: 3, y: 0, w: 3, h: 2, type: 'kpi-vib', title: 'vibration' },
          { i: 'chart-temp-1', x: 0, y: 2, w: 6, h: 4, type: 'chart-line-temp', title: 'tempTrend' },
          { i: 'table-history-1', x: 6, y: 0, w: 6, h: 6, type: 'table-history', title: 'telemetryLog' },
        ];
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setWidgets(initialWidgets);
        setLayout(initialWidgets); // Initial layout
      } else {
         const initialWidgets: WidgetItem[] = [
           { i: 'table-matrix-1', x: 0, y: 0, w: 12, h: 4, type: 'table-matrix', title: 'machineMatrix' },
           { i: 'chart-radar-1', x: 0, y: 6, w: 6, h: 5, type: 'chart-radar', title: 'performanceRadar' },
         ];
          // eslint-disable-next-line react-hooks/set-state-in-effect
         setWidgets(initialWidgets);
         setLayout(initialWidgets);
      }
    }
  }, [selectedMachineIds, widgets.length, analysisMode]);

  useEffect(() => {
    if (machineId) {
      if (!selectedMachineIds.includes(machineId)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedMachineIds([machineId]);
      }
      const machine = enrichedMachines.find(m => m.id === machineId);
      if (machine) {
        setSelectedLocationId(machine.locationId);
      }
      setAnalysisMode('single');
    }
  }, [machineId, selectedMachineIds]);

  const handleLocationChange = (locationId: string) => {
    setSelectedLocationId(locationId);
    setSelectedMachineIds([]); 
  };

  const handleMachineChange = (event: SelectChangeEvent<string[]>) => {
    const {
      target: { value },
    } = event;
    const newSelectedIds = typeof value === 'string' ? value.split(',') : value;
    
    if (analysisMode === 'single' && newSelectedIds.length > 1) {
       const lastSelected = newSelectedIds[newSelectedIds.length - 1];
       setSelectedMachineIds([lastSelected]);
       navigate(`/analysis/${lastSelected}`);
    } else {
      setSelectedMachineIds(newSelectedIds);
       if (analysisMode === 'single' && newSelectedIds.length === 1) {
        navigate(`/analysis/${newSelectedIds[0]}`);
      } else {
        navigate(`/analysis`);
      }
    }
  };

  const handleModeChange = (_event: React.SyntheticEvent, newValue: AnalysisMode) => {
    setAnalysisMode(newValue);
    if (newValue === 'single' && selectedMachineIds.length > 1) {
       setSelectedMachineIds([selectedMachineIds[0]]);
    }
    setWidgets([]);
  };

  const onLayoutChange = (newLayout: Layout[]) => {
    setLayout(newLayout);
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

  const selectedMachines = enrichedMachines.filter(m => selectedMachineIds.includes(m.id));

  const getFilteredHistory = () => {
    if (selectedMachines.length === 0) return [];
    
    const now = new Date();
    const cutoff = new Date();

    switch (timeRange) {
      case '24h': cutoff.setHours(now.getHours() - 24); break;
      case '7d': cutoff.setDate(now.getDate() - 7); break;
      case '30d': cutoff.setDate(now.getDate() - 30); break;
    }

    return selectedMachines.flatMap(m => 
      m.telemetryHistory
        .filter(t => timeRange === 'all' || new Date(t.timestamp) >= cutoff)
        .map(t => ({ ...t, machineName: m.name }))
    ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  const filteredHistory = getFilteredHistory();

  const handleExport = () => {
    const activeSensors = new Set<string>();
    widgets.forEach(w => {
      const type = w.type.toLowerCase();
      const title = w.title.toLowerCase();
      
      if (title.includes('temp') || type.includes('temp')) activeSensors.add('temperature');
      if (title.includes('vib') || type.includes('vib')) activeSensors.add('vibration');
      if (title.includes('energy') || type.includes('energy')) activeSensors.add('energy');
      if (title.includes('humidity') || type.includes('humidity')) activeSensors.add('humidity');
      
      if (['table-matrix', 'chart-radar', 'chart-bar-comparison', 'chart-bubble', 'kpi-delta'].includes(w.type)) {
         activeSensors.add('temperature');
         activeSensors.add('vibration');
         activeSensors.add('energy');
      }
    });

    if (widgets.some(w => w.type === 'table-history')) {
        activeSensors.add('temperature');
        activeSensors.add('vibration');
        activeSensors.add('energy');
        activeSensors.add('humidity');
    }

    const exportData = filteredHistory.filter(d => activeSensors.has(d.sensor));
    const csvContent = generateCsvContent(exportData, selectedMachines);
    const filename = `analysis_export_${new Date().toISOString().split('T')[0]}.csv`;
    downloadCsv(csvContent, filename);
  };

  const handlePdfExport = async () => {
    await generatePdfReport('Dash Analysis Report', layout, selectedMachines);
  };

  const getStatus = (sensorType: string, val: string | number) => {
    if (val === 'N/A') return 'normal';
    return getSensorStatus(sensorType, typeof val === 'string' ? parseFloat(val) : val);
  };

  const renderWidgetContent = (widget: WidgetItem) => {
    if (selectedMachines.length === 0) return <Typography>{t('analysis.selectMachinePrompt')}</Typography>;
    
    const getLatestTelemetry = (sensorType: string) => {
      const latestReadings = selectedMachines.map(m => {
        const history = m.telemetryHistory.filter(t => t.sensor === sensorType);
        return history.length > 0 ? history[0] : null;
      }).filter(Boolean);

      if (latestReadings.length === 0) return { value: 'N/A', timestamp: undefined };

      const sum = latestReadings.reduce((acc, curr) => acc + (curr?.value || 0), 0);
      const avg = sum / latestReadings.length;
      
      const latestTimestamp = latestReadings.sort((a, b) => new Date(b!.timestamp).getTime() - new Date(a!.timestamp).getTime())[0]?.timestamp;

      return {
        value: avg.toFixed(1),
        timestamp: latestTimestamp
      };
    };
    
    let latestTelemetry: any = {};
    
    if (widget.type.includes('temp')) {
      latestTelemetry = getLatestTelemetry('temperature');
    } else if (widget.type.includes('vib')) {
      latestTelemetry = getLatestTelemetry('vibration');
    } else if (widget.type.includes('energy')) {
      latestTelemetry = getLatestTelemetry('energy');
    } else if (widget.type.includes('humidity')) {
      latestTelemetry = getLatestTelemetry('humidity');
    }

    const comparisonProps = {
       machines: selectedMachines,
       telemetryData: filteredHistory
    };

    switch (widget.type) {
      case 'table-matrix':
      case 'table-heatmap':
        return <MachineMatrixTable {...comparisonProps} />;
      case 'chart-radar':
        return <MachineRadarChart {...comparisonProps} />;
      case 'chart-bar-comparison':
        return <ComparisonBarChart {...comparisonProps} />;
      case 'chart-bubble':
        return <MultiMetricBubbleChart {...comparisonProps} />;
      case 'kpi-delta':
        return <DeltaKpiWidget {...comparisonProps} />;
      
      case 'kpi-temp':
        if (selectedMachines.length > 1) return <MultiKpiWidget {...comparisonProps} metric="temperature" unit="°C" />;
        return <KpiWidget label={t('analysis.widgets.temperature')} value={latestTelemetry?.value} unit="°C" status={getStatus('temperature', latestTelemetry?.value)} timestamp={latestTelemetry?.timestamp} />;
      case 'kpi-vib':
        if (selectedMachines.length > 1) return <MultiKpiWidget {...comparisonProps} metric="vibration" unit="mm/s" />;
        return <KpiWidget label={t('analysis.widgets.vibration')} value={latestTelemetry?.value} unit="mm/s" status={getStatus('vibration', latestTelemetry?.value)} timestamp={latestTelemetry?.timestamp} />;
      case 'kpi-energy':
        if (selectedMachines.length > 1) return <MultiKpiWidget {...comparisonProps} metric="energy" unit="kWh" />;
        return <KpiWidget label={t('analysis.widgets.energy')} value={latestTelemetry?.value} unit="kWh" status={getStatus('energy', latestTelemetry?.value)} timestamp={latestTelemetry?.timestamp} />;
      case 'kpi-humidity':
        if (selectedMachines.length > 1) return <MultiKpiWidget {...comparisonProps} metric="humidity" unit="%" />;
        return <KpiWidget label={t('analysis.widgets.humidity')} value={latestTelemetry?.value} unit="%" status={getStatus('humidity', latestTelemetry?.value)} timestamp={latestTelemetry?.timestamp} />;
      
      case 'chart-line-temp':
        {
          const chartData = filteredHistory.filter(h => h.sensor === 'temperature');
          return <TimeSeriesWidget type="line" title={t('analysis.widgets.tempTrend')} data={chartData} />;
        }
      case 'chart-bar-vib':
        {
          const chartData = filteredHistory.filter(h => h.sensor === 'vibration');
          return <TimeSeriesWidget type="bar" title={t('analysis.widgets.vibAnalysis')} data={chartData} />;
        }
      case 'chart-area-energy':
        {
          const chartData = filteredHistory.filter(h => h.sensor === 'energy');
          return <TimeSeriesWidget type="area" title={t('analysis.widgets.energyProfile')} data={chartData} />;
        }
      
      case 'table-history':
        return <TableWidget data={filteredHistory} />;
      case 'table-temp':
        return <TableWidget data={filteredHistory.filter(h => h.sensor === 'temperature')} />;
      case 'table-vib':
        return <TableWidget data={filteredHistory.filter(h => h.sensor === 'vibration')} />;
      case 'table-energy':
        return <TableWidget data={filteredHistory.filter(h => h.sensor === 'energy')} />;
      default:
        return <div>Unknown Widget Function</div>;
    }
  };

  const handleDragStop = (layout: Layout[]) => {
     onLayoutChange(layout);
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4, height: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column' }}>
       <Paper sx={{ p: 2, mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-around', borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 2, md: 0 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: { xs: '100%', md: 'auto' }, justifyContent: { xs: 'center', md: 'flex-start' } }}>
             <Typography variant="h5" fontWeight="bold" color="primary.main">{t('analysis.title')}</Typography>
              <Divider orientation="vertical" flexItem variant="middle" />
              <Tabs 
                value={analysisMode} 
                onChange={handleModeChange} 
                aria-label="analysis mode tabs"
                variant="scrollable"
                scrollButtons="auto"
                sx={{ '& .MuiTab-root': { fontWeight: 'bold' } }}
              >
                <Tab icon={<DashboardIcon />} iconPosition="start" label={t('analysis.modes.individual')} value="single" />
                <Tab icon={<CompareArrowsIcon />} iconPosition="start" label={t('analysis.modes.comparative')} value="multi" />
              </Tabs>
          </Box>
             <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexDirection: 'column', gap: '2px', width: { xs: '100%', md: 'auto' }, alignItems: { xs: 'center', md: 'flex-end' } }}>
             <TimeRangeFilter value={timeRange} onChange={setTimeRange} />
             {(selectedMachines.length > 0 || timeRange !== 'all') && (
               <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic', display: 'flex', alignItems: 'center' }}>
                    {t('analysis.timeFilterInfo')}
                    <Box component="span" sx={{ mx: 1 }}>•</Box>
                    {t('analysis.showingDataFrom', { 
                        date: (() => {
                          const now = new Date();
                          const cutoff = new Date();
                          switch (timeRange) {
                            case '24h': cutoff.setHours(now.getHours() - 24); break;
                            case '7d': cutoff.setDate(now.getDate() - 7); break;
                            case '30d': cutoff.setDate(now.getDate() - 30); break;
                            default: return t('analysis.start');
                          }
                          return cutoff.toLocaleString();
                        })() 
                      })}
                  </Typography>
             )}
             </Box>
          
          
       </Paper>

 
      <WidgetSelector 
        open={isSelectorOpen} 
        onClose={() => setIsSelectorOpen(false)} 
        onAddWidget={handleAddWidget} 
        selectionCount={selectedMachines.length}
        analysisMode={analysisMode}
      />

      <Paper elevation={0} sx={{ 
        mb: 4, 
        p: 2, 
        borderRadius: 2, 
        bgcolor: 'background.paper', 
        border: '1px solid', 
        borderColor: 'divider', 
        display: 'flex', 
        gap: 2, 
        alignItems: 'center', 
        flexWrap: 'wrap',
        flexDirection: { xs: 'column', md: 'row' } // Stack on mobile
      }}>
        
        <Box sx={{ flex: 1, minWidth: { xs: '100%', md: 250 }, width: { xs: '100%', md: 'auto' } }}>
          <LocationFilter 
            locations={iotData.locations}
            selectedLocationId={selectedLocationId}
            onLocationChange={handleLocationChange}
          />
        </Box>

        <CompareArrowsIcon color="action" sx={{ opacity: 0.5, display: { xs: 'none', md: 'block' } }} />

        <Box sx={{ flex: 1, minWidth: { xs: '100%', md: 250 }, width: { xs: '100%', md: 'auto' } }}>
          <FormControl fullWidth variant="outlined" size="small">
             <Select
                id="machine-select"
                multiple={analysisMode === 'multi'}
                value={selectedMachineIds}
                displayEmpty
                onChange={handleMachineChange}
                disabled={!selectedLocationId}
                startAdornment={
                  <InputAdornment position="start">
                    <PrecisionManufacturingIcon color="action" fontSize="small" />
                  </InputAdornment>
                }
                IconComponent={KeyboardArrowDownIcon}
                sx={{
                  borderRadius: 2,
                  '& .MuiSelect-select': {
                    display: 'flex',
                    alignItems: 'center',
                    py: 1.5,
                  },
                }}
                renderValue={(selected) => {
                   if (selected.length === 0) {
                      return <Typography color="text.secondary">{t('analysis.machine')}</Typography>;
                   }
                   return (
                     <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => {
                        const machine = enrichedMachines.find(m => m.id === value);
                        return (
                          <Chip 
                            key={value} 
                            label={machine?.name} 
                            size="small" 
                            sx={{ height: 24 }}
                            onDelete={() => {
                              const newSelected = selectedMachineIds.filter(id => id !== value);
                              setSelectedMachineIds(newSelected);
                            }}
                            onMouseDown={(event) => {
                              event.stopPropagation();
                            }}
                          />
                        );
                      })}
                    </Box>
                   );
                }}
             >
                {filteredMachines.map((machine) => (
                  <MenuItem key={machine.id} value={machine.id}>
                    {machine.name}
                  </MenuItem>
                ))}
             </Select>
          </FormControl>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, width: { xs: '100%', md: 'auto' }, justifyContent: { xs: 'space-between', md: 'flex-start' } }}>
            <Button
              variant="outlined"
              startIcon={<FileDownloadIcon />}
              onClick={handleExport}
              disabled={selectedMachines.length === 0}
              size="large"
              sx={{ borderRadius: 2, px: 2, height: 46, flex: { xs: 1, md: 'none' } }}
            >
              {t('analysis.export.csv')}
            </Button>
            <Button
              variant="outlined"
              startIcon={<PictureAsPdfIcon />}
              onClick={handlePdfExport}
              disabled={selectedMachines.length === 0}
              size="large"
              sx={{ borderRadius: 2, px: 2, height: 46, flex: { xs: 1, md: 'none' } }}
            >
              {t('analysis.export.pdf')}
            </Button>
            <Button 
              variant="contained" 
              startIcon={<AddIcon />} 
              onClick={() => setIsSelectorOpen(true)}
              disabled={selectedMachineIds.length === 0 || (analysisMode === 'multi' && selectedMachineIds.length < 2)}
              size="large"
              sx={{ borderRadius: 2, px: 3, height: 46, flex: { xs: 1, md: 'none' } }}
            >
              {t('analysis.addWidget')}
            </Button>
        </Box>
      </Paper>
      
      
      {selectedMachines.length > 0 ? (
        <Box sx={{ flexGrow: 1, minHeight: 0 }}>
             <ResponsiveGridLayout
              className="layout"
              layouts={{ lg: layout }}
              breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
              cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
              rowHeight={100}
              onLayoutChange={(layout) => handleDragStop(layout)}
              draggableHandle=".MuiCardHeader-root"
              // Add margin/padding adjustments if needed for mobile
            >
              {widgets.map((widget) => (
                <div key={widget.i} data-grid={widget} id={`widget-${widget.i}`}>
                  <WidgetCard 
                    title={t(`analysis.widgets.${widget.title}`)} 
                    onRemove={() => removeWidget(widget.i)}
                  >
                    {renderWidgetContent(widget)}
                  </WidgetCard>
                </div>
              ))}
            </ResponsiveGridLayout>
        </Box>
      ) : (
        <Box sx={{ p: 8, textAlign: 'center', bgcolor: 'background.paper', borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
           <Typography variant="h5" color="text.primary" gutterBottom>
             {analysisMode === 'single' ? t('analysis.selectSinglePrompt') : t('analysis.selectMultiPrompt')}
           </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('analysis.startBySelectingLocation')}
          </Typography>
        </Box>
      )}
    </Container>
  );
};
