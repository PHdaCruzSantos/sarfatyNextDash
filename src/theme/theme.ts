import { createTheme } from '@mui/material/styles';

const colors = {
  primary: {
    main: '#0d926aff', 
    light: '#145240',
    dark: '#04553fff',
  },
  secondary: {
    main: '#D4AF37', 
    light: '#e6b30fff',
    dark: '#B39020',
  },
  background: {
    light: '#95b46cce', 
    dark: '#1c2214ff', 
  },
  paper: {
    light: '#e4fce6ff',
    dark: '#0a240cff',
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
