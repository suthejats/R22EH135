/**
 * Affirmed Systems Corporate Website
 *
 * Professional corporate website design for cloud managed services
 * with modern styling and comprehensive service information.
 */

'use client';

import React, { useState } from 'react';
import { Log } from 'logging-middleware';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  Chip,
  Divider,
  Stack,
  Fade,
  Slide,
  Zoom
} from '@mui/material';
import {
  Phone as PhoneIcon,
  Email as EmailIcon,
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  LinkedIn as LinkedInIcon,
  Business as BusinessIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  IntegrationInstructions as IntegrationIcon,
  Assessment as AssessmentIcon,
  Login as LoginIcon,
  Code as CodeIcon,
  CheckCircle as CheckCircleIcon,
  LocationOn as LocationIcon
} from '@mui/icons-material';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';
import LoginForm from '../components/Auth/LoginForm';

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

export default function HomePage() {
  const [showLogin, setShowLogin] = useState(true); // Start with login page
  const [user, setUser] = useState<any>(null);

  const handleLoginSuccess = (userData: any) => {
    setUser(userData);
    setShowLogin(false);
  };

  const handleLogout = async () => {
    await Log('frontend', 'info', 'auth', `User logged out: ${user.email}`);
    setUser(null);
  };

  const handleDemoLogging = async () => {
    try {
      await Log('frontend', 'info', 'api', 'Demo logging button clicked');
      alert('Demo log sent successfully! Check the AFFORDMED logging service.');
    } catch (error) {
      console.error('Logging error:', error);
      alert('Failed to send log. Check console for details.');
    }
  };

  const handleViewAPIDocs = () => {
    window.open('http://localhost:3004/api/docs', '_blank');
  };

  const handleAccessSystem = () => {
    setShowLogin(true);
  };

  if (showLogin) {
    return (
      <ThemeProvider theme={theme}>
        <LoginForm onLoginSuccess={handleLoginSuccess} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ flexGrow: 1, minHeight: '100vh', backgroundColor: 'background.default' }}>

        <AppBar
          position="static"
          elevation={1}
          sx={{
            backgroundColor: 'primary.main',
            color: 'white'
          }}
        >
          <Toolbar>
            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
              <BusinessIcon sx={{ fontSize: 32, mr: 2 }} />
              <Typography
                variant="h6"
                component="div"
                sx={{
                  fontWeight: 800
                }}
              >
                Affirmed Systems
              </Typography>
            </Box>
            {user ? (
              <Stack direction="row" spacing={2} alignItems="center">
                <Chip
                  label={`${user.name} (${user.role})`}
                  color="secondary"
                  variant="outlined"
                  sx={{
                    color: 'white',
                    borderColor: 'white'
                  }}
                />
                <Button
                  color="inherit"
                  onClick={handleLogout}
                  startIcon={<LoginIcon />}
                >
                  Logout
                </Button>
              </Stack>
            ) : (
              <Button
                color="inherit"
                onClick={() => setShowLogin(true)}
                startIcon={<LoginIcon />}
              >
                Login
              </Button>
            )}
          </Toolbar>
        </AppBar>

        <Container maxWidth="lg" sx={{ py: 6 }}>
          {/* User Dashboard Section */}
          {user && (
            <Paper elevation={2} sx={{ p: 4, mb: 6, backgroundColor: 'grey.50' }}>
              <Typography variant="h4" gutterBottom sx={{ mb: 3, color: 'primary.main' }}>
                Welcome to the System
              </Typography>
              <Divider sx={{ mb: 3 }} />
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    User Information
                  </Typography>
                  <Typography variant="body1" paragraph>
                    <strong>Name:</strong> {user.name}
                  </Typography>
                  <Typography variant="body1" paragraph>
                    <strong>Email:</strong> {user.email}
                  </Typography>
                  <Typography variant="body1" paragraph>
                    <strong>Role:</strong> {user.role}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    System Status
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    All your actions are being logged to the AFFORDMED logging service.
                    The system is fully operational and ready for evaluation.
                  </Typography>
                  <Chip label="System Online" color="success" />
                </Grid>
              </Grid>
            </Paper>
          )}

          {/* Hero Section */}
          <Fade in={true} timeout={1000}>
            <Box sx={{ textAlign: 'center', mb: 8 }}>
              <Typography
                variant="h1"
                component="h1"
                gutterBottom
                sx={{
                  mb: 3,
                  color: 'primary.main',
                  fontWeight: 700
                }}
              >
                Affirmed Systems
              </Typography>
              <Typography
                variant="h5"
                color="text.secondary"
                paragraph
                sx={{
                  maxWidth: '800px',
                  mx: 'auto',
                  mb: 4,
                  fontWeight: 400,
                  lineHeight: 1.6
                }}
              >
                Enterprise-grade logging solution for campus hiring evaluation.
                Seamlessly integrate with AFFORDMED test server for centralized logging across your applications.
              </Typography>
              <Stack direction="row" spacing={2} justifyContent="center" sx={{ mb: 4 }}>
                <Chip
                  label="Production Ready"
                  sx={{
                    backgroundColor: 'success.light',
                    color: 'success.dark'
                  }}
                />
                <Chip
                  label="TypeScript"
                  sx={{
                    backgroundColor: 'info.light',
                    color: 'info.dark'
                  }}
                />
                <Chip
                  label="Enterprise Grade"
                  sx={{
                    backgroundColor: 'primary.light',
                    color: 'primary.dark'
                  }}
                />
              </Stack>
              <Stack direction="row" spacing={2} justifyContent="center">
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleDemoLogging}
                  startIcon={<CodeIcon />}
                  sx={{
                    backgroundColor: 'primary.main',
                    '&:hover': {
                      backgroundColor: 'primary.dark'
                    }
                  }}
                >
                  Test Logging System
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={handleViewAPIDocs}
                  startIcon={<AssessmentIcon />}
                  sx={{
                    borderColor: 'primary.main',
                    color: 'primary.main',
                    '&:hover': {
                      backgroundColor: 'primary.light'
                    }
                  }}
                >
                  View API Documentation
                </Button>
              </Stack>
            </Box>
          </Fade>

          {/* Features Section */}
          <Slide direction="up" in={true} timeout={1200}>
            <Box sx={{ mb: 8 }}>
              <Typography
                variant="h2"
                component="h2"
                textAlign="center"
                gutterBottom
                sx={{
                  mb: 6,
                  color: 'primary.main'
                }}
              >
                Core Features
              </Typography>
              <Grid container spacing={4}>
                <Grid item xs={12} md={4}>
                  <Zoom in={true} timeout={1400}>
                    <Card
                      elevation={2}
                      sx={{
                        height: '100%',
                        textAlign: 'center',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: 4
                        },
                        transition: 'all 0.3s ease-in-out'
                      }}
                    >
                      <CardContent sx={{ p: 4 }}>
                        <Box sx={{ mb: 3 }}>
                          <IntegrationIcon
                            sx={{
                              fontSize: 64,
                              color: 'primary.main'
                            }}
                          />
                        </Box>
                        <Typography variant="h5" gutterBottom>
                          Logging Middleware
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph>
                          Reusable middleware that integrates seamlessly with AFFORDMED test server
                          for centralized logging across your applications.
                        </Typography>
                        <Button
                          variant="outlined"
                          onClick={handleDemoLogging}
                          fullWidth
                          sx={{
                            mt: 2,
                            borderColor: 'primary.main',
                            color: 'primary.main',
                            '&:hover': {
                              backgroundColor: 'primary.light'
                            }
                          }}
                        >
                          Test Integration
                        </Button>
                      </CardContent>
                    </Card>
                  </Zoom>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Zoom in={true} timeout={1600}>
                    <Card
                      elevation={2}
                      sx={{
                        height: '100%',
                        textAlign: 'center',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: 4
                        },
                        transition: 'all 0.3s ease-in-out'
                      }}
                    >
                      <CardContent sx={{ p: 4 }}>
                        <Box sx={{ mb: 3 }}>
                          <SpeedIcon
                            sx={{
                              fontSize: 64,
                              color: 'info.main'
                            }}
                          />
                        </Box>
                        <Typography variant="h5" gutterBottom>
                          Backend API
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph>
                          Express.js backend with authentication, user management,
                          and comprehensive logging integration.
                        </Typography>
                        <Button
                          variant="outlined"
                          href="http://localhost:3004/api/docs"
                          target="_blank"
                          fullWidth
                          sx={{
                            mt: 2,
                            borderColor: 'info.main',
                            color: 'info.main',
                            '&:hover': {
                              backgroundColor: 'info.light'
                            }
                          }}
                        >
                          View API Docs
                        </Button>
                      </CardContent>
                    </Card>
                  </Zoom>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Zoom in={true} timeout={1800}>
                    <Card
                      elevation={2}
                      sx={{
                        height: '100%',
                        textAlign: 'center',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: 4
                        },
                        transition: 'all 0.3s ease-in-out'
                      }}
                    >
                      <CardContent sx={{ p: 4 }}>
                        <Box sx={{ mb: 3 }}>
                          <SecurityIcon
                            sx={{
                              fontSize: 64,
                              color: 'success.main'
                            }}
                          />
                        </Box>
                        <Typography variant="h5" gutterBottom>
                          Frontend Application
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph>
                          Next.js frontend with Material-UI components and
                          logging middleware integration.
                        </Typography>
                        <Button
                          variant="outlined"
                          onClick={() => setShowLogin(true)}
                          fullWidth
                          sx={{
                            mt: 2,
                            borderColor: 'success.main',
                            color: 'success.main',
                            '&:hover': {
                              backgroundColor: 'success.light'
                            }
                          }}
                        >
                          Access System
                        </Button>
                      </CardContent>
                    </Card>
                  </Zoom>
                </Grid>
              </Grid>
            </Box>
          </Slide>

          {/* Footer */}
          <Fade in={true} timeout={2000}>
            <Box
              sx={{
                textAlign: 'center',
                pt: 4,
                borderTop: '1px solid #e0e0e0',
                mt: 8
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Built for AFFORDMED Campus Hiring Evaluation
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Professional logging middleware solution with full-stack integration
              </Typography>
            </Box>
          </Fade>
        </Container>
      </Box>
    </ThemeProvider>
  );
}
