import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  TableSortLabel,
  Typography,
  Box
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';
import { useTranslation } from 'react-i18next';
import type { EnrichedMachine } from '../utils/machineUtils';
import { useNavigate } from 'react-router-dom';

interface MachineTableProps {
  machines: EnrichedMachine[];
}

type Order = 'asc' | 'desc';

export const MachineTable: React.FC<MachineTableProps> = ({ machines }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<keyof EnrichedMachine>('name');

  const handleRequestSort = (property: keyof EnrichedMachine) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedMachines = React.useMemo(() => {
    return [...machines].sort((a, b) => {
      const aValue = a[orderBy] || '';
      const bValue = b[orderBy] || '';

      if (bValue < aValue) {
        return order === 'asc' ? 1 : -1;
      }
      if (bValue > aValue) {
        return order === 'asc' ? -1 : 1;
      }
      return 0;
    });
  }, [machines, order, orderBy]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operating': return 'success';
      case 'stopped': return 'error';
      case 'maintenance': return 'warning';
      case 'error': return 'error';
      default: return 'default';
    }
  };

  return (
    <Paper 
      elevation={1} 
      sx={{ 
        width: '100%', 
        overflow: 'hidden', 
        borderRadius: 2,
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper'
      }}
    >
      <TableContainer sx={{ maxHeight: 440, overflowX: 'auto' }}>
        <Table stickyHeader aria-label="sticky table">
          <TableHead>
            <TableRow>
              <TableCell 
                sortDirection={orderBy === 'name' ? order : false}
                sx={{ fontWeight: 'bold', bgcolor: 'background.default' }}
              >
                <TableSortLabel
                  active={orderBy === 'name'}
                  direction={orderBy === 'name' ? order : 'asc'}
                  onClick={() => handleRequestSort('name')}
                >
                  {t('table.machineName')}
                </TableSortLabel>
              </TableCell>
              <TableCell 
                sortDirection={orderBy === 'type' ? order : false}
                sx={{ fontWeight: 'bold', bgcolor: 'background.default' }}
              >
                <TableSortLabel
                  active={orderBy === 'type'}
                  direction={orderBy === 'type' ? order : 'asc'}
                  onClick={() => handleRequestSort('type')}
                >
                  {t('table.type')}
                </TableSortLabel>
              </TableCell>
              <TableCell 
                sortDirection={orderBy === 'status' ? order : false}
                sx={{ fontWeight: 'bold', bgcolor: 'background.default' }}
              >
                <TableSortLabel
                  active={orderBy === 'status'}
                  direction={orderBy === 'status' ? order : 'asc'}
                  onClick={() => handleRequestSort('status')}
                >
                  {t('table.status')}
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedMachines.length > 0 ? (
              sortedMachines.map((machine) => (
                <React.Fragment key={machine.id}>
                  <TableRow 
                    hover 
                    role="checkbox" 
                    tabIndex={-1} 
                    onClick={() => navigate(`/analysis/${machine.id}`)}
                    sx={{ 
                      cursor: 'pointer',
                      '&.MuiTableRow-root': {
                        borderBottom: machine.status !== 'operating' && machine.statusReason ? 'none' : undefined
                      }
                    }}
                  >
                    <TableCell>{machine.name}</TableCell>
                    <TableCell>{machine.type}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <Chip 
                          icon={
                            machine.status === 'error' ? <ErrorOutlineIcon /> : 
                            machine.status === 'maintenance' ? <WarningAmberIcon /> : 
                            machine.status === 'stopped' ? <InfoOutlinedIcon /> : undefined
                          }
                          label={t(`status.${machine.status}`)} 
                          color={getStatusColor(machine.status) as any} 
                          size="small" 
                          variant={machine.status === 'operating' ? 'outlined' : 'filled'}
                          sx={{ fontWeight: 'medium' }}
                        />
                      </Box>
                    </TableCell>
                  </TableRow>
                  {machine.status !== 'operating' && machine.statusReason && (
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell colSpan={3} sx={{ py: 1, pl: 0 }}>
                         <Box sx={{ display: 'flex', alignItems: 'center', ml: 4 }}>
                            <SubdirectoryArrowRightIcon color="action" sx={{ mr: 1, fontSize: 20 }} />
                            <Typography variant="body2" color="error.main" sx={{ display: 'flex', alignItems: 'center', fontWeight: 'bold' }}>
                              <ErrorOutlineIcon fontSize="small" sx={{ mr: 1 }} />
                              {machine.statusReason}
                            </Typography>
                         </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} align="center" sx={{ py: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    {t('table.noMachines')}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};
