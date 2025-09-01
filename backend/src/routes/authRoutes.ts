/**
 * Simplified Authentication routes for AFFORDMED evaluation
 * 
 * This module handles basic user registration, login, and profile management
 * with AFFORDMED logging integration.
 */

import { Router, Request, Response } from 'express';
import { Log } from 'logging-middleware';
import { 
  authenticateUser, 
  registerUser, 
  verifyToken
} from '../services/authService';
import { 
  ICreateUser, 
  IUserAuth, 
  validateCreateUser 
} from '../models/User';

const router = Router();

// ============================================================================
// MIDDLEWARE
// ============================================================================

/**
 * Validates request body for authentication endpoints
 */
function validateAuthRequest(req: Request, res: Response, next: Function) {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email and password are required'
    });
  }

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Email and password must be strings'
    });
  }

  next();
}

/**
 * Validates request body for registration endpoints
 */
function validateRegistrationRequest(req: Request, res: Response, next: Function) {
  const userData: ICreateUser = req.body;
  
  const validation = validateCreateUser(userData);
  
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      error: 'Invalid user data',
      details: validation.errors
    });
  }

  next();
}

// ============================================================================
// AUTHENTICATION ROUTES
// ============================================================================

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', validateRegistrationRequest, async (req: Request, res: Response) => {
  try {
    const userData: ICreateUser = req.body;
    
    await Log('backend', 'info', 'auth', `Registration attempt for email: ${userData.email}`);
    
    const result = await registerUser(userData);
    
    await Log('backend', 'info', 'auth', `User registered successfully: ${userData.email}`);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: result.user,
        token: result.token
      }
    });
    
  } catch (error: any) {
    await Log('backend', 'error', 'auth', `Registration failed: ${error.message}`);
    
    res.status(400).json({
      success: false,
      error: 'Registration failed',
      message: error.message
    });
  }
});

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 */
router.post('/login', validateAuthRequest, async (req: Request, res: Response) => {
  try {
    const authData: IUserAuth = req.body;
    
    await Log('backend', 'info', 'auth', `Login attempt for email: ${authData.email}`);
    
    const result = await authenticateUser(authData);
    
    if (!result) {
      await Log('backend', 'warn', 'auth', `Login failed for email: ${authData.email}`);
      
      res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
      return;
    }
    
    await Log('backend', 'info', 'auth', `User logged in successfully: ${authData.email}`);
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: result.user,
        token: result.token
      }
    });
    
  } catch (error: any) {
    await Log('backend', 'error', 'auth', `Login error: ${error.message}`);
    
    res.status(500).json({
      success: false,
      error: 'Login failed',
      message: error.message
    });
  }
});

/**
 * GET /api/auth/profile
 * Get current user profile (requires authentication)
 */
router.get('/profile', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      await Log('backend', 'warn', 'auth', 'Profile access attempted without valid token');
      
      res.status(401).json({
        success: false,
        error: 'Access denied. No valid token provided.'
      });
      return;
    }
    
    const token = authHeader.substring(7);
    const tokenValidation = verifyToken(token);
    
    if (!tokenValidation.isValid || !tokenValidation.userId) {
      await Log('backend', 'warn', 'auth', 'Profile access attempted with invalid token');
      
      res.status(401).json({
        success: false,
        error: 'Access denied. Invalid token.'
      });
      return;
    }
    
    await Log('backend', 'info', 'auth', `Profile accessed for user: ${tokenValidation.userId}`);
    
    // For simplicity, return basic user info from token
    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        userId: tokenValidation.userId,
        email: tokenValidation.email,
        role: tokenValidation.role
      }
    });
    
  } catch (error: any) {
    await Log('backend', 'error', 'auth', `Profile access error: ${error.message}`);
    
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve profile',
      message: error.message
    });
  }
});

/**
 * GET /api/auth/verify
 * Verify JWT token
 */
router.get('/verify', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'No token provided'
      });
      return;
    }
    
    const token = authHeader.substring(7);
    const validation = verifyToken(token);
    
    if (!validation.isValid) {
      await Log('backend', 'warn', 'auth', 'Token verification failed');
      
      res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
      return;
    }
    
    await Log('backend', 'info', 'auth', 'Token verified successfully');
    
    res.status(200).json({
      success: true,
      message: 'Token is valid',
      data: {
        userId: validation.userId,
        email: validation.email,
        role: validation.role
      }
    });
    
  } catch (error: any) {
    await Log('backend', 'error', 'auth', `Token verification error: ${error.message}`);
    
    res.status(500).json({
      success: false,
      error: 'Token verification failed',
      message: error.message
    });
  }
});

export { router as authRoutes };