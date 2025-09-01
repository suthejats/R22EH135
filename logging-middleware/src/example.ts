/**
 * Example usage of the AFFORDMED Logging Middleware
 * 
 * This file demonstrates various ways to use the logging middleware in real-world
 * scenarios. Each example shows best practices and common use cases.
 * 
 * To run these examples:
 * 1. Make sure you have a valid AFFORDMED auth token
 * 2. Update the token in the authenticationExample function
 * 3. Run: npx ts-node src/example.ts
 */

import { Log, LogSync, setAuthToken, initializeLogger } from './index';

// ============================================================================
// EXAMPLE 1: BASIC LOGGING USAGE
// ============================================================================

/**
 * Shows the simplest way to use the logging middleware
 * 
 * This example demonstrates the basic Log function call with different
 * log levels and packages. Perfect for getting started!
 */
export async function basicLoggingExample() {
  console.log('\n=== 🚀 Basic Logging Example ===');
  
  try {
    // Info level - general application flow
    await Log("backend", "info", "service", "Application started successfully");
    
    // Debug level - detailed information for developers
    await Log("backend", "debug", "config", "Configuration loaded from environment variables");
    
    // Warning level - something to watch out for
    await Log("backend", "warn", "cache", "Cache hit rate is below 80% - consider optimization");
    
    console.log('✅ Basic logging completed successfully!');
    
  } catch (error) {
    console.error('❌ Basic logging failed:', error);
  }
}

// ============================================================================
// EXAMPLE 2: ERROR HANDLING AND LOGGING
// ============================================================================

/**
 * Demonstrates how to log errors effectively
 * 
 * This example shows the proper way to log errors with context,
 * making debugging much easier in production.
 */
export async function errorLoggingExample() {
  console.log('\n=== 🚨 Error Logging Example ===');
  
  try {
    // Log the start of a critical operation
    await Log("backend", "info", "db", "Attempting to connect to database");
    
    // Simulate a database connection error
    throw new Error("Database connection timeout after 30 seconds");
    
  } catch (error: any) {
    // Log the error with detailed context
    await Log("backend", "error", "db", `Database operation failed: ${error.message}`);
    
    // Log additional debugging information
    await Log("backend", "debug", "db", "Connection timeout occurred at 14:30:15 UTC");
    
    // Log the recovery attempt
    await Log("backend", "info", "db", "Initiating database connection retry");
    
    console.log('✅ Error logging completed successfully!');
  }
}

// ============================================================================
// EXAMPLE 3: FRONTEND APPLICATION LOGGING
// ============================================================================

/**
 * Shows how to use the middleware in frontend applications
 * 
 * Frontend logging is great for tracking user interactions, API calls,
 * and debugging client-side issues.
 */
export async function frontendLoggingExample() {
  console.log('\n=== 🌐 Frontend Logging Example ===');
  
  try {
    // Log API request initiation
    await Log("frontend", "info", "api", "Initiating user data fetch from /api/users");
    
    // Simulate API response
    await Log("frontend", "info", "api", "User data received successfully - 25 users loaded");
    
    // Log user interaction
    await Log("frontend", "debug", "utils", "User clicked the 'Submit' button on registration form");
    
    // Log performance information
    await Log("frontend", "debug", "utils", "Component render time: 45ms");
    
    console.log('✅ Frontend logging completed successfully!');
    
  } catch (error) {
    console.error('❌ Frontend logging failed:', error);
  }
}

// ============================================================================
// EXAMPLE 4: STRATEGIC LOGGING THROUGHOUT CODEBASE
// ============================================================================

/**
 * Demonstrates comprehensive logging in a service layer
 * 
 * This example shows how to strategically place logging calls throughout
 * your application to create a complete audit trail.
 */
