/**
 * Authentication service for the AFFORDMED evaluation
 * 
 * This service handles user authentication, JWT token management,
 * password hashing, and security validation.
 */

import { Log } from 'logging-middleware';
import { IUser, ICreateUser, IUserAuth, UserRole, userRepository } from '../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// ============================================================================
// CONFIGURATION
// ============================================================================

/** JWT secret key for token signing */
const JWT_SECRET = process.env.JWT_SECRET || 'affordmed-super-secret-key-change-in-production';

/** JWT token expiration time */
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/** Password salt rounds for bcrypt */
const SALT_ROUNDS = 12;

// ============================================================================
// AUTHENTICATION INTERFACES
// ============================================================================

/**
 * JWT payload structure
 */
export interface IJWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

/**
 * Authentication response
 */
export interface IAuthResponse {
  user: Omit<IUser, 'password'>;
  token: string;
  expiresIn: string;
}

/**
 * Token validation result
 */
export interface ITokenValidation {
  isValid: boolean;
  payload?: IJWTPayload;
  error?: string;
}

// ============================================================================
// PASSWORD MANAGEMENT
// ============================================================================

/**
 * Hashes a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    await Log("backend", "debug", "auth", `Password hashed successfully for user`);
    return hashedPassword;
  } catch (error: any) {
    await Log("backend", "error", "auth", `Password hashing failed: ${error.message}`);
    throw new Error('Password hashing failed');
  }
}

/**
 * Compares a password with its hash
 */
export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  try {
    const isMatch = await bcrypt.compare(password, hashedPassword);
    
    if (isMatch) {
      await Log("backend", "debug", "auth", "Password comparison successful");
    } else {
      await Log("backend", "warn", "auth", "Password comparison failed - incorrect password");
    }
    
    return isMatch;
  } catch (error: any) {
    await Log("backend", "error", "auth", `Password comparison error: ${error.message}`);
    throw new Error('Password comparison failed');
  }
}

// ============================================================================
// JWT TOKEN MANAGEMENT
// ============================================================================

/**
 * Generates a JWT token for a user
 */
export function generateToken(user: IUser): string {
  try {
    const payload: Omit<IJWTPayload, 'iat' | 'exp'> = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN
    });

    Log("backend", "debug", "auth", `JWT token generated for user: ${user.email}`);
    return token;
  } catch (error: any) {
    Log("backend", "error", "auth", `JWT token generation failed: ${error.message}`);
    throw new Error('Token generation failed');
  }
}

/**
 * Verifies and decodes a JWT token
 */
export function verifyToken(token: string): ITokenValidation {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as IJWTPayload;
    
    Log("backend", "debug", "auth", `JWT token verified for user: ${payload.email}`);
    
    return {
      isValid: true,
      payload
    };
  } catch (error: any) {
    let errorMessage = 'Token verification failed';
    
    if (error.name === 'TokenExpiredError') {
      errorMessage = 'Token has expired';
    } else if (error.name === 'JsonWebTokenError') {
      errorMessage = 'Invalid token format';
    }
    
    Log("backend", "warn", "auth", `JWT token verification failed: ${errorMessage}`);
    
    return {
      isValid: false,
      error: errorMessage
    };
  }
}

/**
 * Extracts token from Authorization header
 */
export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader) {
    return null;
  }

  if (authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  return null;
}

// ============================================================================
// USER AUTHENTICATION
// ============================================================================

/**
 * Authenticates a user with email and password
 */
export async function authenticateUser(authData: IUserAuth): Promise<IAuthResponse | null> {
  try {
    await Log("backend", "info", "auth", `Authentication attempt for email: ${authData.email}`);
    
    // Find user by email
    const user = await userRepository.findByEmail(authData.email);
    if (!user) {
      await Log("backend", "warn", "auth", `Authentication failed: User not found for email: ${authData.email}`);
      return null;
    }

    // Check if user is active
    if (!user.isActive) {
      await Log("backend", "warn", "auth", `Authentication failed: Inactive user account: ${authData.email}`);
      return null;
    }

    // Verify password
    const isPasswordValid = await comparePassword(authData.password, user.password || '');
    if (!isPasswordValid) {
      await Log("backend", "warn", "auth", `Authentication failed: Invalid password for email: ${authData.email}`);
      return null;
    }

    // Generate JWT token
    const token = generateToken(user);
    
    // Update last login time
    await userRepository.update(user.id, { lastLoginAt: new Date() });
    
    // Log successful authentication
    await Log("backend", "info", "auth", `User authenticated successfully: ${user.email}`);
    
    // Return authentication response
    const { password, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      token,
      expiresIn: JWT_EXPIRES_IN
    };
    
  } catch (error: any) {
    await Log("backend", "error", "auth", `Authentication error: ${error.message}`);
    throw new Error('Authentication failed');
  }
}

/**
 * Registers a new user
 */
