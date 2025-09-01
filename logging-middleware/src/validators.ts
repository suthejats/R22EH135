/**
 * Validation utilities for the AFFORDMED Logging Middleware
 * 
 * This module ensures that all logging parameters meet the strict requirements
 * set by AFFORDMED. It validates everything before making API calls to prevent
 * errors and ensure compliance.
 */

import { Stack, Level, Package, ValidationResult } from './types';

// ============================================================================
// VALIDATION CONSTANTS
// ============================================================================

/** All valid stack values that can be used in logging */
const VALID_STACKS: Stack[] = ['backend', 'frontend'];

/** All valid log levels in order of increasing severity */
const VALID_LEVELS: Level[] = ['debug', 'info', 'warn', 'error', 'fatal'];

/** All valid package names that can be used in logging */
const VALID_PACKAGES: Package[] = [
  // Backend-only packages (server-side only)
  'cache', 'controller', 'cron_job', 'db', 'domain', 'handler', 'repository', 'route', 'service',
  // Frontend-only packages (client-side only)
  'api',
  // Shared packages (both backend and frontend)
  'auth', 'config', 'middleware', 'utils'
];

/** Maximum allowed length for log messages */
const MAX_MESSAGE_LENGTH = 1000;

// ============================================================================
// INDIVIDUAL VALIDATION FUNCTIONS
// ============================================================================

/**
 * Validates if a stack value is valid according to AFFORDMED specifications
 * 
 * @param stack - The stack value to validate
 * @returns ValidationResult with validation status and any errors
 * 
 * @example
 * ```typescript
 * const result = validateStack("backend");
 * if (result.isValid) {
 *   console.log("Stack is valid!");
 * } else {
 *   console.error("Stack validation failed:", result.errors);
 * }
 * ```
 */
export function validateStack(stack: string): ValidationResult {
  // Check if stack exists and is a string
  if (!stack || typeof stack !== 'string') {
    return {
      isValid: false,
      errors: ['Stack must be a non-empty string']
    };
  }
  
  // Check if stack is one of the allowed values
  if (!VALID_STACKS.includes(stack as Stack)) {
    return {
      isValid: false,
      errors: [
        `Invalid stack value: "${stack}"`,
        `Must be one of: ${VALID_STACKS.map(s => `"${s}"`).join(', ')}`
      ]
    };
  }
  
  return { isValid: true, errors: [] };
}

/**
 * Validates if a level value is valid according to AFFORDMED specifications
 * 
 * @param level - The level value to validate
 * @returns ValidationResult with validation status and any errors
 * 
 * @example
 * ```typescript
 * const result = validateLevel("info");
 * if (!result.isValid) {
 *   console.error("Level validation failed:", result.errors);
 * }
 * ```
 */
export function validateLevel(level: string): ValidationResult {
  // Check if level exists and is a string
  if (!level || typeof level !== 'string') {
    return {
      isValid: false,
      errors: ['Level must be a non-empty string']
    };
  }
  
  // Check if level is one of the allowed values
  if (!VALID_LEVELS.includes(level as Level)) {
    return {
      isValid: false,
      errors: [
        `Invalid level value: "${level}"`,
        `Must be one of: ${VALID_LEVELS.map(l => `"${l}"`).join(', ')}`
      ]
    };
  }
  
  return { isValid: true, errors: [] };
}

/**
 * Validates if a package value is valid according to AFFORDMED specifications
 * 
 * @param packageName - The package value to validate
 * @returns ValidationResult with validation status and any errors
 * 
 * @example
 * ```typescript
 * const result = validatePackage("service");
 * if (result.isValid) {
 *   console.log("Package is valid!");
 * }
 * ```
 */
export function validatePackage(packageName: string): ValidationResult {
  // Check if package exists and is a string
  if (!packageName || typeof packageName !== 'string') {
    return {
      isValid: false,
      errors: ['Package must be a non-empty string']
    };
  }
  
  // Check if package is one of the allowed values
  if (!VALID_PACKAGES.includes(packageName as Package)) {
    return {
      isValid: false,
      errors: [
        `Invalid package value: "${packageName}"`,
        `Must be one of: ${VALID_PACKAGES.map(p => `"${p}"`).join(', ')}`
      ]
    };
  }
  
  return { isValid: true, errors: [] };
}

/**
 * Validates if a message value is valid and meaningful
 * 
 * @param message - The message value to validate
 * @returns ValidationResult with validation status and any errors
 * 
 * @example
 * ```typescript
 * const result = validateMessage("User login successful");
 * if (!result.isValid) {
 *   console.error("Message validation failed:", result.errors);
 * }
 * ```
 */