export async function strategicLoggingExample() {
  console.log('\n=== 🎯 Strategic Logging Example ===');
  
  try {
    // Service initialization
    await Log("backend", "info", "service", "UserService initializing with configuration");
    
    // Configuration loading
    await Log("backend", "debug", "config", "Loading user service configuration from database");
    
    // Database connection
    await Log("backend", "info", "db", "Connecting to user database on port 5432");
    
    // Business logic execution
    await Log("backend", "info", "service", "Processing user registration request for john.doe@example.com");
    
    // Validation steps
    await Log("backend", "debug", "service", "Validating user email format and uniqueness");
    
    // Success logging
    await Log("backend", "info", "service", "User registration completed successfully - ID: 12345");
    
    console.log('✅ Strategic logging completed successfully!');
    
  } catch (error: any) {
    // Comprehensive error logging with context
    await Log("backend", "error", "service", `User service error: ${error.message}`);
    await Log("backend", "debug", "service", "Error occurred during user registration process");
    await Log("backend", "debug", "service", "User data: { email: 'john.doe@example.com', name: 'John Doe' }");
    
    console.log('✅ Error logging completed successfully!');
  }
}

// ============================================================================
// EXAMPLE 5: SYNCHRONOUS LOGGING FOR NON-CRITICAL EVENTS
// ============================================================================

/**
 * Shows when to use LogSync instead of Log
 * 
 * Use LogSync for events that shouldn't block your application flow.
 * Great for performance monitoring and non-critical information.
 */
export function synchronousLoggingExample() {
  console.log('\n=== ⚡ Synchronous Logging Example ===');
  
  // Use LogSync for non-critical logging that shouldn't block execution
  LogSync("backend", "debug", "utils", "Utility function calculateTax() called with amount: $150.00");
  LogSync("frontend", "info", "utils", "Component UserProfile rendered successfully");
  LogSync("backend", "debug", "cache", "Cache miss for key: user:12345 - fetching from database");
  LogSync("frontend", "debug", "utils", "Form validation completed - 3 fields validated");
  
  console.log('✅ Synchronous logging completed (fire-and-forget)!');
  console.log('   Your application continues immediately without waiting for log responses.');
}

// ============================================================================
// EXAMPLE 6: AUTHENTICATION SETUP
// ============================================================================

/**
 * Shows how to configure the logger with authentication
 * 
 * This is essential for using the AFFORDMED test server.
 * You'll need to get your auth token from their authentication API first.
 */
export async function authenticationExample() {
  console.log('\n=== 🔐 Authentication Example ===');
  
  try {
    // Set authentication token (obtained from AFFORDMED auth API)
    // Replace this with your actual token!
    const authToken = 'your-actual-bearer-token-here';
    
    if (authToken === 'your-actual-bearer-token-here') {
      console.log('⚠️  Please update the authToken variable with your real token');
      console.log('   You can get this from: http://20.244.56.144/evaluation-service/auth');
      return;
    }
    
    setAuthToken(authToken);
    
    // Now all log calls will include the authentication header
    await Log("backend", "info", "auth", "Authentication token configured successfully");
    
    // Test authenticated logging
    await Log("backend", "debug", "auth", "Testing authenticated logging endpoint");
    
    console.log('✅ Authentication setup completed successfully!');
    
  } catch (error) {
    console.error('❌ Authentication setup failed:', error);
  }
}

// ============================================================================
// EXAMPLE 7: CUSTOM CONFIGURATION
// ============================================================================

/**
 * Demonstrates how to customize logger settings
 * 
 * This shows how to adjust timeouts, retry settings, and other
 * configuration options for different environments.
 */
