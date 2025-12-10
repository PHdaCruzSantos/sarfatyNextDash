import React from 'react';
import { ToggleButton, ToggleButtonGroup, Box } from '@mui/material';
import { useTranslation } from 'react-i18next';

export type TimeRange = '24h' | '7d' | '30d' | 'all';

interface TimeRangeFilterProps {
  value: TimeRange;
  onChange: (value: TimeRange) => void;
}

export const TimeRangeFilter: React.FC<TimeRangeFilterProps> = ({ value, onChange }) => {
  const { t } = useTranslation();

  const handleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newAlignment: TimeRange | null,
  ) => {
    if (newAlignment !== null) {
      onChange(newAlignment);
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <ToggleButtonGroup
        value={value}
        exclusive
        onChange={handleChange}
        aria-label="time range"
        size="small"
        sx={{ 
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          borderRadius: 2,
          '& .MuiToggleButton-root': { 
            px: 2, 
            py: 0.5, 
            textTransform: 'none',
            fontWeight: 'medium',
            border: 'none',
            color: 'text.secondary',
            transition: 'all 0.2s',
            '&.Mui-selected': {
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              '&:hover': {
                bgcolor: 'primary.dark',
              }
            },
            '&:hover': {
              bgcolor: 'rgba(0,0,0,0.04)',
            },
            '&:not(:first-of-type)': {
              borderLeft: '1px solid',
              borderColor: 'divider'
            }
          } 
        }}
      >
        <ToggleButton value="24h" aria-label="last 24 hours">
          {t('analysis.timeRange.24h')}
        </ToggleButton>
        <ToggleButton value="7d" aria-label="last 7 days">
          {t('analysis.timeRange.7d')}
        </ToggleButton>
        <ToggleButton value="30d" aria-label="last 30 days">
          {t('analysis.timeRange.30d')}
        </ToggleButton>
        <ToggleButton value="all" aria-label="all time">
          {t('analysis.timeRange.all')}
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
};
