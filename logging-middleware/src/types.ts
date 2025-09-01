/**
 * Type definitions for the AFFORDMED Logging Middleware
 * 
 * This file defines all the data structures and types used throughout the logging system.
 * Each type is carefully designed to match the AFFORDMED API specifications exactly.
 */

// ============================================================================
// CORE LOGGING TYPES
// ============================================================================

/**
 * The application layer where the log is generated
 * 
 * Examples:
 * - "backend" - for server-side applications
 * - "frontend" - for client-side applications
 */
export type Stack = 'backend' | 'frontend';

/**
 * The severity level of the log message
 * 
 * Levels in order of increasing severity:
 * - "debug" - Detailed information for debugging
 * - "info" - General information about application flow
 * - "warn" - Warning messages that don't stop execution
 * - "error" - Error conditions that need attention
 * - "fatal" - Critical failures that may cause shutdown
 */
export type Level = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

// ============================================================================
// PACKAGE CLASSIFICATIONS
// ============================================================================

/**
 * Packages that can ONLY be used in backend applications
 * 
 * These represent server-side components and should never be used
 * in frontend logging calls.
 */
export type BackendOnlyPackage = 
  | 'cache'        // Caching layer operations
  | 'controller'   // Request controllers and handlers
  | 'cron_job'     // Scheduled background tasks
  | 'db'           // Database operations and queries
  | 'domain'       // Business logic and rules
  | 'handler'      // HTTP request handlers
  | 'repository'   // Data access layer
  | 'route'        // API routing and endpoints
  | 'service';     // Business services

/**
 * Packages that can ONLY be used in frontend applications
 * 
 * These represent client-side components and should never be used
 * in backend logging calls.
 */
export type FrontendOnlyPackage = 
  | 'api';         // API client operations

/**
 * Packages that can be used in BOTH backend and frontend applications
 * 
 * These represent shared functionality that exists in both layers.
 */
export type SharedPackage = 
  | 'auth'         // Authentication and authorization
  | 'config'       // Configuration management
  | 'middleware'   // Middleware components
  | 'utils';       // Utility functions

/**
 * Union type representing all valid package values
 * 
 * This type ensures that only valid package names can be used
 * when calling the logging functions.
 */
export type Package = BackendOnlyPackage | FrontendOnlyPackage | SharedPackage;

// ============================================================================
// API COMMUNICATION TYPES
// ============================================================================

/**
 * The data structure sent to the AFFORDMED logging API
 * 
 * This matches exactly what the test server expects to receive.
 */
export interface LogRequest {
  stack: Stack;        // Which application layer
  level: Level;        // How severe the log is
  package: Package;    // Which component generated it
  message: string;     // Human-readable description
}

/**
 * The response structure from the AFFORDMED logging API
 * 
 * This is what you'll receive after successfully logging a message.
 */
export interface LogResponse {
  logID: string;       // Unique identifier for the log entry
  message: string;     // Confirmation message from the server
}

// ============================================================================
// CONFIGURATION TYPES
// ============================================================================

/**
 * Configuration options for customizing the logging middleware behavior
 * 
 * All fields are optional and have sensible defaults.
 */
export interface LoggingConfig {
  /** The base URL of the AFFORDMED test server */
  apiUrl: string;
  
  /** Bearer token for API authentication (if required) */
  authToken?: string;
  
  /** How long to wait for API responses (in milliseconds) */
  timeout?: number;
  
  /** How many times to retry failed requests */
  retryAttempts?: number;
  
  /** How long to wait between retry attempts (in milliseconds) */
  retryDelay?: number;
  
  /** Whether to also log messages to the console for debugging */
  enableConsoleLogging?: boolean;
}

// ============================================================================
// VALIDATION TYPES
// ============================================================================

/**
 * Result of validating log parameters
 * 
 * Used internally to ensure all logging calls are valid
 * before sending them to the AFFORDMED server.
 */
export interface ValidationResult {
  /** Whether all parameters passed validation */
  isValid: boolean;
  
  /** List of validation errors (empty if validation passed) */
  errors: string[];
}
