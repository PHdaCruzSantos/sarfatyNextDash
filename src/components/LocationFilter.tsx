import React from 'react';
import { FormControl, InputLabel, Select, MenuItem, Paper } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import type { Location } from '../types';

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
  const handleChange = (event: SelectChangeEvent) => {
    onLocationChange(event.target.value as string);
  };

  return (
    <Paper elevation={0} sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2 }}>
      <FormControl fullWidth size="small">
        <InputLabel id="location-select-label">All Locations</InputLabel>
        <Select
          labelId="location-select-label"
          id="location-select"
          value={selectedLocationId}
          label="All Locations"
          onChange={handleChange}
        >
          <MenuItem value="">
            <em>All Locations</em>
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
