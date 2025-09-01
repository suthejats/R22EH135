/**
 * Authentication middleware for the backend application
 * This middleware handles JWT token verification and user authentication
 */

import { Request, Response, NextFunction } from 'express';
import { Log } from 'logging-middleware';
import { verifyToken } from '../services/authService';
import { userRepository } from '../models/User';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

/**
 * Middleware to authenticate JWT tokens
 * Verifies the Bearer token and attaches user info to the request
 */
export const authMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      await Log('backend', 'warn', 'auth', 'Authentication failed: No valid Bearer token provided');
      res.status(401).json({
        success: false,
        message: 'Access denied. No valid token provided.',
        code: 'NO_TOKEN'
      });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify the token
    const tokenValidation = verifyToken(token);

    if (!tokenValidation.isValid) {
      await Log('backend', 'warn', 'auth', `Authentication failed: Invalid token - ${tokenValidation.error}`);
      res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token.',
        code: 'INVALID_TOKEN'
      });
      return;
    }

    // Get user from repository
    const user = await userRepository.findById(tokenValidation.payload!.userId);

    if (!user) {
      await Log('backend', 'warn', 'auth', `Authentication failed: User not found - ${tokenValidation.payload!.userId}`);
      res.status(401).json({
        success: false,
        message: 'Access denied. User not found.',
        code: 'USER_NOT_FOUND'
      });
      return;
    }

    if (!user.isActive) {
      await Log('backend', 'warn', 'auth', `Authentication failed: User inactive - ${user.id}`);
      res.status(401).json({
        success: false,
        message: 'Access denied. Account is inactive.',
        code: 'ACCOUNT_INACTIVE'
      });
      return;
    }

    // Attach user to request
    req.user = user;

    await Log('backend', 'info', 'auth', `User authenticated successfully: ${user.email}`);
    next();

  } catch (error) {
    await Log('backend', 'error', 'auth', `Authentication middleware error: ${error}`);
    res.status(500).json({
      success: false,
      message: 'Internal server error during authentication.',
      code: 'AUTH_ERROR'
    });
  }
};

/**
 * Middleware to check if user has required role
 * Must be used after authMiddleware
 */
export const requireRole = (requiredRole: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
        code: 'AUTH_REQUIRED'
      });
      return;
    }

    const userRole = req.user.role;
    const roleHierarchy = ['user', 'moderator', 'admin'];

    const userRoleIndex = roleHierarchy.indexOf(userRole);
    const requiredRoleIndex = roleHierarchy.indexOf(requiredRole);

    if (userRoleIndex < requiredRoleIndex) {
      Log('backend', 'warn', 'auth', `Access denied: User ${req.user.email} (${userRole}) attempted to access ${requiredRole} resource`);
      res.status(401).json({
        success: false,
        message: 'Access denied. Insufficient permissions.',
        code: 'INSUFFICIENT_PERMISSIONS'
      });
      return;
    }

    next();
  };
};
