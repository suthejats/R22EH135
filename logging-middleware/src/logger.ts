/**
 * Core Logger class for the AFFORDMED Logging Middleware
 * 
 * This class handles all the heavy lifting of communicating with the AFFORDMED
 * test server. It manages HTTP requests, authentication, retries, and provides
 * a clean interface for logging messages.
 * 
 * Key Features:
 * - Automatic retry on network failures
 * - Bearer token authentication
 * - Configurable timeouts and retry settings
 * - Console logging for debugging
 * - Comprehensive error handling
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { LogRequest, LogResponse, LoggingConfig, Stack, Level, Package } from './types';
import { validateLogParameters } from './validators';

// ============================================================================
// DEFAULT CONFIGURATION
// ============================================================================

/** Sensible defaults for the logging middleware */
const DEFAULT_LOGGER_CONFIG = {
  timeout: 10000,           // 10 seconds
  retryAttempts: 3,         // Try 3 times before giving up
  retryDelay: 1000,         // Wait 1 second between retries
  enableConsoleLogging: true // Also log to console for debugging
} as const;

// ============================================================================
// MAIN LOGGER CLASS
// ============================================================================

/**
 * Logger class that provides logging functionality by making API calls to the AFFORDMED test server
 * 
 * This is the main class that developers will interact with. It handles all the
 * complexity of HTTP communication, authentication, and error handling.
 * 
 * @example
 * ```typescript
 * // Create a logger with custom settings
 * const logger = new Logger({
 *   apiUrl: 'http://your-server.com',
 *   timeout: 15000,
 *   retryAttempts: 5
 * });
 * 
 * // Log a message
 * await logger.log("backend", "info", "service", "User created successfully");
 * ```
 */
export class Logger {
  private readonly axiosInstance: AxiosInstance;
  private config: LoggingConfig;
  private isInitialized: boolean = false;

  /**
   * Creates a new Logger instance
   * 
   * @param config - Configuration options for the logger
   * 
   * @example
   * ```typescript
   * const logger = new Logger({
   *   apiUrl: 'http://20.244.56.144/evaluation-service',
   *   authToken: 'your-bearer-token',
   *   timeout: 20000
   * });
   * ```
   */
  constructor(config: LoggingConfig) {
    // Merge user config with defaults
    this.config = {
      ...DEFAULT_LOGGER_CONFIG,
      ...config
    };

    // Create and configure the HTTP client
    this.axiosInstance = this.createAxiosInstance();
    
    // Set up request interceptors for authentication
    this.setupRequestInterceptors();
    
    this.isInitialized = true;
  }

  // ============================================================================
  // PUBLIC METHODS
  // ============================================================================

  /**
   * Sets the authentication token for API requests
   * 
   * Call this method after obtaining a bearer token from the AFFORDMED auth API.
   * 
   * @param token - The bearer token for authentication
   * 
   * @example
   * ```typescript
   * // After getting token from AFFORDMED
   * logger.setAuthToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
   * ```
   */
  setAuthToken(token: string): void {
    if (!token || typeof token !== 'string') {
      throw new Error('Auth token must be a non-empty string');
    }
    
    this.config.authToken = token;
  }

  /**
   * Updates the configuration of the logger
   * 
   * This allows you to change settings without creating a new logger instance.
   * 
   * @param newConfig - Partial configuration to update
   * 
   * @example
   * ```typescript
   * // Increase timeout for slow networks
   * logger.updateConfig({ timeout: 30000 });
   * 
   * // Disable console logging in production
   * logger.updateConfig({ enableConsoleLogging: false });
   * ```
   */
  updateConfig(newConfig: Partial<LoggingConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // Update axios instance if relevant settings changed
    this.updateAxiosInstance(newConfig);
  }

  /**
   * Logs a message by making an API call to the AFFORDMED test server
   * 
   * This is the main method that developers will use. It validates all parameters,
   * makes the HTTP request, and handles any errors gracefully.
   * 
   * @param stack - The stack type (backend/frontend)
   * @param level - The log level (debug/info/warn/error/fatal)
   * @param packageName - The package name where the log is generated
   * @param message - The log message
   * @returns Promise<LogResponse> - The response from the logging API
   * 
   * @example
   * ```typescript
   * try {
   *   const response = await logger.log(
   *     "backend", 
   *     "info", 
   *     "service", 
   *     "User authentication successful"
   *   );
   *   console.log("Log ID:", response.logID);
   * } catch (error) {
   *   console.error("Logging failed:", error.message);
   * }
   * ```
   */
  async log(
    stack: Stack,
    level: Level,
    packageName: Package,
    message: string
  ): Promise<LogResponse> {
    // Step 1: Validate all parameters before making any API calls
    const validation = validateLogParameters(stack, level, packageName, message);
    if (!validation.isValid) {
      const errorMessage = `Invalid log parameters: ${validation.errors.join(', ')}`;
      throw new Error(errorMessage);
    }

    // Step 2: Create the log request payload
    const logRequest: LogRequest = {
      stack,
      level,
      package: packageName,
      message
    };

    // Step 3: Log to console if enabled (for debugging)
    if (this.config.enableConsoleLogging) {
      this.logToConsole(stack, level, packageName, message);
    }

    // Step 4: Make the API call with retry logic
    return this.makeLogRequest(logRequest);
  }

