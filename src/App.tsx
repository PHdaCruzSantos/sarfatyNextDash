
import { Box, Button, Container, Typography, Paper } from '@mui/material';
import { useThemeContext } from './theme/ThemeContext';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { Dashboard } from './components/Dashboard';

function App() {
  const { mode, toggleTheme } = useThemeContext();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
        color: 'text.primary',
        transition: 'background-color 0.3s, color 0.3s',
      }}
    >
      {/* Header */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 2, 
          borderRadius: 0, 
          bgcolor: 'background.paper',
          borderBottom: 1, 
          borderColor: 'divider' 
        }}
      >
        <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: 'secondary.main' }}>
            Sarfaty NextDash
          </Typography>
          <Button 
            onClick={toggleTheme} 
            color="inherit" 
            startIcon={mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
            sx={{ color: 'text.primary' }}
          >
            {mode === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </Button>
        </Container>
      </Paper>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1 }}>
        <Dashboard />
      </Box>

      {/* Footer */}
      <Box sx={{ py: 3, px: 2, mt: 'auto', bgcolor: 'primary.dark', color: 'white' }}>
        <Container maxWidth="lg">
          <Typography variant="body2" align="center">
            © {new Date().getFullYear()} Sarfaty NextDash. All rights reserved - PH da Cruz Santos.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}

export default App;
