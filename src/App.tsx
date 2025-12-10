
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  IconButton, 
  Box, 
  Button,
  Container
} from '@mui/material';
import { ThemeContextProvider, useThemeContext } from './theme/ThemeContext';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import TranslateIcon from '@mui/icons-material/Translate';
import { Dashboard } from './components/Dashboard';
import { AnalysisPage } from './components/AnalysisPage';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';

const HeaderContent = () => {
  const { toggleTheme, mode } = useThemeContext();
  const { i18n } = useTranslation();
  const location = useLocation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'pt' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <AppBar position="static" color="default" elevation={1} sx={{ bgcolor: 'background.paper' }}>
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold', color: 'secondary.main' }}>
            NexDash
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, mr: 2 }}>
            <Button 
              component={Link} 
              to="/" 
              color={location.pathname === '/' ? 'primary' : 'inherit'}
            >
              Dashboard
            </Button>
            <Button 
              component={Link} 
              to="/analysis" 
              color={location.pathname.startsWith('/analysis') ? 'primary' : 'inherit'}
            >
              Analysis
            </Button>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton onClick={toggleLanguage} color="inherit" size="small">
              <TranslateIcon fontSize="small" />
              <Typography variant="caption" sx={{ ml: 0.5, fontWeight: 'bold' }}>
                {i18n.language.toUpperCase()}
              </Typography>
            </IconButton>
            <IconButton sx={{ ml: 1 }} onClick={toggleTheme} color="inherit">
              {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default function App() {
  return (
    <ThemeContextProvider>
      <BrowserRouter>
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary' }}>
          <HeaderContent />
          <Box component="main">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/analysis" element={<AnalysisPage />} />
              <Route path="/analysis/:machineId" element={<AnalysisPage />} />
            </Routes>
          </Box>
        </Box>
      </BrowserRouter>
    </ThemeContextProvider>
  );
}
