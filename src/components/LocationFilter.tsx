import React from 'react';
import { FormControl, InputLabel, Select, MenuItem, Paper } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import type { Location } from '../types';
import { useTranslation } from 'react-i18next';

interface LocationFilterProps {
  locations: Location[];
  selectedLocationId: string;
  onLocationChange: (locationId: string) => void;
}

export const LocationFilter: React.FC<LocationFilterProps> = ({ 
  locations, 
  selectedLocationId, 
  onLocationChange 
}) => {
  const { t } = useTranslation();

  const handleChange = (event: SelectChangeEvent) => {
    onLocationChange(event.target.value as string);
  };

  return (
    <Paper elevation={0} sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2 }}>
      <FormControl fullWidth size="small">
        <InputLabel id="location-select-label">{t('filters.selectLocation')}</InputLabel>
        <Select
          labelId="location-select-label"
          id="location-select"
          value={selectedLocationId}
          label={t('filters.selectLocation')}
          onChange={handleChange}
        >
          <MenuItem value="">
            <em>{t('filters.allLocations')}</em>
          </MenuItem>
          {locations.map((location) => (
            <MenuItem key={location.id} value={location.id}>
              {location.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Paper>
  );
};
