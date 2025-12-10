import React from 'react';
import { Card, CardContent, CardHeader, IconButton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

interface WidgetCardProps {
  title: string;
  onRemove?: () => void;
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  onMouseDown?: React.MouseEventHandler;
  onMouseUp?: React.MouseEventHandler;
  onTouchEnd?: React.TouchEventHandler;
}

export const WidgetCard = React.forwardRef<HTMLDivElement, WidgetCardProps>(({ 
  title, 
  onRemove, 
  children, 
  style, 
  className, 
  onMouseDown, 
  onMouseUp, 
  onTouchEnd,
  ...props 
}, ref) => {
  return (
    <Card 
      ref={ref}
      style={style}
      className={className}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onTouchEnd={onTouchEnd}
      elevation={3}
      sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden'}}
      {...props}
    >
      <CardHeader
        avatar={<DragIndicatorIcon sx={{ cursor: 'grab', color: 'secondary.main' }} />}
        title={<Typography variant="subtitle2" fontWeight="bold" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>{title}</Typography>}
        action={
          onRemove && (
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); onRemove(); }} onMouseDown={(e) => e.stopPropagation()} sx={{ color: 'secondary.main' }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          )
        }
        sx={{ 
          p: 1,
          px: 2,
          bgcolor: 'primary.dark', 
          color: 'secondary.main',
          borderBottom: 1, 
          borderColor: 'primary.main',
          '& .MuiCardHeader-content': { overflow: 'hidden' },
          '& .MuiCardHeader-action': { m: 0, alignSelf: 'center' },
          '& .MuiCardHeader-avatar': { m: 0, mr: 1.5 },
          '&:active': { cursor: 'grabbing' }
        }}
      />
      <CardContent sx={{ flexGrow: 1, p: 2, '&:last-child': { pb: 2 }, overflow: 'auto' }}>
        {children}
      </CardContent>
    </Card>
  );
});
