# AFFORDMED Project Setup Guide

This guide will help you set up the AFFORDMED Logging Middleware project quickly and easily.

## Prerequisites

- **Node.js** 18.0 or higher
- **npm** 8.0 or higher
- **Git** (for cloning the repository)
- **AFFORDMED Authentication Token** (get this from AFFORDMED)

## Step 1: Get Your AFFORDMED Token

1. Visit the AFFORDMED evaluation portal
2. Register/login to get your authentication token
3. Save your token - you'll need it for the `.env` files

## Step 2: Clone and Install

```bash
# Clone the repository
git clone <your-repository-url>
cd R22EH135

# Install all dependencies
npm install
```

## Step 3: Environment Configuration

### Backend Environment (.env)

Create `backend/.env` file:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# JWT Secret (use a strong secret in production)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# AFFORDMED Authentication Token (REQUIRED)
AFFORDMED_AUTH_TOKEN=your-affordmed-token-here

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3001
```

### Frontend Environment (.env.local)

Create `frontend/.env.local` file:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Step 4: Build the Project

```bash
# Build all packages
npm run build
```

## Step 5: Run the Applications

### Option 1: Run Everything (Recommended)

```bash
# Terminal 1 - Start Backend
npm run dev:backend

# Terminal 2 - Start Frontend  
npm run dev:frontend
```

### Option 2: Run Individually

```bash
# Backend only
cd backend
npm run dev

# Frontend only
cd frontend
npm run dev
```

## Step 6: Verify Installation

### Backend Health Check
Visit: http://localhost:3000/health

Expected response:
```json
{
  "success": true,
  "message": "Backend service is healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456,
  "services": {
    "logging": "operational",
    "authentication": "operational"
  }
}
```

### Frontend Application
Visit: http://localhost:3001

You should see the AFFORDMED landing page with login functionality.

### API Documentation
Visit: http://localhost:3000/api/docs

## Step 7: Test the Logging

### Test Backend Logging
```bash
curl http://localhost:3000/health
```

### Test Frontend Logging
1. Go to http://localhost:3001
2. Click the "Test Logging" button
3. Check the AFFORDMED logging service for the log entry

### Test Authentication
```bash
# Register a new user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## Troubleshooting

### Common Issues

**1. AFFORDMED Token Issues**
```
Error: AFFORDMED_AUTH_TOKEN not found
```
- Make sure you've created the `backend/.env` file
- Verify your token is correct
- Check that the token doesn't have extra spaces

**2. Port Already in Use**
```
Error: listen EADDRINUSE :::3000
```
- Change the PORT in `backend/.env` to a different number (e.g., 3002)
- Update `frontend/.env.local` to match the new backend URL

**3. Build Errors**
```
Error: Cannot find module 'logging-middleware'
```
- Run `npm install` from the root directory
- Make sure you're in the correct directory

**4. Frontend Not Connecting to Backend**
- Check that both applications are running
- Verify the `NEXT_PUBLIC_API_URL` in `frontend/.env.local`
- Check browser console for CORS errors

### Logs and Debugging

**Backend Logs:**
- Check the terminal where you ran `npm run dev:backend`
- Look for AFFORDMED logging messages

**Frontend Logs:**
- Open browser Developer Tools (F12)
- Check the Console tab for errors
- Check the Network tab for API calls

**AFFORDMED Logging Service:**
- Visit the AFFORDMED evaluation portal
- Check your logs to verify they're being received

## Next Steps

1. **Explore the Code**: Check out the source code in each package
2. **Read Documentation**: Review the README files in each directory
3. **Run Tests**: Execute `npm test` to run the test suite
4. **Customize**: Modify the code to add your own features
5. **Submit**: Follow AFFORDMED's submission guidelines

## Need Help?

If you encounter issues:

1. Check this troubleshooting section
2. Review the main README.md file
3. Check the individual package README files
4. Verify your AFFORDMED token is valid
5. Ensure all environment variables are set correctly

## Evaluation Checklist

Before submitting, verify:

- [ ] Backend starts without errors
- [ ] Frontend loads and displays correctly
- [ ] Login functionality works
- [ ] Logs are being sent to AFFORDMED service
- [ ] API documentation is accessible
- [ ] All tests pass
- [ ] Environment variables are properly configured

---

**You're all set!**

Your AFFORDMED Logging Middleware project is now ready for evaluation.