export async function customConfigurationExample() {
  console.log('\n=== ⚙️  Custom Configuration Example ===');
  
  try {
    // Initialize with custom configuration
    initializeLogger({
      timeout: 15000,        // 15 seconds for slow networks
      retryAttempts: 5,      // Try 5 times before giving up
      retryDelay: 2000,      // Wait 2 seconds between retries
      enableConsoleLogging: true  // Keep console logging for debugging
    });
    
    // Test with custom configuration
    await Log("backend", "info", "config", "Custom configuration applied successfully");
    
    // Log the new settings
    await Log("backend", "debug", "config", "Timeout: 15s, Retries: 5, Delay: 2s");
    
    console.log('✅ Custom configuration applied successfully!');
    
  } catch (error) {
    console.error('❌ Custom configuration failed:', error);
  }
}

// ============================================================================
// EXAMPLE 8: REAL-WORLD SCENARIOS
// ============================================================================

/**
 * Shows practical logging patterns for common scenarios
 * 
 * These examples demonstrate logging patterns you'll actually use
 * in production applications.
 */
export async function realWorldScenariosExample() {
  console.log('\n=== 🌍 Real-World Scenarios Example ===');
  
  try {
    // E-commerce order processing
    await Log("backend", "info", "service", "Processing order #ORD-2024-001 for customer ID 56789");
    await Log("backend", "debug", "service", "Order total: $299.99, Items: 3, Shipping: Express");
    await Log("backend", "info", "db", "Saving order to database");
    await Log("backend", "info", "service", "Order #ORD-2024-001 processed successfully");
    
    // User authentication flow
    await Log("backend", "info", "auth", "User login attempt for email: user@example.com");
    await Log("backend", "debug", "auth", "Validating credentials against database");
    await Log("backend", "info", "auth", "User authentication successful - session created");
    
    // API rate limiting
    await Log("backend", "warn", "middleware", "Rate limit exceeded for IP: 192.168.1.100");
    await Log("backend", "debug", "middleware", "Current rate: 120 requests/minute, Limit: 100/minute");
    
    console.log('✅ Real-world scenarios completed successfully!');
    
  } catch (error) {
    console.error('❌ Real-world scenarios failed:', error);
  }
}

// ============================================================================
// MAIN EXECUTION FUNCTION
// ============================================================================

/**
 * Runs all examples to demonstrate the logging middleware capabilities
 * 
 * This function executes each example in sequence, showing different
 * aspects of the logging system.
 */
export async function runAllExamples() {
  console.log('🚀 Starting AFFORDMED Logging Middleware Examples...\n');
  console.log('This will demonstrate various logging scenarios and best practices.\n');
  
  try {
    // Run all examples
    await basicLoggingExample();
    await errorLoggingExample();
    await frontendLoggingExample();
    await strategicLoggingExample();
    synchronousLoggingExample(); // This one is synchronous
    await authenticationExample();
    await customConfigurationExample();
    await realWorldScenariosExample();
    
    console.log('\n🎉 All examples completed successfully!');
    console.log('\n📚 What you learned:');
    console.log('   • Basic logging with different levels and packages');
    console.log('   • Error handling and debugging techniques');
    console.log('   • Frontend vs backend logging strategies');
    console.log('   • Strategic logging throughout your codebase');
    console.log('   • Authentication and configuration setup');
    console.log('   • Real-world logging patterns');
    
    console.log('\n💡 Next steps:');
    console.log('   1. Get your AFFORDMED auth token');
    console.log('   2. Integrate logging into your application');
    console.log('   3. Use strategic logging for better debugging');
    console.log('   4. Monitor your logs in the AFFORDMED dashboard');
    
  } catch (error) {
    console.error('\n💥 Example execution failed:', error);
    console.log('\n🔧 Troubleshooting tips:');
    console.log('   • Check your internet connection');
    console.log('   • Verify your auth token is valid');
    console.log('   • Ensure the AFFORDMED server is accessible');
  }
}

// ============================================================================
// AUTO-EXECUTION
// ============================================================================

/**
 * Automatically run examples if this file is executed directly
 * 
 * This allows you to run: npx ts-node src/example.ts
 * Or import and run specific examples in your own code.
 */
if (require.main === module) {
  runAllExamples().catch(console.error);
}
