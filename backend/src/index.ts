/**
 * Simplified Backend Application for AFFORDMED Evaluation
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Import routes
import { authRoutes } from './routes/authRoutes';
import { userRoutes } from './routes/userRoutes';

// Import middleware
import { errorHandler } from './middleware/errorHandler';
// import { requestLogger } from './middleware/requestLogger';
// import { authMiddleware } from './middleware/authMiddleware';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3004;

// Basic security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true,
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use(morgan('combined'));
// app.use(requestLogger);

// ============================================================================
// HEALTH CHECK ENDPOINT
// ============================================================================

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend service is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      logging: 'disabled',
      authentication: 'operational'
    }
  });
});

// ============================================================================
// API ROUTES
// ============================================================================

// Root route to avoid 404 on GET /
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the AFFORDMED Backend API. Visit /api/docs for API documentation."
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// User management routes (protected by authentication)
// app.use('/api/users', authMiddleware, userRoutes);

// Simple API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API Documentation',
    endpoints: {
      authentication: {
        'POST /api/auth/register': 'Register a new user',
        'POST /api/auth/login': 'Authenticate user',
        'GET /api/auth/profile': 'Get user profile'
      },
      users: {
        'GET /api/users': 'Get list of users (disabled)',
        'GET /api/users/:id': 'Get user by ID (disabled)',
        'POST /api/users': 'Create new user (disabled)',
        'PUT /api/users/:id': 'Update user (disabled)'
      },
      system: {
        'GET /health': 'System health check',
        'GET /api/docs': 'API documentation'
      }
    }
  });
});

// ============================================================================
// 404 HANDLER
// ============================================================================

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    message: `The requested route ${req.method} ${req.originalUrl} does not exist`
  });
});

// ============================================================================
// ERROR HANDLING MIDDLEWARE
// ============================================================================

app.use(errorHandler);

// ============================================================================
// START THE SERVER
// ============================================================================

const server = app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api/docs`);
  console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
});

// Graceful shutdown handling
const gracefulShutdown = (signal: string) => {
  console.log(`\n🔄 Received ${signal}, starting graceful shutdown...`);

  server.close(() => {
    console.log('✅ HTTP server closed');
    console.log('✅ Graceful shutdown completed');
    process.exit(0);
  });

  // Force close after 10 seconds
  setTimeout(() => {
    console.log('⚠️ Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Error handling
process.on('uncaughtException', (error: Error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  console.error('❌ Unhandled Promise Rejection:', reason);
  process.exit(1);
});