  /**
   * Checks if the logger is properly initialized and ready to use
   * 
   * @returns boolean - True if the logger is initialized and ready
   * 
   * @example
   * ```typescript
   * if (logger.isReady()) {
   *   console.log("Logger is ready to use!");
   * } else {
   *   console.log("Logger is still initializing...");
   * }
   * ```
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Gets the current configuration (read-only copy)
   * 
   * @returns LoggingConfig - The current configuration
   * 
   * @example
   * ```typescript
   * const config = logger.getConfig();
   * console.log("Current timeout:", config.timeout);
   * console.log("API URL:", config.apiUrl);
   * ```
   */
  getConfig(): LoggingConfig {
    return { ...this.config };
  }

  // ============================================================================
  // PRIVATE HELPER METHODS
  // ============================================================================

  /**
   * Creates and configures the axios HTTP client
   */
  private createAxiosInstance(): AxiosInstance {
    return axios.create({
      baseURL: this.config.apiUrl,
      timeout: this.config.timeout,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'AFFORDMED-Logging-Middleware/1.0.0'
      }
    });
  }

  /**
   * Sets up request interceptors for authentication
   */
  private setupRequestInterceptors(): void {
    this.axiosInstance.interceptors.request.use(
      (config) => {
        // Add authentication header if token is available
        if (this.config.authToken) {
          config.headers.Authorization = `Bearer ${this.config.authToken}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );
  }

  /**
   * Updates the axios instance when configuration changes
   */
  private updateAxiosInstance(newConfig: Partial<LoggingConfig>): void {
    if (newConfig.apiUrl) {
      this.axiosInstance.defaults.baseURL = newConfig.apiUrl;
    }
    
    if (newConfig.timeout) {
      this.axiosInstance.defaults.timeout = newConfig.timeout;
    }
  }

  /**
   * Makes the actual API request to the logging server with retry logic
   * 
   * This method handles all the complexity of HTTP communication, including
   * automatic retries on network failures and proper error handling.
   * 
   * @param logRequest - The log request payload
   * @returns Promise<LogResponse> - The response from the logging API
   */
  private async makeLogRequest(logRequest: LogRequest): Promise<LogResponse> {
    let lastError: Error | null = null;

    // Try the request multiple times based on configuration
    for (let attempt = 1; attempt <= this.config.retryAttempts!; attempt++) {
      try {
        const response: AxiosResponse<LogResponse> = await this.axiosInstance.post(
          '/logs',
          logRequest
        );

        return response.data;
        
      } catch (error: any) {
        lastError = error;
        
        // Don't retry on client errors (4xx) - these are usually permanent
        if (error.response && error.response.status >= 400 && error.response.status < 500) {
          const errorMessage = this.formatApiError(error);
          throw new Error(errorMessage);
        }

        // Log retry attempt for debugging
        if (this.config.enableConsoleLogging) {
          console.warn(
            `Logging API attempt ${attempt}/${this.config.retryAttempts} failed:`,
            error.message
          );
        }

        // Wait before retrying (except on the last attempt)
        if (attempt < this.config.retryAttempts!) {
          await this.delay(this.config.retryDelay!);
        }
      }
    }

    // All retry attempts failed
    const errorMessage = `Logging API failed after ${this.config.retryAttempts} attempts. Last error: ${lastError?.message}`;
    throw new Error(errorMessage);
  }

  /**
   * Formats API errors into human-readable messages
   */
  private formatApiError(error: any): string {
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message || error.message;
      return `Logging API error (${status}): ${message}`;
    }
    
    return `Logging API error: ${error.message}`;
  }

  /**
   * Logs the message to console for debugging purposes
   * 
   * This provides immediate feedback during development and helps with
   * troubleshooting when the AFFORDMED server is unavailable.
   */
  private logToConsole(stack: Stack, level: Level, packageName: Package, message: string): void {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] [${level.toUpperCase()}] [${stack}/${packageName}] ${message}`;
    
    // Use appropriate console method based on log level
    switch (level) {
      case 'debug':
        console.debug(logEntry);
        break;
      case 'info':
        console.info(logEntry);
        break;
      case 'warn':
        console.warn(logEntry);
        break;
      case 'error':
      case 'fatal':
        console.error(logEntry);
        break;
      default:
        console.log(logEntry);
    }
  }

  /**
   * Creates a delay for retry logic
   * 
   * @param ms - Milliseconds to delay
   * @returns Promise that resolves after the delay
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
