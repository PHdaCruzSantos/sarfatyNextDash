
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  IconButton, 
  Box, 
  Button,
  Container,
  Tooltip,
  useMediaQuery,
  useTheme,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import { ThemeContextProvider, useThemeContext } from './theme/ThemeContext';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LanguageIcon from '@mui/icons-material/Language';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { AnalysisPage } from './components/AnalysisPage';
import { LoginPage } from './components/LoginPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { logoutUser } from './store/slices/authSlice';

// Separate components to avoid heavy re-renders in the main App
const HeaderContent = () => {
  const { toggleTheme, mode } = useThemeContext();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'pt' : 'en';
    i18n.changeLanguage(newLang);
  };

  const menuItems = [
    { text: t('nav.dashboard'), path: '/', icon: <DashboardIcon /> },
    { text: t('nav.analysis'), path: '/analysis', icon: <CompareArrowsIcon /> },
  ];

  const drawerContent = (
    <Box sx={{ height: '100%', bgcolor: 'background.paper', p: 2, display: 'flex', flexDirection: 'column' }}>
       <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
            NexDash
          </Typography>
          <IconButton onClick={handleDrawerToggle}>
             <CloseIcon />
          </IconButton>
       </Box>
       
       <List sx={{ flexGrow: 1 }}>
         {menuItems.map((item) => (
           <ListItem key={item.path} disablePadding sx={{ mb: 1 }}>
             <ListItemButton 
               component={Link} 
               to={item.path}
               onClick={handleDrawerToggle}
               selected={location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))}
               sx={{ 
                 borderRadius: 2,
                 '&.Mui-selected': { bgcolor: 'primary.light', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.main' } }
               }}
             >
               <ListItemIcon sx={{ color: 'inherit' }}>{item.icon}</ListItemIcon>
               <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: 'medium' }} />
             </ListItemButton>
           </ListItem>
         ))}
       </List>

       <Divider sx={{ my: 2 }} />

       <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
               <Typography variant="body2">{t('app.toggleLanguage')}</Typography>
               <IconButton onClick={toggleLanguage} size="small">
                 <LanguageIcon fontSize="small" />
                 <Typography variant="caption" sx={{ ml: 0.5 }}>{i18n.language.toUpperCase()}</Typography>
               </IconButton>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
               <Typography variant="body2">{t('app.toggleTheme')}</Typography>
               <IconButton onClick={toggleTheme}>
                 {mode === 'dark' ? <DarkModeIcon /> : <LightModeIcon />}
               </IconButton>
            </Box>
       </Box>

       <Divider sx={{ my: 2 }} />

       {user ? (
         <Box sx={{ textAlign: 'center' }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>{user.name}</Typography>
            <Button 
               variant="outlined" 
               color="secondary" 
               fullWidth 
               startIcon={<LogoutIcon />}
               onClick={() => {
                 dispatch(logoutUser());
                 handleDrawerToggle();
               }}
            >
              {t('auth.logout')}
            </Button>
         </Box>
       ) : (
         <Button 
           component={Link} 
           to="/login"
           variant="contained" 
           color="secondary" 
           fullWidth
           startIcon={<LoginIcon />}
           onClick={handleDrawerToggle}
         >
           {t('auth.login')}
         </Button>
       )}
    </Box>
  );

  return (
    <>
    <AppBar 
      position="sticky" 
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
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold', color: 'inherit', display: 'flex', alignItems: 'center', gap: 1 }}>
            <PrecisionManufacturingIcon />
            NexDash
          </Typography>
          
          {isMobile ? (
             <IconButton
               color="inherit"
               aria-label="open drawer"
               edge="end"
               onClick={handleDrawerToggle}
               sx={{ ml: 2 }}
             >
               <MenuIcon />
             </IconButton>
          ) : (
            <>
              <Box sx={{ display: 'flex', gap: 2, mr: 2 }}>
                <Button 
                  component={Link} 
                  to="/" 
                  color={location.pathname === '/' ? 'secondary' : 'inherit'}
                  sx={{ fontWeight: location.pathname === '/' ? 'bold' : 'normal', color: 'inherit' }}
                  startIcon={<DashboardIcon />}
                >
                  {t('nav.dashboard')}
                </Button>
                <Button 
                  component={Link} 
                  to="/analysis" 
                  color={location.pathname.startsWith('/analysis') ? 'secondary' : 'inherit'}
                  sx={{ fontWeight: location.pathname.startsWith('/analysis') ? 'bold' : 'normal', color: 'inherit' }}
                  startIcon={<CompareArrowsIcon />}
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
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
    
    <Drawer
      anchor="right"
      variant="temporary"
      open={mobileOpen}
      onClose={handleDrawerToggle}
      ModalProps={{
        keepMounted: true, // Better open performance on mobile.
      }}
      sx={{
        display: { xs: 'block', md: 'none' },
        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 280 },
      }}
    >
      {drawerContent}
    </Drawer>
    </>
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