export function validateMessage(message: string): ValidationResult {
  // Check if message exists and is a string
  if (!message || typeof message !== 'string') {
    return {
      isValid: false,
      errors: ['Message must be a non-empty string']
    };
  }
  
  // Check if message contains only whitespace
  if (message.trim().length === 0) {
    return {
      isValid: false,
      errors: ['Message cannot be empty or contain only whitespace']
    };
  }
  
  // Check if message is too long
  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      isValid: false,
      errors: [
        `Message is too long: ${message.length} characters`,
        `Maximum allowed length is ${MAX_MESSAGE_LENGTH} characters`
      ]
    };
  }
  
  return { isValid: true, errors: [] };
}

// ============================================================================
// COMPATIBILITY VALIDATION
// ============================================================================

/**
 * Validates if a package can be used with a specific stack
 * 
 * This prevents using backend-only packages in frontend code and vice versa.
 * 
 * @param stack - The stack value (backend/frontend)
 * @param packageName - The package value to check
 * @returns ValidationResult with validation status and any errors
 * 
 * @example
 * ```typescript
 * // This will fail - 'db' is backend-only
 * const result = validateStackPackageCompatibility('frontend', 'db');
 * if (!result.isValid) {
 *   console.error("Compatibility check failed:", result.errors);
 * }
 * ```
 */
export function validateStackPackageCompatibility(
  stack: Stack, 
  packageName: Package
): ValidationResult {
  // Packages that can ONLY be used in backend applications
  const BACKEND_ONLY_PACKAGES: Package[] = [
    'cache', 'controller', 'cron_job', 'db', 'domain', 
    'handler', 'repository', 'route', 'service'
  ];
  
  // Packages that can ONLY be used in frontend applications
  const FRONTEND_ONLY_PACKAGES: Package[] = ['api'];
  
  // Check if frontend is trying to use a backend-only package
  if (stack === 'frontend' && BACKEND_ONLY_PACKAGES.includes(packageName)) {
    return {
      isValid: false,
      errors: [
        `Package '${packageName}' can only be used in backend applications`,
        `You're currently logging from the '${stack}' stack`
      ]
    };
  }
  
  // Check if backend is trying to use a frontend-only package
  if (stack === 'backend' && FRONTEND_ONLY_PACKAGES.includes(packageName)) {
    return {
      isValid: false,
      errors: [
        `Package '${packageName}' can only be used in frontend applications`,
        `You're currently logging from the '${stack}' stack`
      ]
    };
  }
  
  return { isValid: true, errors: [] };
}

// ============================================================================
// COMPREHENSIVE VALIDATION
// ============================================================================

/**
 * Comprehensive validation of all log parameters
 * 
 * This is the main validation function that checks everything at once.
 * It validates individual parameters first, then checks compatibility.
 * 
 * @param stack - The stack value to validate
 * @param level - The level value to validate
 * @param packageName - The package value to validate
 * @param message - The message value to validate
 * @returns ValidationResult with validation status and any errors
 * 
 * @example
 * ```typescript
 * const result = validateLogParameters(
 *   "backend", "info", "service", "User created successfully"
 * );
 * 
 * if (result.isValid) {
 *   // All good, proceed with logging
 *   await Log(stack, level, packageName, message);
 * } else {
 *   // Handle validation errors
 *   console.error("Validation failed:", result.errors);
 * }
 * ```
 */
export function validateLogParameters(
  stack: string,
  level: string,
  packageName: string,
  message: string
): ValidationResult {
  const allErrors: string[] = [];
  
  // Step 1: Validate individual parameters
  const stackValidation = validateStack(stack);
  const levelValidation = validateLevel(level);
  const packageValidation = validatePackage(packageName);
  const messageValidation = validateMessage(message);
  
  // Collect all validation errors
  if (!stackValidation.isValid) {
    allErrors.push(...stackValidation.errors);
  }
  
  if (!levelValidation.isValid) {
    allErrors.push(...levelValidation.errors);
  }
  
  if (!packageValidation.isValid) {
    allErrors.push(...packageValidation.errors);
  }
  
  if (!messageValidation.isValid) {
    allErrors.push(...messageValidation.errors);
  }
  
  // Step 2: If all individual validations pass, check compatibility
  if (allErrors.length === 0) {
    const compatibilityValidation = validateStackPackageCompatibility(
      stack as Stack,
      packageName as Package
    );
    
    if (!compatibilityValidation.isValid) {
      allErrors.push(...compatibilityValidation.errors);
    }
  }
  
  // Return the final validation result
  return {
    isValid: allErrors.length === 0,
    errors: allErrors
  };
}
