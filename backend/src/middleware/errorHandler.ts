/**
 * Error handling middleware for the AFFORDMED evaluation
 * 
 * This middleware provides comprehensive error handling, logging,
 * and user-friendly error responses.
 */

import { Request, Response, NextFunction } from 'express';
import { Log } from 'logging-middleware';

// ============================================================================
// ERROR INTERFACES
// ============================================================================

interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
  code?: string;
}

interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

// ============================================================================
// ERROR HANDLER MIDDLEWARE
// ============================================================================

export const errorHandler = async (
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Determine error status code
    const statusCode = error.statusCode || 500;
    
    // Determine if this is an operational error
    const isOperational = error.isOperational !== false;
    
    // Log the error
    const logLevel = isOperational ? "warn" : "error";
    const logMessage = `Error ${statusCode}: ${error.message}`;
    
    await Log("backend", logLevel, "middleware", logMessage);
    
    // Log additional error details for debugging
    if (!isOperational) {
      await Log("backend", "error", "middleware", `Error stack: ${error.stack}`);
      await Log("backend", "error", "middleware", `Request URL: ${req.originalUrl}`);
      await Log("backend", "error", "middleware", `Request method: ${req.method}`);
      await Log("backend", "error", "middleware", `User agent: ${req.get('User-Agent')}`);
      await Log("backend", "error", "middleware", `IP address: ${req.ip || req.connection.remoteAddress}`);
    }

    // Prepare error response
    const errorResponse: any = {
      success: false,
      error: getErrorMessage(error, statusCode),
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      method: req.method
    };

    // Add validation errors if present
    if (error.code === 'VALIDATION_ERROR') {
      errorResponse.validationErrors = getValidationErrors(error);
    }

    // Add request ID if available
    if ((req as any).id) {
      errorResponse.requestId = (req as any).id;
    }

    // Add additional details in development
    if (process.env.NODE_ENV === 'development') {
      errorResponse.stack = error.stack;
      errorResponse.details = error.message;
    }

    // Send error response
    res.status(statusCode).json(errorResponse);

  } catch (logError: any) {
    // If logging fails, still send error response
    console.error('Error in error handler:', logError);
    
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      method: req.method
    });
  }
};

// ============================================================================
// ERROR UTILITY FUNCTIONS
// ============================================================================

/**
 * Gets user-friendly error message based on status code
 */
function getErrorMessage(error: AppError, statusCode: number): string {
  // If error has a custom message, use it
  if (error.message && error.message !== 'Error') {
    return error.message;
  }

  // Default messages based on status code
  switch (statusCode) {
    case 400:
      return 'Bad Request - The request could not be understood or contained invalid parameters';
    case 401:
      return 'Unauthorized - Authentication is required to access this resource';
    case 403:
      return 'Forbidden - You do not have permission to access this resource';
    case 404:
      return 'Not Found - The requested resource was not found';
    case 409:
      return 'Conflict - The request conflicts with the current state of the resource';
    case 422:
      return 'Unprocessable Entity - The request was well-formed but contains invalid parameters';
    case 429:
      return 'Too Many Requests - Rate limit exceeded, please try again later';
    case 500:
      return 'Internal Server Error - An unexpected error occurred on the server';
    case 502:
      return 'Bad Gateway - The server received an invalid response from an upstream server';
    case 503:
      return 'Service Unavailable - The server is temporarily unable to handle the request';
    case 504:
      return 'Gateway Timeout - The server did not receive a timely response from an upstream server';
    default:
      return 'An unexpected error occurred';
  }
}

/**
 * Extracts validation errors from error object
 */
function getValidationErrors(error: AppError): ValidationError[] {
  if (error.code === 'VALIDATION_ERROR' && (error as any).validationErrors) {
    return (error as any).validationErrors;
  }
  return [];
}

// ============================================================================
// CUSTOM ERROR CLASSES
// ============================================================================

/**
 * Custom error class for operational errors
 */
export class OperationalError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    
    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Custom error class for validation errors
 */
export class ValidationError extends OperationalError {
  public validationErrors: ValidationError[];

  constructor(message: string, validationErrors: ValidationError[], statusCode: number = 422) {
    super(message, statusCode);
    this.validationErrors = validationErrors;
    this.code = 'VALIDATION_ERROR';
  }
}

/**
 * Custom error class for authentication errors
 */
export class AuthenticationError extends OperationalError {
  constructor(message: string = 'Authentication failed') {
    super(message, 401);
    this.code = 'AUTHENTICATION_ERROR';
  }
}

/**
 * Custom error class for authorization errors
 */
export class AuthorizationError extends OperationalError {
  constructor(message: string = 'Insufficient permissions') {
    super(message, 403);
    this.code = 'AUTHORIZATION_ERROR';
  }
}

/**
 * Custom error class for not found errors
 */
export class NotFoundError extends OperationalError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
    this.code = 'NOT_FOUND_ERROR';
  }
}

/**
 * Custom error class for conflict errors
 */
export class ConflictError extends OperationalError {
  constructor(message: string = 'Resource conflict') {
    super(message, 409);
    this.code = 'CONFLICT_ERROR';
  }
}

/**
 * Custom error class for rate limit errors
 */
export class RateLimitError extends OperationalError {
  constructor(message: string = 'Rate limit exceeded') {
    super(message, 429);
    this.code = 'RATE_LIMIT_ERROR';
  }
}

// ============================================================================
// ASYNC ERROR WRAPPER
// ============================================================================

/**
 * Wraps async route handlers to catch errors and pass them to error handler
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// ============================================================================
// NOT FOUND HANDLER
// ============================================================================

/**
 * Handles 404 errors for undefined routes
 */
export const notFoundHandler = async (req: Request, res: Response, next: NextFunction) => {
  const error = new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`);
  next(error);
};

// ============================================================================
// VALIDATION ERROR CREATOR
// ============================================================================

/**
 * Creates a validation error with field-specific messages
 */
export function createValidationError(field: string, message: string, value?: any): ValidationError {
  return {
    field,
    message,
    value
  };
}

/**
 * Throws a validation error with multiple field errors
 */
export function throwValidationError(message: string, errors: ValidationError[]): never {
  throw new ValidationError(message, errors);
}
