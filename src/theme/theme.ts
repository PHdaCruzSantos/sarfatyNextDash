import { createTheme } from '@mui/material/styles';

// Brand Colors
const colors = {
  primary: {
    main: '#0A3D2E', // Verde escuro forte
    light: '#145240',
    dark: '#00291E',
  },
  secondary: {
    main: '#D4AF37', // Dourado
    light: '#E6C55A',
    dark: '#B39020',
  },
  background: {
    light: '#FAF9F6', // Creme claro
    dark: '#1C1C1E', // Cinza bem escuro
  },
  paper: {
    light: '#FFFFFF',
    dark: '#2C2C2E',
  }
};

export const getTheme = (mode: 'light' | 'dark') => {
  return createTheme({
    palette: {
      mode,
      primary: {
        main: colors.primary.main,
        light: colors.primary.light,
        dark: colors.primary.dark,
      },
      secondary: {
        main: colors.secondary.main,
        light: colors.secondary.light,
        dark: colors.secondary.dark,
      },
      background: {
        default: mode === 'light' ? colors.background.light : colors.background.dark,
        paper: mode === 'light' ? colors.paper.light : colors.paper.dark,
      },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: { fontWeight: 700 },
      h2: { fontWeight: 600 },
      h3: { fontWeight: 600 },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: 8,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          }
        }
      }
    },
  });
};
