import React, { useState } from 'react';
import { 
  Box, 
  Button, 
  Container, 
  TextField, 
  Typography, 
  Paper, 
  Alert,
  CircularProgress
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginUser } from '../store/slices/authSlice';
import { useNavigate } from 'react-router-dom';

import bgWave from '../assets/bg-wave.svg';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await dispatch(loginUser({ email, password }) as any);
    if (success.meta.requestStatus === 'fulfilled') {
      navigate('/');
    }
  };

  return (
    <Box
      sx={{
        height: 'calc(100vh - 64px)', // Adjust for header height
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundImage: `url(${bgWave})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <Container component="main" maxWidth="xs">
        <Paper elevation={3} sx={{ p: { xs: 2, sm: 4 }, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', backdropFilter: 'blur(10px)', backgroundColor: 'background.defalut' }}>
        <Typography component="h1" variant="h5" color="primary" fontWeight="bold" gutterBottom>
          {t('auth.signInTitle')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {t('auth.signInSubtitle')}
        </Typography>

        {error && <Alert severity="error" sx={{ width: '100%', mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label={t('auth.email')}
            name="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label={t('auth.password')}
            type="password"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2, height: 46 }}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : t('auth.signIn')}
          </Button>

          <Button
            fullWidth
            variant="text"
            onClick={() => navigate('/')}
            sx={{ mb: 2 }}
          >
            {t('auth.backToDashboard')}
          </Button>
          
          <Typography variant="caption" display="block" align="center" color="text.disabled">
            {t('auth.demoText')}
          </Typography>
        </Box>
      </Paper>
    </Container>
    </Box>
  );
};
