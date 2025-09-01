/**
 * Spotify-Inspired Theme Configuration for AFFORDMED Frontend
 * 
 * Dark theme using Spotify-like palette and modern typography.
 */

import { createTheme } from '@mui/material/styles';

// Spotify-Inspired Color Palette
const colors = {
  // Primary Colors - Spotify Green
  primary: {
    main: '#1DB954',      // Spotify green
    light: '#34e27a',     // Lighter green
    dark: '#169c45',      // Darker green
    contrastText: '#000000'
  },
  
  // Secondary Colors - Dark Gray
  secondary: {
    main: '#282828',      // Dark gray
    light: '#3a3a3a',     // Lighter dark gray
    dark: '#121212',      // Near black
    contrastText: '#ffffff'
  },
  
  // Accent Colors
  accent: {
    main: '#1DB954',
    light: '#34e27a',
    dark: '#169c45',
    contrastText: '#000000'
  },
  
  // Background Colors - Dark Theme
  background: {
    default: '#121212',   // Near black
    paper: '#1a1a1a',     // Slightly lighter dark
    dark: '#0f0f0f',      // Very dark
    gradient: 'linear-gradient(135deg, #121212 0%, #181818 50%, #222222 100%)'
  },
  
  // Text Colors
  text: {
    primary: '#FFFFFF',   // White text
    secondary: '#B3B3B3', // Soft gray
    disabled: '#777777'   // Medium gray
  },
  
  // Status Colors (harmonized)
  success: {
    main: '#1DB954',
    light: '#34e27a',
    dark: '#169c45'
  },
  
  error: {
    main: '#e53935',
    light: '#ef5350',
    dark: '#c62828'
  },
  
  warning: {
    main: '#f6c343',
    light: '#ffdf80',
    dark: '#d1a21e'
  },
  
  info: {
    main: '#4fc3f7',
    light: '#80d6ff',
    dark: '#0093c4'
  }
};

// Create the theme
export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: colors.primary,
    secondary: colors.secondary,
    background: colors.background,
    text: colors.text,
    success: colors.success,
    error: colors.error,
    warning: colors.warning,
    info: colors.info,
    grey: {
      50: '#fafafa',
      100: '#f5f5f5',
      200: '#eeeeee',
      300: '#e0e0e0',
      400: '#bdbdbd',
      500: '#9e9e9e',
      600: '#757575',
      700: '#616161',
      800: '#424242',
      900: '#212121'
    }
  },
  
  typography: {
    fontFamily: '"Inter", "Helvetica Neue", "Segoe UI", "Roboto", "Ubuntu", sans-serif',
    h1: {
      fontSize: '3.25rem',
      fontWeight: 800,
      lineHeight: 1.15,
      color: colors.text.primary,
      letterSpacing: '-0.02em'
    },
    h2: {
      fontSize: '2.25rem',
      fontWeight: 700,
      lineHeight: 1.25,
      color: colors.text.primary
    },
    h3: {
      fontSize: '1.9rem',
      fontWeight: 600,
      lineHeight: 1.3,
      color: colors.text.primary
    },
    h4: {
      fontSize: '1.6rem',
      fontWeight: 600,
      lineHeight: 1.3,
      color: colors.text.primary
    },
    h5: {
      fontSize: '1.3rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: colors.text.primary
    },
    h6: {
      fontSize: '1.1rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: colors.text.primary
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
      color: colors.text.primary,
      fontWeight: 400
    },
    body2: {
      fontSize: '0.95rem',
      lineHeight: 1.6,
      color: colors.text.secondary,
      fontWeight: 400
    },
    button: {
      fontSize: '1rem',
      fontWeight: 600,
      textTransform: 'none',
      letterSpacing: '0.02em'
    }
  },
  
  shape: {
    borderRadius: 6
  },
  
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          padding: '12px 24px',
          fontWeight: 700,
          textTransform: 'none',
          boxShadow: 'none',
          fontSize: '1rem',
          '&:hover': {
            boxShadow: '0 2px 10px rgba(29, 185, 84, 0.25)',
            transform: 'translateY(-1px)'
          },
          transition: 'all 0.2s ease-in-out'
        },
        contained: {
          backgroundColor: colors.primary.main,
          color: '#000',
          '&:hover': {
            backgroundColor: colors.primary.dark,
            boxShadow: '0 4px 16px rgba(29, 185, 84, 0.35)'
          }
        },
        outlined: {
          borderColor: 'rgba(255, 255, 255, 0.35)',
          color: colors.text.primary,
          '&:hover': {
            borderColor: colors.primary.main,
            backgroundColor: 'rgba(29, 185, 84, 0.08)'
          }
        }
      }
    },
    
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: colors.background.paper,
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 6px 24px rgba(0, 0, 0, 0.35)',
          '&:hover': {
            boxShadow: '0 10px 36px rgba(0, 0, 0, 0.45)',
            transform: 'translateY(-2px)'
          },
          transition: 'all 0.3s ease-in-out'
        }
      }
    },
    
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: colors.background.paper,
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 6px 24px rgba(0, 0, 0, 0.35)'
        }
      }
    },
    
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 6,
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            '& fieldset': {
              borderColor: 'rgba(255, 255, 255, 0.18)'
            },
            '&:hover fieldset': {
              borderColor: colors.primary.main
            },
            '&.Mui-focused fieldset': {
              borderColor: colors.primary.main,
              borderWidth: 2
            }
          },
          '& .MuiInputLabel-root': {
            color: colors.text.secondary,
            '&.Mui-focused': {
              color: colors.primary.main
            }
          },
          '& .MuiOutlinedInput-input': {
            color: colors.text.primary,
            '&::placeholder': {
              color: colors.text.disabled,
              opacity: 1
            }
          }
        }
      }
    },
    
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(18, 18, 18, 0.95)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 2px 20px rgba(0, 0, 0, 0.5)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }
      }
    },
    
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        },
        standardError: {
          backgroundColor: 'rgba(229, 57, 53, 0.12)',
          borderColor: '#e53935'
        },
        standardSuccess: {
          backgroundColor: 'rgba(29, 185, 84, 0.12)',
          borderColor: '#1DB954'
        }
      }
    }
  }
});

export default theme;