export async function registerUser(userData: ICreateUser): Promise<IAuthResponse> {
  try {
    await Log("backend", "info", "auth", `User registration attempt for email: ${userData.email}`);
    
    // Check if user already exists
    const existingUser = await userRepository.findByEmail(userData.email);
    if (existingUser) {
      await Log("backend", "warn", "auth", `Registration failed: Email already exists: ${userData.email}`);
      throw new Error('User with this email already exists');
    }

    const existingUsername = await userRepository.findByUsername(userData.username);
    if (existingUsername) {
      await Log("backend", "warn", "auth", `Registration failed: Username already exists: ${userData.username}`);
      throw new Error('Username is already taken');
    }

    // Hash password
    const hashedPassword = await hashPassword(userData.password);
    
    // Create user with hashed password
    const userWithPassword = {
      ...userData,
      password: hashedPassword
    };
    
    const newUser = await userRepository.create(userWithPassword);
    
    // Generate JWT token
    const token = generateToken(newUser);
    
    // Log successful registration
    await Log("backend", "info", "auth", `User registered successfully: ${newUser.email}`);
    
    // Return authentication response
    const { password, ...userWithoutPassword } = newUser;
    return {
      user: userWithoutPassword,
      token,
      expiresIn: JWT_EXPIRES_IN
    };
    
  } catch (error: any) {
    await Log("backend", "error", "auth", `User registration error: ${error.message}`);
    throw error;
  }
}

/**
 * Refreshes a user's authentication token
 */
export async function refreshToken(token: string): Promise<IAuthResponse | null> {
  try {
    // Verify the current token
    const validation = verifyToken(token);
    if (!validation.isValid || !validation.payload) {
      await Log("backend", "warn", "auth", "Token refresh failed: Invalid token");
      return null;
    }

    // Find the user
    const user = await userRepository.findById(validation.payload.userId);
    if (!user || !user.isActive) {
      await Log("backend", "warn", "auth", "Token refresh failed: User not found or inactive");
      return null;
    }

    // Generate new token
    const newToken = generateToken(user);
    
    // Log token refresh
    await Log("backend", "info", "auth", `Token refreshed for user: ${user.email}`);
    
    // Return new authentication response
    const { password, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      token: newToken,
      expiresIn: JWT_EXPIRES_IN
    };
    
  } catch (error: any) {
    await Log("backend", "error", "auth", `Token refresh error: ${error.message}`);
    return null;
  }
}

// ============================================================================
// AUTHORIZATION HELPERS
// ============================================================================

/**
 * Checks if a user has the required role
 */
export function hasRole(user: IUser, requiredRole: UserRole): boolean {
  const roleHierarchy = {
    [UserRole.USER]: 1,
    [UserRole.MODERATOR]: 2,
    [UserRole.ADMIN]: 3
  };

  return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
}

/**
 * Checks if a user can access a resource
 */
export function canAccessResource(user: IUser, resourceOwnerId: string, requiredRole: UserRole = UserRole.USER): boolean {
  // Admins can access everything
  if (user.role === UserRole.ADMIN) {
    return true;
  }

  // Users can access their own resources
  if (user.id === resourceOwnerId) {
    return true;
  }

  // Check role-based access
  return hasRole(user, requiredRole);
}

// ============================================================================
// SECURITY UTILITIES
// ============================================================================

/**
 * Generates a secure random string
 */
export function generateSecureToken(length: number = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
}

/**
 * Validates password strength
 */
export function validatePasswordStrength(password: string): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// ============================================================================
// SESSION MANAGEMENT
// ============================================================================

/**
 * In-memory session store (in production, use Redis or database)
 */
class SessionStore {
  private sessions: Map<string, { userId: string; expiresAt: Date }> = new Map();

  /**
   * Creates a new session
   */
  createSession(sessionId: string, userId: string, expiresIn: string): void {
    const expiresAt = new Date();
    expiresAt.setTime(expiresAt.getTime() + this.parseExpiresIn(expiresIn));
    
    this.sessions.set(sessionId, { userId, expiresAt });
    
    // Clean up expired sessions
    this.cleanupExpiredSessions();
  }

  /**
   * Gets a session
   */
  getSession(sessionId: string): { userId: string; expiresAt: Date } | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    if (session.expiresAt < new Date()) {
      this.sessions.delete(sessionId);
      return null;
    }

    return session;
  }

  /**
   * Removes a session
   */
  removeSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  /**
   * Parses expires in string to milliseconds
   */
  private parseExpiresIn(expiresIn: string): number {
    const match = expiresIn.match(/^(\d+)([smhd])$/);
    if (!match) return 24 * 60 * 60 * 1000; // Default to 24 hours

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
      case 's': return value * 1000;
      case 'm': return value * 60 * 1000;
      case 'h': return value * 60 * 60 * 1000;
      case 'd': return value * 24 * 60 * 60 * 1000;
      default: return 24 * 60 * 60 * 1000;
    }
  }

  /**
   * Cleans up expired sessions
   */
  private cleanupExpiredSessions(): void {
    const now = new Date();
    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.expiresAt < now) {
        this.sessions.delete(sessionId);
      }
    }
  }
}

// Export session store instance
export const sessionStore = new SessionStore();
