
import { Box, Button, Container, Typography, Paper } from '@mui/material';
import { useThemeContext } from './theme/ThemeContext';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';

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
      <Container maxWidth="lg" sx={{ mt: 8, mb: 4, flexGrow: 1 }}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col justify-center items-start">
            <Typography variant="h2" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold' }}>
              Elegant & Balanced
            </Typography>
            <Typography variant="h5" paragraph sx={{ color: 'text.secondary' }}>
              A premium React template with Material UI and Tailwind CSS.
            </Typography>
            <Typography paragraph>
              This project is pre-configured with a custom theme system that seamlessly switches between a soft cream light mode and a deep gray dark mode.
            </Typography>
            <div className="flex gap-4 mt-4">
              <Button variant="contained" color="primary" size="large">
                Get Started
              </Button>
              <Button variant="outlined" color="secondary" size="large">
                Learn More
              </Button>
            </div>
          </div>
          
          <div className="flex justify-center items-center">
            <Paper 
              elevation={3} 
              sx={{ 
                p: 4, 
                width: '100%',
                maxWidth: 400,
                display: 'flex', 
                flexDirection: 'column', 
                justifyContent: 'center',
                alignItems: 'center',
                bgcolor: 'background.paper',
                border: 1,
                borderColor: 'divider'
              }}
            >
              <div className="w-32 h-32 bg-primary-main rounded-full mb-4 flex items-center justify-center text-white text-4xl shadow-lg transition-transform hover:scale-105 duration-300">
                S
              </div>
              <Typography variant="h6" gutterBottom>
                Tailwind Integration
              </Typography>
              <Typography variant="body2" align="center" color="text.secondary">
                This box is styled using Tailwind utility classes (w-32, h-32, rounded-full) mixed with custom theme colors.
              </Typography>
            </Paper>
          </div>
        </div>
      </Container>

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
