
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  IconButton, 
  Box, 
  Button,
  Container,
  Tooltip
} from '@mui/material';
import { ThemeContextProvider, useThemeContext } from './theme/ThemeContext';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LanguageIcon from '@mui/icons-material/Language';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import { Dashboard } from './components/Dashboard';
import { AnalysisPage } from './components/AnalysisPage';
import { LoginPage } from './components/LoginPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { logoutUser } from './store/slices/authSlice';

const HeaderContent = () => {
  const { toggleTheme, mode } = useThemeContext();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'pt' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <AppBar 
      position="static" 
      elevation={0} 
      sx={{ 
        background: mode === 'dark' 
          ? 'linear-gradient(to right, #1a2c1dff, #0f5521ff)' 
          : 'linear-gradient(to right, #0d926aff, #2e7d32)',
        borderBottom: 1,
        borderColor: 'divider',
        backdropFilter: 'blur(8px)',
        color: 'white'
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold', color: 'inherit' }}>
            NexDash
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, mr: 2 }}>
            <Button 
              component={Link} 
              to="/" 
              color={location.pathname === '/' ? 'secondary' : 'inherit'}
              sx={{ fontWeight: location.pathname === '/' ? 'bold' : 'normal', color: 'inherit' }}
            >
              {t('nav.dashboard')}
            </Button>
            <Button 
              component={Link} 
              to="/analysis" 
              color={location.pathname.startsWith('/analysis') ? 'secondary' : 'inherit'}
              sx={{ fontWeight: location.pathname.startsWith('/analysis') ? 'bold' : 'normal', color: 'inherit' }}
            >
              {t('nav.analysis')}
            </Button>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tooltip title={t('app.toggleLanguage')}>
              <IconButton onClick={toggleLanguage} color="inherit" size="small">
                <LanguageIcon fontSize="small" />
                <Typography variant="caption" sx={{ ml: 0.5, fontWeight: 'bold' }}>
                  {i18n.language.toUpperCase()}
                </Typography>
              </IconButton>
            </Tooltip>
            <Tooltip title={t('app.toggleTheme')}>
              <IconButton sx={{ ml: 1 }} onClick={toggleTheme} color="inherit">
                {mode === 'dark' ? <DarkModeIcon /> : <LightModeIcon />}
              </IconButton>
            </Tooltip>
          </Box>

          <Box sx={{ ml: 2, borderLeft: 1, borderColor: 'rgba(255,255,255,0.3)', pl: 2, display: 'flex', alignItems: 'center' }}>
             {user ? (
               <>
                 <Typography variant="body2" sx={{ mr: 2, fontWeight: 'medium', color: 'inherit' }}>
                   {user.name}
                 </Typography>
                 <Button 
                   variant="contained"
                   color="secondary"
                   size="small"
                   startIcon={<LogoutIcon />}
                   onClick={() => dispatch(logoutUser())}
                   sx={{ borderRadius: 4, px: 3, fontWeight: 'bold', textTransform: 'none', boxShadow: 2 }}
                 >
                   {t('auth.logout')}
                 </Button>
               </>
             ) : (
               <Button 
                 component={Link} 
                 to="/login"
                 variant="contained"
                 color="secondary"
                 size="small"
                 startIcon={<LoginIcon />}
                 sx={{ borderRadius: 4, px: 3, fontWeight: 'bold', textTransform: 'none', boxShadow: 2 }}
               >
                 {t('auth.login')}
               </Button>
             )}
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
        <Box 
          sx={{ 
            minHeight: '100vh', 
            bgcolor: 'background.default', 
            color: 'text.primary',
          }}
        >
          <HeaderContent />
          <Box component="main">
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route 
                path="/" 
                element={<Dashboard />} 
              />
              <Route 
                path="/analysis" 
                element={
                  <ProtectedRoute>
                    <AnalysisPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/analysis/:machineId" 
                element={
                  <ProtectedRoute>
                    <AnalysisPage />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </Box>
        </Box>
      </BrowserRouter>
    </ThemeContextProvider>
  );
}
