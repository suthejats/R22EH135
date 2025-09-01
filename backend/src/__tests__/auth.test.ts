/**
 * Authentication service tests for the AFFORDMED evaluation
 * 
 * This test suite covers all authentication functionality including
 * user registration, login, token management, and security features.
 */

import { Log } from 'logging-middleware';
import { 
  authenticateUser, 
  registerUser, 
  refreshToken, 
  verifyToken,
  hashPassword,
  comparePassword,
  validatePasswordStrength,
  generateToken,
  extractTokenFromHeader,
  hasRole,
  canAccessResource
} from '../services/authService';
import { 
  userRepository, 
  ICreateUser, 
  UserRole 
} from '../models/User';

// Mock the logging middleware to avoid actual API calls during tests
jest.mock('logging-middleware', () => ({
  Log: jest.fn().mockResolvedValue({ logID: 'test', message: 'Test log' })
}));

// ============================================================================
// TEST SETUP
// ============================================================================

describe('Authentication Service', () => {
  let mockUser: any;
  let mockUserData: ICreateUser;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Setup test data
    mockUserData = {
      email: 'test@example.com',
      username: 'testuser',
      firstName: 'Test',
      lastName: 'User',
      password: 'TestPassword123!'
    };

    mockUser = {
      id: '1',
      email: 'test@example.com',
      username: 'testuser',
      firstName: 'Test',
      lastName: 'User',
      password: 'hashedPassword123',
      isActive: true,
      role: UserRole.USER,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Mock user repository methods
    (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);
    (userRepository.findByUsername as jest.Mock).mockResolvedValue(null);
    (userRepository.create as jest.Mock).mockResolvedValue(mockUser);
    (userRepository.findById as jest.Mock).mockResolvedValue(mockUser);
    (userRepository.update as jest.Mock).mockResolvedValue(mockUser);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  // ============================================================================
  // PASSWORD MANAGEMENT TESTS
  // ============================================================================

  describe('Password Management', () => {
    test('should hash password successfully', async () => {
      const password = 'TestPassword123!';
      const hashedPassword = await hashPassword(password);
      
      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(password);
      expect(hashedPassword.length).toBeGreaterThan(0);
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "debug", 
        "auth", 
        "Password hashed successfully for user"
      );
    });

    test('should compare password successfully', async () => {
      const password = 'TestPassword123!';
      const hashedPassword = await hashPassword(password);
      const isMatch = await comparePassword(password, hashedPassword);
      
      expect(isMatch).toBe(true);
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "debug", 
        "auth", 
        "Password comparison successful"
      );
    });

    test('should fail password comparison with wrong password', async () => {
      const password = 'TestPassword123!';
      const hashedPassword = await hashPassword(password);
      const isMatch = await comparePassword('WrongPassword', hashedPassword);
      
      expect(isMatch).toBe(false);
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "warn", 
        "auth", 
        "Password comparison failed - incorrect password"
      );
    });

    test('should validate password strength correctly', () => {
      // Strong password
      const strongPassword = 'StrongPass123!';
      const strongValidation = validatePasswordStrength(strongPassword);
      expect(strongValidation.isValid).toBe(true);
      expect(strongValidation.errors).toHaveLength(0);

      // Weak password - too short
      const shortPassword = 'Short1!';
      const shortValidation = validatePasswordStrength(shortPassword);
      expect(shortValidation.isValid).toBe(false);
      expect(shortValidation.errors).toContain('Password must be at least 8 characters long');

      // Weak password - no uppercase
      const noUpperPassword = 'lowercase123!';
      const noUpperValidation = validatePasswordStrength(noUpperPassword);
      expect(noUpperValidation.isValid).toBe(false);
      expect(noUpperValidation.errors).toContain('Password must contain at least one uppercase letter');

      // Weak password - no lowercase
      const noLowerPassword = 'UPPERCASE123!';
      const noLowerValidation = validatePasswordStrength(noLowerPassword);
      expect(noLowerValidation.isValid).toBe(false);
      expect(noLowerValidation.errors).toContain('Password must contain at least one lowercase letter');

      // Weak password - no number
      const noNumberPassword = 'NoNumbers!';
      const noNumberValidation = validatePasswordStrength(noNumberPassword);
      expect(noNumberValidation.isValid).toBe(false);
      expect(noNumberValidation.errors).toContain('Password must contain at least one number');

      // Weak password - no special character
      const noSpecialPassword = 'NoSpecial123';
      const noSpecialValidation = validatePasswordStrength(noSpecialPassword);
      expect(noSpecialValidation.isValid).toBe(false);
      expect(noSpecialValidation.errors).toContain('Password must contain at least one special character');
    });
  });

  // ============================================================================
  // JWT TOKEN MANAGEMENT TESTS
  // ============================================================================

  describe('JWT Token Management', () => {
    test('should generate token successfully', () => {
      const token = generateToken(mockUser);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "debug", 
        "auth", 
        "JWT token generated for user: test@example.com"
      );
    });

    test('should verify valid token successfully', () => {
      const token = generateToken(mockUser);
      const validation = verifyToken(token);
      
      expect(validation.isValid).toBe(true);
      expect(validation.payload).toBeDefined();
      expect(validation.payload?.userId).toBe(mockUser.id);
      expect(validation.payload?.email).toBe(mockUser.email);
      expect(validation.payload?.role).toBe(mockUser.role);
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "debug", 
        "auth", 
        "JWT token verified for user: test@example.com"
      );
    });

    test('should fail verification with invalid token', () => {
      const invalidToken = 'invalid.token.here';
      const validation = verifyToken(invalidToken);
      
      expect(validation.isValid).toBe(false);
      expect(validation.error).toBeDefined();
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "warn", 
        "auth", 
        "JWT token verification failed: Invalid token format"
      );
    });

    test('should extract token from Authorization header', () => {
      const authHeader = 'Bearer test.token.here';
      const token = extractTokenFromHeader(authHeader);
      
      expect(token).toBe('test.token.here');
    });

    test('should return null for missing Authorization header', () => {
      const token = extractTokenFromHeader(undefined);
      
      expect(token).toBeNull();
    });

    test('should return null for malformed Authorization header', () => {
      const token = extractTokenFromHeader('InvalidHeader');
      
      expect(token).toBeNull();
    });
  });

  // ============================================================================
  // USER AUTHENTICATION TESTS
  // ============================================================================

  describe('User Authentication', () => {
    test('should authenticate user successfully', async () => {
      // Mock user repository to return existing user
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      
      // Mock password comparison to return true
      jest.spyOn(require('../services/authService'), 'comparePassword').mockResolvedValue(true);
      
      const authData = { email: 'test@example.com', password: 'TestPassword123!' };
      const result = await authenticateUser(authData);
      
      expect(result).toBeDefined();
      expect(result?.user.email).toBe(mockUser.email);
      expect(result?.token).toBeDefined();
      expect(result?.expiresIn).toBeDefined();
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "info", 
        "auth", 
        "User authenticated successfully: test@example.com"
      );
    });

    test('should fail authentication with non-existent user', async () => {
      // Mock user repository to return null
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      
      const authData = { email: 'nonexistent@example.com', password: 'TestPassword123!' };
      const result = await authenticateUser(authData);
      
      expect(result).toBeNull();
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "warn", 
        "auth", 
        "Authentication failed: User not found for email: nonexistent@example.com"
      );
    });

    test('should fail authentication with inactive user', async () => {
      const inactiveUser = { ...mockUser, isActive: false };
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(inactiveUser);
      
      const authData = { email: 'test@example.com', password: 'TestPassword123!' };
      const result = await authenticateUser(authData);
      
      expect(result).toBeNull();
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "warn", 
        "auth", 
        "Authentication failed: Inactive user account: test@example.com"
      );
    });

    test('should fail authentication with wrong password', async () => {
      // Mock user repository to return existing user
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      
      // Mock password comparison to return false
      jest.spyOn(require('../services/authService'), 'comparePassword').mockResolvedValue(false);
      
      const authData = { email: 'test@example.com', password: 'WrongPassword' };
      const result = await authenticateUser(authData);
      
      expect(result).toBeNull();
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "warn", 
        "auth", 
        "Authentication failed: Invalid password for email: test@example.com"
      );
    });
  });

  // ============================================================================
  // USER REGISTRATION TESTS
  // ============================================================================

  describe('User Registration', () => {
    test('should register user successfully', async () => {
      // Mock user repository methods
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      (userRepository.findByUsername as jest.Mock).mockResolvedValue(null);
      (userRepository.create as jest.Mock).mockResolvedValue(mockUser);
      
      // Mock password hashing
      jest.spyOn(require('../services/authService'), 'hashPassword').mockResolvedValue('hashedPassword123');
      
      const result = await registerUser(mockUserData);
      
      expect(result).toBeDefined();
      expect(result.user.email).toBe(mockUser.email);
      expect(result.token).toBeDefined();
      expect(result.expiresIn).toBeDefined();
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "info", 
        "auth", 
        "User registered successfully: test@example.com"
      );
    });

    test('should fail registration with existing email', async () => {
      // Mock user repository to return existing user
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      
      await expect(registerUser(mockUserData)).rejects.toThrow('User with this email already exists');
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "warn", 
        "auth", 
        "Registration failed: Email already exists: test@example.com"
      );
    });

    test('should fail registration with existing username', async () => {
      // Mock user repository methods
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      (userRepository.findByUsername as jest.Mock).mockResolvedValue(mockUser);
      
      await expect(registerUser(mockUserData)).rejects.toThrow('Username is already taken');
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "warn", 
        "auth", 
        "Registration failed: Username already exists: testuser"
      );
    });
  });

  // ============================================================================
  // TOKEN REFRESH TESTS
  // ============================================================================

  describe('Token Refresh', () => {
    test('should refresh token successfully', async () => {
      // Mock user repository to return existing user
      (userRepository.findById as jest.Mock).mockResolvedValue(mockUser);
      
      const token = generateToken(mockUser);
      const result = await refreshToken(token);
      
      expect(result).toBeDefined();
      expect(result?.user.email).toBe(mockUser.email);
      expect(result?.token).toBeDefined();
      expect(result?.token).not.toBe(token); // Should be a new token
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "info", 
        "auth", 
        "Token refreshed for user: test@example.com"
      );
    });

    test('should fail token refresh with invalid token', async () => {
      const invalidToken = 'invalid.token.here';
      const result = await refreshToken(invalidToken);
      
      expect(result).toBeNull();
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "warn", 
        "auth", 
        "Token refresh failed: Invalid token"
      );
    });

    test('should fail token refresh with non-existent user', async () => {
      const token = generateToken(mockUser);
      (userRepository.findById as jest.Mock).mockResolvedValue(null);
      
      const result = await refreshToken(token);
      
      expect(result).toBeNull();
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "warn", 
        "auth", 
        "Token refresh failed: User not found or inactive"
      );
    });
  });

  // ============================================================================
  // AUTHORIZATION TESTS
  // ============================================================================

  describe('Authorization', () => {
    test('should check user roles correctly', () => {
      const user = { role: UserRole.USER };
      const moderator = { role: UserRole.MODERATOR };
      const admin = { role: UserRole.ADMIN };

      // Test hasRole function
      expect(hasRole(user, UserRole.USER)).toBe(true);
      expect(hasRole(user, UserRole.MODERATOR)).toBe(false);
      expect(hasRole(user, UserRole.ADMIN)).toBe(false);

      expect(hasRole(moderator, UserRole.USER)).toBe(true);
      expect(hasRole(moderator, UserRole.MODERATOR)).toBe(true);
      expect(hasRole(moderator, UserRole.ADMIN)).toBe(false);

      expect(hasRole(admin, UserRole.USER)).toBe(true);
      expect(hasRole(admin, UserRole.MODERATOR)).toBe(true);
      expect(hasRole(admin, UserRole.ADMIN)).toBe(true);
    });

    test('should check resource access correctly', () => {
      const user = { id: '1', role: UserRole.USER };
      const moderator = { id: '2', role: UserRole.MODERATOR };
      const admin = { id: '3', role: UserRole.ADMIN };

      // Test canAccessResource function
      // Users can access their own resources
      expect(canAccessResource(user, '1', UserRole.USER)).toBe(true);
      expect(canAccessResource(user, '2', UserRole.USER)).toBe(false);

      // Moderators can access resources with USER role requirement
      expect(canAccessResource(moderator, '1', UserRole.USER)).toBe(true);
      expect(canAccessResource(moderator, '2', UserRole.USER)).toBe(true);

      // Admins can access everything
      expect(canAccessResource(admin, '1', UserRole.USER)).toBe(true);
      expect(canAccessResource(admin, '2', UserRole.MODERATOR)).toBe(true);
      expect(canAccessResource(admin, '3', UserRole.ADMIN)).toBe(true);
    });
  });

  // ============================================================================
  // ERROR HANDLING TESTS
  // ============================================================================

  describe('Error Handling', () => {
    test('should handle password hashing errors gracefully', async () => {
      // Mock bcrypt to throw an error
      jest.spyOn(require('bcryptjs'), 'genSalt').mockRejectedValue(new Error('Bcrypt error'));
      
      await expect(hashPassword('TestPassword123!')).rejects.toThrow('Password hashing failed');
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "error", 
        "auth", 
        "Password hashing failed: Bcrypt error"
      );
    });

    test('should handle password comparison errors gracefully', async () => {
      // Mock bcrypt to throw an error
      jest.spyOn(require('bcryptjs'), 'compare').mockRejectedValue(new Error('Bcrypt error'));
      
      await expect(comparePassword('TestPassword123!', 'hashedPassword')).rejects.toThrow('Password comparison failed');
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "error", 
        "auth", 
        "Password comparison error: Bcrypt error"
      );
    });

    test('should handle token generation errors gracefully', () => {
      // Mock jwt to throw an error
      jest.spyOn(require('jsonwebtoken'), 'sign').mockImplementation(() => {
        throw new Error('JWT error');
      });
      
      expect(() => generateToken(mockUser)).toThrow('Token generation failed');
      expect(Log).toHaveBeenCalledWith(
        "backend", 
        "error", 
        "auth", 
        "JWT token generation failed: JWT error"
      );
    });
  });

  // ============================================================================
  // INTEGRATION TESTS
  // ============================================================================

  describe('Integration Tests', () => {
    test('should complete full authentication flow', async () => {
      // 1. Register a new user
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      (userRepository.findByUsername as jest.Mock).mockResolvedValue(null);
      (userRepository.create as jest.Mock).mockResolvedValue(mockUser);
      jest.spyOn(require('../services/authService'), 'hashPassword').mockResolvedValue('hashedPassword123');
      
      const registrationResult = await registerUser(mockUserData);
      expect(registrationResult).toBeDefined();
      expect(registrationResult.user.email).toBe(mockUser.email);

      // 2. Authenticate the user
      (userRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      jest.spyOn(require('../services/authService'), 'comparePassword').mockResolvedValue(true);
      
      const authResult = await authenticateUser({
        email: mockUserData.email,
        password: mockUserData.password
      });
      expect(authResult).toBeDefined();
      expect(authResult?.user.email).toBe(mockUser.email);

      // 3. Verify the token
      const tokenValidation = verifyToken(authResult!.token);
      expect(tokenValidation.isValid).toBe(true);
      expect(tokenValidation.payload?.email).toBe(mockUser.email);

      // 4. Refresh the token
      const refreshResult = await refreshToken(authResult!.token);
      expect(refreshResult).toBeDefined();
      expect(refreshResult?.user.email).toBe(mockUser.email);
    });
  });
});
