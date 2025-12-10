import React from 'react';
import { FormControl, Select, MenuItem, InputAdornment, Typography, useTheme } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import type { Location } from '../types';
import { useTranslation } from 'react-i18next';
import FactoryIcon from '@mui/icons-material/Factory';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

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
  const theme = useTheme();
  const handleChange = (event: SelectChangeEvent) => {
    onLocationChange(event.target.value as string);
  };

  return (
    <FormControl fullWidth variant="outlined" size="small">
      <Select
        id="location-select"
        value={selectedLocationId}
        displayEmpty
        onChange={handleChange}
        startAdornment={
          <InputAdornment position="start">
            <FactoryIcon color="action" fontSize="small" />
          </InputAdornment>
        }
        IconComponent={KeyboardArrowDownIcon}
        sx={{
          borderRadius: 2,
          bgcolor: 'background.paper',
          '& .MuiSelect-select': {
            display: 'flex',
            alignItems: 'center',
            py: 1.5,
          },
          '& fieldset': {
            borderColor: `${theme.palette.secondary.main}`,
          },
          '&:hover fieldset': {
            borderColor: 'primary.main',
          },
        }}
        renderValue={(selected) => {
          if (!selected) {
             return <Typography color="text.secondary">{t('filters.selectLocation')}</Typography>;
          }
          const location = locations.find(l => l.id === selected);
          return location ? location.name : selected;
        }}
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
  );
};
