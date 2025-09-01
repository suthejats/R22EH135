/**
 * Simplified User management routes for AFFORDMED evaluation
 * 
 * This module handles basic user CRUD operations with authentication
 * and AFFORDMED logging integration.
 */

import { Router, Request, Response } from 'express';
import { Log } from 'logging-middleware';
import { userRepository, ICreateUser, IUpdateUser, UserRole } from '../models/User';

const router = Router();

// ============================================================================
// MIDDLEWARE
// ============================================================================

/**
 * Authenticates user from JWT token
 */
async function authenticateUser(req: Request, res: Response, next: Function) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      await Log('backend', 'warn', 'auth', 'User route access attempted without valid token');
      
      res.status(401).json({
        success: false,
        error: 'Access denied. No valid token provided.'
      });
      return;
    }
    
    const token = authHeader.substring(7);
    const { verifyToken } = await import('../services/authService');
    const tokenValidation = verifyToken(token);
    
    if (!tokenValidation.isValid || !tokenValidation.payload?.userId) {
      await Log('backend', 'warn', 'auth', 'User route access attempted with invalid token');

      res.status(401).json({
        success: false,
        error: 'Access denied. Invalid token.'
      });
      return;
    }

    // Get user from repository
    const user = await userRepository.findById(tokenValidation.payload!.userId);

    if (!user) {
      await Log('backend', 'warn', 'auth', `User not found: ${tokenValidation.payload!.userId}`);
      
      res.status(401).json({
        success: false,
        error: 'Access denied. User not found.'
      });
      return;
    }
    
    // Attach user to request
    req.user = user;
    next();
    
  } catch (error: any) {
    await Log('backend', 'error', 'auth', `Authentication error: ${error.message}`);
    
    res.status(500).json({
      success: false,
      error: 'Authentication failed',
      message: error.message
    });
  }
}

/**
 * Checks if user has required role
 */
function requireRole(requiredRole: UserRole) {
  return (req: Request, res: Response, next: Function) => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required.'
      });
      return;
    }
    
    const userRole = req.user.role;
    const roleHierarchy = [UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN];
    
    const userRoleIndex = roleHierarchy.indexOf(userRole);
    const requiredRoleIndex = roleHierarchy.indexOf(requiredRole);
    
    if (userRoleIndex < requiredRoleIndex) {
      Log('backend', 'warn', 'auth', `Access denied: User ${req.user.email} (${userRole}) attempted to access ${requiredRole} resource`);
      
      res.status(403).json({
        success: false,
        error: 'Access denied. Insufficient permissions.'
      });
      return;
    }
    
    next();
  };
}

// ============================================================================
// USER ROUTES
// ============================================================================

/**
 * GET /api/users
 * Get list of users (moderator+ required)
 */
router.get('/', authenticateUser, requireRole(UserRole.MODERATOR), async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, role, isActive } = req.query;
    
    await Log('backend', 'info', 'user', `User list requested by: ${req.user.email}`);
    
    const filters = {
      role: role as UserRole | undefined,
      isActive: isActive !== undefined ? isActive === 'true' : undefined
    };
    
    const users = await userRepository.findAll({
      page: Number(page),
      limit: Number(limit),
      ...filters
    });
    
    res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      data: users
    });
    
  } catch (error: any) {
    await Log('backend', 'error', 'user', `Failed to retrieve users: ${error.message}`);
    
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve users',
      message: error.message
    });
  }
});

/**
 * GET /api/users/:id
 * Get user by ID
 */
router.get('/:id', authenticateUser, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Users can only access their own profile unless they're moderator+
    if (req.user.role === UserRole.USER && req.user.id !== id) {
      await Log('backend', 'warn', 'user', `User ${req.user.email} attempted to access another user's profile: ${id}`);
      
      res.status(403).json({
        success: false,
        error: 'Access denied. You can only access your own profile.'
      });
      return;
    }
    
    await Log('backend', 'info', 'user', `User profile requested: ${id} by ${req.user.email}`);
    
    const user = await userRepository.findById(id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found'
      });
      return;
    }
    
    res.status(200).json({
      success: true,
      message: 'User retrieved successfully',
      data: user
    });
    
  } catch (error: any) {
    await Log('backend', 'error', 'user', `Failed to retrieve user ${req.params.id}: ${error.message}`);
    
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve user',
      message: error.message
    });
  }
});

/**
 * POST /api/users
 * Create new user (admin only)
 */
router.post('/', authenticateUser, requireRole(UserRole.ADMIN), async (req: Request, res: Response) => {
  try {
    const userData: ICreateUser = req.body;
    
    await Log('backend', 'info', 'user', `User creation requested by admin: ${req.user.email}`);
    
    const user = await userRepository.create(userData);
    
    await Log('backend', 'info', 'user', `User created successfully: ${user.email} by admin: ${req.user.email}`);
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });
    
  } catch (error: any) {
    await Log('backend', 'error', 'user', `Failed to create user: ${error.message}`);
    
    res.status(400).json({
      success: false,
      error: 'Failed to create user',
      message: error.message
    });
  }
});

/**
 * PUT /api/users/:id
 * Update user
 */
router.put('/:id', authenticateUser, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData: IUpdateUser = req.body;
    
    // Users can only update their own profile unless they're moderator+
    if (req.user.role === UserRole.USER && req.user.id !== id) {
      await Log('backend', 'warn', 'user', `User ${req.user.email} attempted to update another user: ${id}`);
      
      res.status(403).json({
        success: false,
        error: 'Access denied. You can only update your own profile.'
      });
      return;
    }
    
    await Log('backend', 'info', 'user', `User update requested: ${id} by ${req.user.email}`);
    
    const user = await userRepository.update(id, updateData);
    
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found'
      });
      return;
    }
    
    await Log('backend', 'info', 'user', `User updated successfully: ${user.email} by ${req.user.email}`);
    
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
    
  } catch (error: any) {
    await Log('backend', 'error', 'user', `Failed to update user ${req.params.id}: ${error.message}`);
    
    res.status(400).json({
      success: false,
      error: 'Failed to update user',
      message: error.message
    });
  }
});

export { router as userRoutes };