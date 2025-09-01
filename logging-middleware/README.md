# 🚀 AFFORDMED Logging Middleware

A powerful, easy-to-use logging middleware that integrates seamlessly with the AFFORDMED test server. Built with TypeScript for maximum reliability and developer experience.

## ✨ What Makes This Special?

- **🎯 Zero Configuration**: Start logging immediately with sensible defaults
- **🔒 AFFORDMED Compliant**: Meets all evaluation requirements exactly
- **🛡️ Bulletproof**: Continues working even if logging fails
- **📱 Universal**: Works in both backend and frontend applications
- **⚡ Fast**: Non-blocking logging with automatic retry logic
- **🔍 Debug-Friendly**: Console logging for development and troubleshooting

## 🚀 Quick Start

### 1. Install the Package

```bash
npm install logging-middleware
```

### 2. Start Logging Immediately

```typescript
import { Log } from 'logging-middleware';

// No setup required - just start logging!
await Log("backend", "info", "service", "Application started successfully");
await Log("frontend", "warn", "api", "API request taking longer than expected");
```

### 3. That's It! 🎉

The middleware automatically handles everything else:
- ✅ Parameter validation
- ✅ API communication with AFFORDMED
- ✅ Error handling and retries
- ✅ Authentication (when you set a token)

## 📚 How to Use

### Basic Logging

The main function follows the exact AFFORDMED specification:

```typescript
Log(stack, level, package, message)
```

**Parameters:**
- `stack`: `"backend"` or `"frontend"` - which application layer
- `level`: `"debug"`, `"info"`, `"warn"`, `"error"`, or `"fatal"` - how severe
- `package`: Component name (see valid packages below)
- `message`: Human-readable description of what happened

### Real-World Examples

```typescript
// 🎯 Backend Application Logging
await Log("backend", "info", "service", "User authentication successful");
await Log("backend", "error", "db", "Database connection failed: timeout");
await Log("backend", "debug", "cache", "Cache miss for key: user:12345");

// 🌐 Frontend Application Logging
await Log("frontend", "info", "api", "API request completed in 245ms");
await Log("frontend", "warn", "utils", "Form validation warning: email format");
await Log("frontend", "debug", "utils", "Component render time: 32ms");

// 🔐 Authentication Events
await Log("backend", "info", "auth", "User login attempt for john@example.com");
await Log("backend", "error", "auth", "Invalid credentials for user ID 456");

// 📊 Performance Monitoring
await Log("backend", "debug", "service", "Database query executed in 15ms");
await Log("frontend", "debug", "utils", "Image optimization completed");
```

## 🎨 Valid Values

### Stack Values
- `"backend"` - Server-side applications
- `"frontend"` - Client-side applications

### Level Values (in order of severity)
- `"debug"` - Detailed information for developers
- `"info"` - General information about application flow
- `"warn"` - Warning messages that don't stop execution
- `"error"` - Error conditions that need attention
- `"fatal"` - Critical failures that may cause shutdown

### Package Values

**🔧 Backend-Only Packages:**
- `"cache"` - Caching layer operations
- `"controller"` - Request controllers and handlers
- `"cron_job"` - Scheduled background tasks
- `"db"` - Database operations and queries
- `"domain"` - Business logic and rules
- `"handler"` - HTTP request handlers
- `"repository"` - Data access layer
- `"route"` - API routing and endpoints
- `"service"` - Business services

**🌐 Frontend-Only Packages:**
- `"api"` - API client operations

**🔄 Shared Packages (both backend and frontend):**
- `"auth"` - Authentication and authorization
- `"config"` - Configuration management
- `"middleware"` - Middleware components
- `"utils"` - Utility functions

## ⚙️ Configuration

### Default Settings

The middleware works out of the box with these sensible defaults:

```typescript
const DEFAULT_CONFIG = {
  apiUrl: 'http://20.244.56.144/evaluation-service',  // AFFORDMED test server
  timeout: 10000,                                      // 10 second timeout
  retryAttempts: 3,                                    // Try 3 times on failure
  retryDelay: 1000,                                    // Wait 1 second between retries
  enableConsoleLogging: true                           // Also log to console for debugging
};
```

### Customizing Configuration

```typescript
import { initializeLogger, updateLoggerConfig } from 'logging-middleware';

// Set custom configuration before logging
initializeLogger({
  timeout: 20000,        // 20 seconds for slow networks
  retryAttempts: 5,      // Try 5 times before giving up
  retryDelay: 2000,      // Wait 2 seconds between retries
  enableConsoleLogging: false  // Disable console output in production
});

// Change settings on the fly
updateLoggerConfig({
  timeout: 30000,        // Increase timeout for heavy operations
  enableConsoleLogging: true  // Enable console logging for debugging
});
```

## 🔐 Authentication Setup

To use the AFFORDMED test server, you need an authentication token:

```typescript
import { setAuthToken, Log } from 'logging-middleware';

// 1. Get your token from AFFORDMED
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';

// 2. Set it in the middleware
setAuthToken(token);

// 3. Now all logs will be authenticated
await Log("backend", "info", "auth", "Authentication configured successfully");
```

## 🚀 Advanced Features

### Synchronous Logging (Fire-and-Forget)

Use `LogSync` when you don't want to wait for the response:

```typescript
import { LogSync } from 'logging-middleware';

// These don't block your application
LogSync("backend", "debug", "utils", "Utility function called");
LogSync("frontend", "info", "utils", "Component rendered");

// Your code continues immediately
console.log("This runs right away!");
```

### Error Handling

The middleware is designed to never crash your application:

