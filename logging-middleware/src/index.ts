/**
 * Main entry point for the AFFORDMED Logging Middleware
 * 
 * This file provides the main interface that developers will use to integrate
 * logging into their applications. It exports the essential `Log` function
 * along with helper functions for configuration and advanced usage.
 * 
 * The middleware automatically initializes with sensible defaults, so you can
 * start logging immediately without any setup.
 * 
 * @example
 * ```typescript
 * import { Log } from 'logging-middleware';
 * 
 * // Start logging right away - no setup required!
 * await Log("backend", "info", "service", "Application started");
 * ```
 */

import { Logger } from './logger';
import { LoggingConfig, Stack, Level, Package } from './types';

// ============================================================================
// DEFAULT CONFIGURATION
// ============================================================================

/**
 * Default configuration for the AFFORDMED logging middleware
 * 
 * These settings provide a good balance between reliability and performance.
 * You can override any of these values using the configuration functions.
 */
const DEFAULT_CONFIG: LoggingConfig = {
  apiUrl: 'http://20.244.56.144/evaluation-service',  // AFFORDMED test server
  timeout: 10000,                                      // 10 second timeout
  retryAttempts: 3,                                    // Try 3 times on failure
  retryDelay: 1000,                                    // Wait 1 second between retries
  enableConsoleLogging: true                           // Also log to console for debugging
};

// ============================================================================
// GLOBAL LOGGER INSTANCE
// ============================================================================

/**
 * Global logger instance used by the Log function
 * 
 * This is automatically initialized when the module is imported, so you
 * don't need to worry about creating or managing logger instances.
 */
let globalLogger: Logger | null = null;

// ============================================================================
// CONFIGURATION FUNCTIONS
// ============================================================================

/**
 * Initialize the global logger with custom configuration
 * 
 * Call this function if you want to customize the logging behavior before
 * making any log calls. If you don't call this, the middleware will use
 * sensible defaults.
 * 
 * @param config - Configuration options to override defaults
 * 
 * @example
 * ```typescript
 * import { initializeLogger, Log } from 'logging-middleware';
 * 
 * // Customize settings before logging
 * initializeLogger({
 *   timeout: 15000,        // Increase timeout for slow networks
 *   retryAttempts: 5,      // Try more times before giving up
 *   enableConsoleLogging: false  // Disable console output in production
 * });
 * 
 * // Now log with custom settings
 * await Log("backend", "info", "service", "Custom configuration applied");
 * ```
 */
export function initializeLogger(config?: Partial<LoggingConfig>): void {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  globalLogger = new Logger(finalConfig);
}

/**
 * Set the authentication token for the global logger
 * 
 * Call this function after obtaining a bearer token from the AFFORDMED
 * authentication API. All subsequent log calls will include this token.
 * 
 * @param token - The bearer token for authentication
 * 
 * @example
 * ```typescript
 * import { setAuthToken, Log } from 'logging-middleware';
 * 
 * // Set your AFFORDMED auth token
 * setAuthToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
 * 
 * // Now all logs will be authenticated
 * await Log("backend", "info", "auth", "Authentication configured");
 * ```
 */
export function setAuthToken(token: string): void {
  if (!globalLogger) {
    throw new Error('Logger not initialized. Call initializeLogger() first.');
  }
  
  if (!token || typeof token !== 'string') {
    throw new Error('Auth token must be a non-empty string');
  }
  
  globalLogger.setAuthToken(token);
}

/**
 * Update the configuration of the global logger
 * 
 * This allows you to change settings without reinitializing the logger.
 * Useful for dynamic configuration changes during runtime.
 * 
 * @param config - Partial configuration to update
 * 
 * @example
 * ```typescript
 * import { updateLoggerConfig, Log } from 'logging-middleware';
 * 
 * // Change settings on the fly
 * updateLoggerConfig({
 *   timeout: 30000,        // Increase timeout for slow operations
 *   enableConsoleLogging: true  // Enable console logging for debugging
 * });
 * 
 * // Log with new settings
 * await Log("backend", "debug", "config", "Configuration updated");
 * ```
 */
export function updateLoggerConfig(config: Partial<LoggingConfig>): void {
  if (!globalLogger) {
    throw new Error('Logger not initialized. Call initializeLogger() first.');
  }
  
  globalLogger.updateConfig(config);
}

// ============================================================================
// MAIN LOGGING FUNCTIONS
// ============================================================================

