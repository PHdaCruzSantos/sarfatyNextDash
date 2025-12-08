import React, { useState } from 'react';
import { Container, Grid, Typography, Box } from '@mui/material';
import { LocationFilter } from './LocationFilter';
import { MachineMap } from './MachineMap';
import { MachineTable } from './MachineTable';
import iotDataRaw from '../db/iot_data.json';
import type { IotData } from '../types';
import { useTranslation } from 'react-i18next';
import { enrichMachineData } from '../utils/machineUtils';

const iotData = iotDataRaw as IotData;
// Enrich data once (or memoize if needed, but here it's static)
const enrichedMachines = enrichMachineData(iotData.machines, iotData.telemetry);

export const Dashboard: React.FC = () => {
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const { t } = useTranslation();
  
  const handleLocationChange = (locationId: string) => {
    setSelectedLocationId(locationId);
  };

  const selectedLocation = iotData.locations.find(loc => loc.id === selectedLocationId);

  // Filter machines based on selected location
  const filteredMachines = selectedLocationId 
    ? enrichedMachines.filter(m => m.locationId === selectedLocationId)
    : enrichedMachines;

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          {t('dashboard.title')}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {t('dashboard.subtitle')}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Column: Filter, Status, and Table */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <LocationFilter 
              locations={iotData.locations}
              selectedLocationId={selectedLocationId}
              onLocationChange={handleLocationChange}
            />
            
            <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2, border: 1, borderColor: 'divider' }}>
              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
                {t('dashboard.systemStatus')}
              </Typography>
              <Typography variant="body2" color="success.main">
                {t('dashboard.operational')}
              </Typography>
              <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                {t('dashboard.lastUpdated', { time: new Date().toLocaleTimeString() })}
              </Typography>
            </Box>

            <MachineTable machines={filteredMachines} />
          </Box>
        </Grid>
        
        {/* Right Column: Map */}
        <Grid size={{ xs: 12, md: 8 }}>
          <MachineMap 
            location={selectedLocation}
            locations={iotData.locations}
            machines={iotData.machines}
          />
        </Grid>
      </Grid>
    </Container>
  );
};