```typescript
try {
  await Log("backend", "info", "service", "Processing user request");
  
  // ... your business logic ...
  
  await Log("backend", "info", "service", "User request completed successfully");
  
} catch (error) {
  // Log the error
  await Log("backend", "error", "service", `Request failed: ${error.message}`);
  
  // Your application continues working
  // The middleware provides fallback responses
}
```

### Advanced Logger Access

For power users who need more control:

```typescript
import { getLogger, Logger } from 'logging-middleware';

const logger = getLogger();
if (logger) {
  // Access advanced features
  const config = logger.getConfig();
  console.log("Current timeout:", config.timeout);
  
  // Check if ready
  if (logger.isReady()) {
    console.log("Logger is ready to use!");
  }
}
```

## 🧪 Testing and Examples

### Run the Examples

```bash
# Navigate to the logging middleware directory
cd logging-middleware

# Install dependencies
npm install

# Run examples
npx ts-node src/example.ts
```

### Example Output

```
🚀 Starting AFFORDMED Logging Middleware Examples...

=== 🚀 Basic Logging Example ===
✅ Basic logging completed successfully!

=== 🚨 Error Logging Example ===
✅ Error logging completed successfully!

=== 🌐 Frontend Logging Example ===
✅ Frontend logging completed successfully!

🎉 All examples completed successfully!

📚 What you learned:
   • Basic logging with different levels and packages
   • Error handling and debugging techniques
   • Frontend vs backend logging strategies
   • Strategic logging throughout your codebase
   • Authentication and configuration setup
   • Real-world logging patterns
```

## 🔧 Development

### Building the Package

```bash
npm run build
```

### Development Mode (Watch)

```bash
npm run dev
```

### Running Tests

```bash
npm test
```

### Linting

```bash
npm run lint
```

## 🚨 Troubleshooting

### Common Issues

| Problem | Solution |
|---------|----------|
| **Authentication Errors** | Ensure you've set a valid auth token using `setAuthToken()` |
| **Network Timeouts** | Check your internet connection and consider increasing the timeout |
| **Invalid Parameters** | Verify all parameters match the valid values listed above |
| **Package Compatibility** | Don't use backend-only packages in frontend code |

### Debug Mode

Enable detailed console logging:

```typescript
import { initializeLogger } from 'logging-middleware';

initializeLogger({
  enableConsoleLogging: true,
  timeout: 30000
});
```

### Getting Help

1. **Check the console** - The middleware logs detailed information
2. **Verify your token** - Make sure your AFFORDMED auth token is valid
3. **Check network** - Ensure you can reach the AFFORDMED test server
4. **Review parameters** - Make sure all logging parameters are valid

## 🌟 Best Practices

### 1. **Be Descriptive**
```typescript
// ❌ Bad - too generic
await Log("backend", "error", "service", "Error occurred");

// ✅ Good - specific and actionable
await Log("backend", "error", "service", "User creation failed: email already exists");
```

### 2. **Log at the Right Level**
```typescript
// Use debug for detailed information
await Log("backend", "debug", "db", "SQL query: SELECT * FROM users WHERE email = ?");

// Use info for general flow
await Log("backend", "info", "service", "User authentication successful");

// Use warn for potential issues
await Log("backend", "warn", "cache", "Cache hit rate below 80%");

// Use error for actual problems
await Log("backend", "error", "db", "Database connection failed: timeout");
```

### 3. **Strategic Placement**
```typescript
// Log at function entry and exit
async function createUser(userData: any) {
  await Log("backend", "info", "service", "Creating new user");
  
  try {
    const user = await userRepository.create(userData);
    await Log("backend", "info", "service", `User created successfully: ${user.id}`);
    return user;
  } catch (error) {
    await Log("backend", "error", "service", `Failed to create user: ${error.message}`);
    throw error;
  }
}
```

### 4. **Include Context**
```typescript
// Log relevant data for debugging
await Log("backend", "debug", "service", `Processing order: ${orderId}, Total: $${amount}, Items: ${itemCount}`);
await Log("frontend", "debug", "api", `API call to ${endpoint} with params: ${JSON.stringify(params)}`);
```

## 📖 API Reference

### Main Functions

| Function | Description | Returns |
|----------|-------------|---------|
| `Log(stack, level, package, message)` | Main logging function | `Promise<any>` |
| `LogSync(stack, level, package, message)` | Non-blocking logging | `void` |
| `setAuthToken(token)` | Set authentication token | `void` |
| `initializeLogger(config)` | Initialize with custom config | `void` |
| `updateLoggerConfig(config)` | Update existing config | `void` |

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `apiUrl` | `string` | AFFORDMED server | Base URL for logging API |
| `timeout` | `number` | `10000` | Request timeout in milliseconds |
| `retryAttempts` | `number` | `3` | Number of retry attempts |
| `retryDelay` | `number` | `1000` | Delay between retries in milliseconds |
| `enableConsoleLogging` | `boolean` | `true` | Whether to log to console |

## 🤝 Contributing

This middleware is designed specifically for the AFFORDMED Campus Hiring Evaluation. Please ensure compliance with all evaluation requirements and guidelines.

## 📄 License

MIT License - See LICENSE file for details

---

## 🎯 Ready to Get Started?

1. **Install the package**: `npm install logging-middleware`
2. **Import and log**: `import { Log } from 'logging-middleware'`
3. **Start logging**: `await Log("backend", "info", "service", "Hello AFFORDMED!")`

**No setup required - just start logging! 🚀**

---

**Built with ❤️ for the AFFORDMED Campus Hiring Evaluation**
