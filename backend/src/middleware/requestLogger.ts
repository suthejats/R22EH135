/**
 * Request logging middleware for the backend application
 * This middleware logs all incoming requests using the AFFORDMED logging middleware
 */

import { Request, Response, NextFunction } from 'express';
import { Log } from 'logging-middleware';

/**
 * Middleware to log incoming requests
 * Logs request details to the AFFORDMED logging service
 */
export const requestLogger = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Log the incoming request
    await Log('backend', 'info', 'middleware', `Incoming ${req.method} request to ${req.path} from ${req.ip}`);

    next();
  } catch (error) {
    // If logging fails, continue with the request
    console.error('Request logging error:', error);
    next();
  }
};
