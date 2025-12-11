import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Paper, useTheme, Card, CardContent } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import type { Location, Machine } from '../types';
import { useTranslation } from 'react-i18next';
import Map, { Marker, Popup, Source, Layer } from 'react-map-gl/maplibre';
import type { MapRef } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

interface MachineMapProps {
  location: Location | undefined;
  locations: Location[];
  machines: Machine[];
  onCloseLocation?: () => void;
}

const locationCoordinates: Record<string, { lat: number; lng: number }> = {
  "Fábrica São Paulo":    { lat: -23.5505,  lng: -46.6333 },
  "Fábrica Curitiba":     { lat: -25.4284,  lng: -49.2733 },
  "Centro Logístico Rio": { lat: -22.9068,  lng: -43.1729 },
  "Plataforma Manaus":    { lat: -3.1190,   lng: -60.0217 },
  "Data Center BH":       { lat: -19.9167,  lng: -43.9345 },
};

const BRAZIL_STATES_GEOJSON = "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson";

export const MachineMap: React.FC<MachineMapProps> = ({ location, locations, machines }) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const mapRef = useRef<MapRef>(null);
  const [popupInfo, setPopupInfo] = useState<{ location: Location, count: number } | null>(null);
  
  const activeMachines = location 
    ? machines.filter(m => m.locationId === location.id)
    : machines;

  const machineCount = activeMachines.length;

  const mapStyle = theme.palette.mode === 'dark' 
    ? "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json" 
    : "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
    

  useEffect(() => {
    if (location && locationCoordinates[location.name]) {
      const coords = locationCoordinates[location.name];
      mapRef.current?.flyTo({
        center: [coords.lng, coords.lat],
        zoom: 12,
        duration: 2000,
        essential: true
      });
    } else {
      mapRef.current?.flyTo({
        center: [-50, -15],
        zoom: 3,
        duration: 2000,
        essential: true
      });
    }
  }, [location]);

  return (
    <Paper 
      elevation={1} 
      sx={{ 
        p: 0, 
        height: '500px', 
        display: 'flex', 
        flexDirection: 'column',
        bgcolor: 'background.paper',
        borderRadius: 2,
        position: 'relative',
        overflow: 'hidden',
        border: 1,
        borderColor: 'divider'
      }}
    >
      <Map
        ref={mapRef}
        initialViewState={{
          longitude: -50,
          latitude: -15,
          zoom: 3
        }}
        style={{width: '100%', height: '100%'}}
        mapStyle={mapStyle}
      >
        <Source id="brazil-states" type="geojson" data={BRAZIL_STATES_GEOJSON}>
          <Layer
            id="brazil-states-borders"
            type="line"
            paint={{
              'line-color': theme.palette.secondary.main,
              'line-width': 2,
              'line-opacity': 0.8
            }}
          />
        </Source>

        {locations.map((loc) => {
          const coords = locationCoordinates[loc.name];
          const locMachineCount = machines.filter(m => m.locationId === loc.id).length;
          
          if (!coords) return null;

          return (
            <Marker 
              key={loc.id} 
              longitude={coords.lng} 
              latitude={coords.lat} 
              anchor="bottom"
              onClick={(e: any) => {
                e.originalEvent.stopPropagation();
                setPopupInfo({ location: loc, count: locMachineCount });
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                 <Box sx={{ bgcolor: 'background.paper', px: 1, py: 0.5, borderRadius: 1, mb: 0.5, boxShadow: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                   <Typography variant="caption" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                     {loc.name}
                   </Typography>
                   <Typography variant="caption" sx={{ bgcolor: 'secondary.main', color: 'common.white', px: 0.5, borderRadius: 0.5, fontSize: '0.7rem' }}>
                     {locMachineCount}
                   </Typography>
                 </Box>
                 <LocationOnIcon 
                   sx={{ 
                     fontSize: 32, 
                     color: location?.id === loc.id ? 'primary.main' : 'secondary.main',
                     cursor: 'pointer',
                     filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.3))',
                     transform: location?.id === loc.id ? 'scale(1.5)' : 'scale(1)',
                     transition: 'all 0.3s ease',
                     '&:hover': { transform: 'scale(1.5)' }
                   }} 
                 />
              </Box>
            </Marker>
          );
        })}

        {popupInfo && (
          <Popup
            anchor="top"
            longitude={locationCoordinates[popupInfo.location.name].lng}
            latitude={locationCoordinates[popupInfo.location.name].lat}
            onClose={() => setPopupInfo(null)}
          >
            <Box sx={{ p: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: 'black' }}>
                {popupInfo.location.name}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {popupInfo.count} {t('map.machinesOperating')}
              </Typography>
            </Box>
          </Popup>
        )}
      </Map>

      <Box sx={{ position: 'absolute', top: 16, left: 16, zIndex: 1, maxWidth: '300px' }}>
        <Card elevation={3} sx={{ bgcolor: 'background.paper', opacity: 0.95, backdropFilter: 'blur(4px)' }}>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {location ? t('filters.selectLocation') : t('filters.allLocations')}
            </Typography>
            
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
              {location ? location.name : t('filters.allLocations')}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
              <PrecisionManufacturingIcon color="secondary" fontSize="small" />
              <Typography variant="body2" color="text.primary">
                {machineCount} {t('map.machinesOperating')}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Paper>
  );
};