/**
 * Main Log function that matches the AFFORDMED requirements exactly
 * 
 * This is the primary function you'll use throughout your application.
 * It automatically handles initialization, validation, and error handling.
 * 
 * Function signature: Log(stack, level, package, message)
 * 
 * @param stack - The application layer: "backend" or "frontend"
 * @param level - The log severity: "debug", "info", "warn", "error", or "fatal"
 * @param packageName - The component name (see documentation for valid values)
 * @param message - A descriptive message about what happened
 * @returns Promise<any> - The response from the AFFORDMED logging API
 * 
 * @example
 * ```typescript
 * import { Log } from 'logging-middleware';
 * 
 * // Basic usage
 * await Log("backend", "info", "service", "User created successfully");
 * 
 * // Error logging
 * try {
 *   // ... some operation
 * } catch (error) {
 *   await Log("backend", "error", "handler", `Operation failed: ${error.message}`);
 * }
 * 
 * // Frontend logging
 * await Log("frontend", "warn", "api", "API request taking longer than expected");
 * ```
 */
export async function Log(
  stack: Stack,
  level: Level,
  packageName: Package,
  message: string
): Promise<any> {
  // Automatically initialize logger if not already done
  if (!globalLogger) {
    initializeLogger();
  }

  try {
    // Delegate to the global logger instance
    const response = await globalLogger!.log(stack, level, packageName, message);
    return response;
    
  } catch (error) {
    // Log the error to console for debugging
    console.error('Logging middleware failed:', error);
    
    // Return a fallback response to prevent application crashes
    // This ensures your app continues working even if logging fails
    return {
      logID: 'error',
      message: 'Logging failed - see console for details',
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * Synchronous version of the Log function for fire-and-forget scenarios
 * 
 * Use this when you want to log something but don't want to wait for the
 * response or handle potential errors. The logging happens in the background.
 * 
 * Note: This still makes async API calls internally, but doesn't block your code.
 * 
 * @param stack - The application layer
 * @param level - The log severity
 * @param packageName - The component name
 * @param message - A descriptive message
 * 
 * @example
 * ```typescript
 * import { LogSync } from 'logging-middleware';
 * 
 * // Fire and forget - don't wait for response
 * LogSync("backend", "debug", "utils", "Utility function called");
 * LogSync("frontend", "info", "utils", "Component rendered");
 * 
 * // Your code continues immediately
 * console.log("This runs right away!");
 * ```
 */
export function LogSync(
  stack: Stack,
  level: Level,
  packageName: Package,
  message: string
): void {
  // Fire and forget - don't wait for the response
  Log(stack, level, packageName, message).catch(error => {
    console.error('Background logging failed:', error);
  });
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get the current logger instance for advanced usage
 * 
 * Use this if you need access to advanced logger features that aren't
 * exposed through the main Log function.
 * 
 * @returns Logger | null - The current logger instance or null if not initialized
 * 
 * @example
 * ```typescript
 * import { getLogger } from 'logging-middleware';
 * 
 * const logger = getLogger();
 * if (logger) {
 *   // Access advanced features
 *   const config = logger.getConfig();
 *   console.log("Current timeout:", config.timeout);
 * }
 * ```
 */
export function getLogger(): Logger | null {
  return globalLogger;
}

/**
 * Check if the logger is ready to use
 * 
 * @returns boolean - True if the logger is initialized and ready
 * 
 * @example
 * ```typescript
 * import { isLoggerReady, Log } from 'logging-middleware';
 * 
 * if (isLoggerReady()) {
 *   console.log("Logger is ready!");
 *   await Log("backend", "info", "service", "Starting application");
 * } else {
 *   console.log("Logger is still initializing...");
 * }
 * ```
 */
export function isLoggerReady(): boolean {
  return globalLogger !== null && globalLogger.isReady();
}

// ============================================================================
// EXPORTS
// ============================================================================

// Export the Logger class for advanced usage
export { Logger };

// Export all types for consumers
export type { 
  LoggingConfig, 
  Stack, 
  Level, 
  Package, 
  LogRequest, 
  LogResponse 
};

// ============================================================================
// AUTO-INITIALIZATION
// ============================================================================

/**
 * Automatically initialize the logger with default configuration
 * 
 * This ensures the middleware is ready to use as soon as it's imported,
 * without requiring any setup code from the developer.
 */
initializeLogger();
