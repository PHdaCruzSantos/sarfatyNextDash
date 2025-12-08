import React from 'react';
import { Box, Typography, Paper, useTheme } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import type { Location, Machine } from '../types';
import { useTranslation } from 'react-i18next';

interface MachineMapProps {
  location: Location | undefined;
  machines: Machine[];
}

export const MachineMap: React.FC<MachineMapProps> = ({ location, machines }) => {
  const theme = useTheme();
  const { t } = useTranslation();
  
  // Filter machines for the current location if one is selected
  const activeMachines = location 
    ? machines.filter(m => m.locationId === location.id)
    : machines;

  const machineCount = activeMachines.length;

  return (
    <Paper 
      elevation={1} 
      sx={{ 
        p: 3, 
        height: '400px', 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.paper',
        borderRadius: 2,
        position: 'relative',
        overflow: 'hidden',
        border: 1,
        borderColor: 'divider'
      }}
    >
      {/* Background "Map" Effect */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: 0.05,
          backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          color: 'text.primary',
          zIndex: 0,
        }}
      />

      <Box sx={{ zIndex: 1, textAlign: 'center' }}>
        <Box 
          sx={{ 
            display: 'inline-flex', 
            p: 3, 
            borderRadius: '50%', 
            bgcolor: 'primary.light',
            color: 'primary.contrastText',
            mb: 2,
            boxShadow: theme.shadows[4]
          }}
        >
          <LocationOnIcon sx={{ fontSize: 60 }} />
        </Box>
        
        <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'text.primary' }}>
          {location ? location.name : t('filters.allLocations')}
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mt: 1 }}>
          <PrecisionManufacturingIcon color="secondary" />
          <Typography variant="h6" color="text.secondary">
            {machineCount} {t('map.machinesOperating')}
          </Typography>
        </Box>

        {!location && (
          <Typography variant="body2" sx={{ mt: 2, color: 'text.disabled' }}>
            {t('map.selectToView')}
          </Typography>
        )}
      </Box>
    </Paper>
  );
};
