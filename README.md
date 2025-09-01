# AFFORDMED Campus Hiring Evaluation - Professional Project

A streamlined full-stack application demonstrating the AFFORDMED Logging Middleware integration. This project focuses on the core requirements while maintaining production-quality standards with a professional corporate design.

## Project Structure

```
R22EH135/
├── logging-middleware/          # Core logging middleware package
│   ├── src/
│   │   ├── index.ts               # Main entry point
│   │   ├── logger.ts              # Logger class
│   │   ├── types.ts               # Type definitions
│   │   ├── validators.ts          # Parameter validation
│   │   └── examples.ts            # Usage examples
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md
├── backend/                     # Express.js backend
│   ├── src/
│   │   ├── index.ts               # Main server file
│   │   ├── models/User.ts         # User data models
│   │   ├── services/authService.ts # Authentication logic
│   │   ├── routes/
│   │   │   ├── authRoutes.ts      # Authentication endpoints
│   │   │   └── userRoutes.ts      # User management endpoints
│   │   ├── middleware/
│   │   │   ├── authMiddleware.ts  # JWT authentication
│   │   │   ├── requestLogger.ts   # Request logging
│   │   │   └── errorHandler.ts    # Error handling
│   │   └── __tests__/
│   │       ├── setup.ts           # Test configuration
│   │       └── auth.test.ts       # Authentication tests
│   ├── package.json
│   └── tsconfig.json
├── frontend/                    # Next.js frontend
│   ├── src/
│   │   ├── app/page.tsx           # Main page
│   │   ├── styles/theme.ts        # Professional theme
│   │   └── components/Auth/
│   │       └── LoginForm.tsx      # Login component
│   ├── package.json
│   ├── next.config.js
│   └── tsconfig.json
├── SETUP.md                     # Setup instructions
├── package.json                 # Root package.json
└── README.md
```

## Key Features

### Logging Middleware
- **Zero Configuration**: Works out of the box with sensible defaults
- **AFFORDMED Compliant**: Meets all evaluation requirements
- **Type Safe**: Full TypeScript support with strict validation
- **Resilient**: Built-in retry logic and error handling
- **Flexible**: Supports both sync and async logging

### Backend Application
- **Express.js**: Modern Node.js web framework
- **JWT Authentication**: Secure token-based authentication
- **User Management**: Basic CRUD operations for users
- **Request Logging**: All requests logged to AFFORDMED service
- **Error Handling**: Comprehensive error management
- **Security**: Helmet, CORS, and input validation

### Frontend Application
- **Next.js**: React framework with App Router
- **Material-UI**: Professional, responsive UI components
- **Corporate Design**: Clean, official website aesthetic
- **Login System**: Secure authentication interface
- **Logging Integration**: Frontend actions logged to AFFORDMED service
- **Responsive Design**: Works on all device sizes

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- AFFORDMED authentication token

### 1. Clone and Install
```bash
git clone <repository-url>
cd R22EH135
npm install
```

### 2. Environment Setup
Create `.env` files in both `backend/` and `frontend/` directories:

**backend/.env:**
```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key
AFFORDMED_AUTH_TOKEN=your-affordmed-token
NODE_ENV=development
```

**frontend/.env.local:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 3. Build and Run

**Start Backend:**
```bash
npm run dev:backend
```

**Start Frontend:**
```bash
npm run dev:frontend
```

**Build All:**
```bash
npm run build
```

## Usage Examples

### Logging Middleware
```typescript
import { Log } from 'logging-middleware';

// Basic logging
await Log('backend', 'info', 'auth', 'User logged in successfully');

// With error handling
try {
  await Log('frontend', 'error', 'api', 'API call failed');
} catch (error) {
  console.error('Logging failed:', error);
}
```

### Backend API
```bash
# Health check
curl http://localhost:3000/health

# Register user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","name":"John Doe"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### Frontend Integration
```typescript
// In your React components
import { Log } from 'logging-middleware';

const handleClick = async () => {
  await Log('frontend', 'info', 'api', 'Button clicked');
};
```

## Testing

```bash
# Run all tests
npm test

# Run backend tests
cd backend && npm test

# Run with coverage
cd backend && npm run test:coverage
```

## Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcryptjs for password security
- **Input Validation**: Comprehensive request validation
- **CORS Protection**: Configurable cross-origin policies
- **Helmet Security**: Security headers and protection
- **Rate Limiting**: Protection against abuse

## Logging Integration

All components integrate with the AFFORDMED logging service:

- **Backend**: All API requests, authentication events, and errors
- **Frontend**: User interactions, API calls, and errors
- **Middleware**: Request/response logging and authentication events

## AFFORDMED Evaluation Compliance

- **Logging Middleware** - Fully compliant with API specifications  
- **Full Stack Application** - Backend and frontend integration  
- **Production Quality** - Security, testing, and error handling  
- **Documentation** - Comprehensive setup and usage guides  
- **Modern Technologies** - TypeScript, React, Express.js  
- **Authentication System** - JWT-based user authentication  
- **Testing Suite** - Unit tests and integration tests  

## Development

### Available Scripts
```bash
# Development
npm run dev:backend    # Start backend in development mode
npm run dev:frontend   # Start frontend in development mode

# Building
npm run build          # Build all packages

# Testing
npm test              # Run all tests
npm run lint          # Lint all packages
```

### Project Structure Benefits
- **Monorepo**: Single repository for all components
- **TypeScript**: Type safety across all packages
- **Modular**: Each component can be used independently
- **Scalable**: Easy to add new features and components

## API Documentation

Once the backend is running, visit:
- **API Docs**: http://localhost:3000/api/docs
- **Health Check**: http://localhost:3000/health

## Contributing

This project is designed for AFFORDMED evaluation. Key areas to focus on:

1. **Logging Middleware**: Core functionality and API integration
2. **Backend Integration**: Authentication and user management
3. **Frontend Integration**: User interface and logging
4. **Testing**: Comprehensive test coverage
5. **Documentation**: Clear setup and usage instructions

## License

MIT License - Built for AFFORDMED Campus Hiring Evaluation

---

**Ready for AFFORDMED evaluation!**

This professional project focuses on the core requirements while maintaining high quality and demonstrating best practices in full-stack development with a corporate-grade design system.