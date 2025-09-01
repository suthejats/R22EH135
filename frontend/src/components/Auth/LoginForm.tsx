/**
 * Affirmed Systems Corporate Login Form
 *
 * Professional corporate login interface with clean design
 * and modern authentication flow.
 */

import React, { useState } from 'react';
import { Log } from 'logging-middleware';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Container,
  Divider,
  Stack,
  InputAdornment,
  IconButton,
  Fade,
  Slide
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
  Business as BusinessIcon
} from '@mui/icons-material';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#e91e63', // Magenta color
    },
    secondary: {
      main: '#f50057',
    },
    background: {
      default: '#ffffff',
      paper: '#ffffff',
    },
    text: {
      primary: '#333333',
      secondary: '#666666',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '3rem',
      fontWeight: 700,
    },
    h2: {
      fontSize: '2.5rem',
      fontWeight: 600,
    },
    h3: {
      fontSize: '2rem',
      fontWeight: 600,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 500,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500,
    },
  },
});

interface LoginFormProps {
  onLoginSuccess?: (user: any) => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear errors when user starts typing
    if (error) setError(null);
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const validateForm = (): boolean => {
    if (!formData.email || !formData.password) {
      setError('Please fill in all required fields');
      return false;
    }

    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address');
      return false;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }

    return true;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Log login attempt
      await Log('frontend', 'info', 'auth', `Login attempt for email: ${formData.email}`);

      // Simulate API call (replace with actual API call)
      await new Promise(resolve => setTimeout(resolve, 1500));

      // For demo purposes, simulate successful login
      if (formData.email === 'admin@affirmedsystems.com' && formData.password === 'password123') {
        await Log('frontend', 'info', 'auth', `Login successful for email: ${formData.email}`);

        setSuccess('Login successful!');

        // Simulate user data
        const userData = {
          id: '1',
          email: formData.email,
          name: 'Admin User',
          role: 'admin'
        };

        if (onLoginSuccess) {
          onLoginSuccess(userData);
        }
      } else {
        await Log('frontend', 'warn', 'auth', `Login failed for email: ${formData.email}`);
        setError('Invalid email or password');
      }

    } catch (error: any) {
      await Log('frontend', 'error', 'auth', `Login error: ${error.message}`);
      setError('An error occurred during login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: 'background.default',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: 4
        }}
      >
        <Container maxWidth="sm">
          <Slide direction="up" in={true} timeout={800}>
            <Paper
              elevation={3}
              sx={{
                p: 6,
                width: '100%',
                maxWidth: 480,
                borderRadius: 2,
                backgroundColor: 'background.paper'
              }}
            >
              {/* Header */}
              <Fade in={true} timeout={1000}>
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                  <Box sx={{ mb: 3 }}>
                    <BusinessIcon
                      sx={{
                        fontSize: 64,
                        color: 'primary.main'
                      }}
                    />
                  </Box>
                  <Typography
                    variant="h3"
                    component="h1"
                    gutterBottom
                    sx={{
                      color: 'primary.main',
                      fontWeight: 700
                    }}
                  >
                    Affirmed Systems
                  </Typography>
                  <Typography variant="h6" sx={{ color: 'text.secondary', mb: 1 }}>
                    Cloud Managed Services
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Sign in to access your account
                  </Typography>
                </Box>
              </Fade>

              <Divider sx={{ mb: 4 }} />

              {/* Error/Success Messages */}
              {error && (
                <Fade in={true}>
                  <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                  </Alert>
                </Fade>
              )}

              {success && (
                <Fade in={true}>
                  <Alert severity="success" sx={{ mb: 3 }}>
                    {success}
                  </Alert>
                </Fade>
              )}

              {/* Login Form */}
              <Fade in={true} timeout={1200}>
                <Box component="form" onSubmit={handleSubmit}>
                  <Stack spacing={3}>
                    <TextField
                      fullWidth
                      label="Email Address"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      disabled={loading}
                      autoComplete="email"
                      autoFocus
                      placeholder="Enter your email address"
                    />

                    <TextField
                      fullWidth
                      label="Password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      disabled={loading}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={handleTogglePasswordVisibility}
                              edge="end"
                              disabled={loading}
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />

                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      disabled={loading}
                      size="large"
                      startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LoginIcon />}
                      sx={{
                        py: 2,
                        mt: 2,
                        backgroundColor: 'primary.main',
                        '&:hover': {
                          backgroundColor: 'primary.dark'
                        }
                      }}
                    >
                      {loading ? 'Signing In...' : 'Sign In'}
                    </Button>
                  </Stack>
                </Box>
              </Fade>

              {/* Demo Credentials */}
              <Fade in={true} timeout={1400}>
                <Box
                  sx={{
                    mt: 4,
                    p: 3,
                    backgroundColor: 'grey.50',
                    borderRadius: 2,
                    border: '1px solid #e0e0e0'
                  }}
                >
                  <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
                    Demo Credentials
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Use these credentials to test the system:
                  </Typography>
                  <Stack spacing={1}>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', color: 'text.primary' }}>
                      Email: admin@affirmedsystems.com
                    </Typography>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', color: 'text.primary' }}>
                      Password: password123
                    </Typography>
                  </Stack>
                </Box>
              </Fade>
            </Paper>
          </Slide>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default LoginForm;
