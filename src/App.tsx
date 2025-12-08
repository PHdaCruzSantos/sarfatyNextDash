
import { Box, Button, Container, Typography, Paper } from '@mui/material';
import { useThemeContext } from './theme/ThemeContext';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import TranslateIcon from '@mui/icons-material/Translate';
import { Dashboard } from './components/Dashboard';
import { useTranslation } from 'react-i18next';

function App() {
  const { mode, toggleTheme } = useThemeContext();
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'pt' ? 'en' : 'pt';
    i18n.changeLanguage(newLang);
  };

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
            {t('app.title')}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              onClick={toggleLanguage}
              color="inherit"
              startIcon={<TranslateIcon />}
              sx={{ color: 'text.primary' }}
            >
              {i18n.language === 'pt' ? 'EN' : 'PT'}
            </Button>
            <Button 
              onClick={toggleTheme} 
              color="inherit" 
              startIcon={mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
              sx={{ color: 'text.primary' }}
            >
              {mode === 'dark' ? t('app.lightMode') : t('app.darkMode')}
            </Button>
          </Box>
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
            {t('app.footer', { year: new Date().getFullYear() })}
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}

export default App;
