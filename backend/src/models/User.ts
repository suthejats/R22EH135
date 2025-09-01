/**
 * User model and database schema for the AFFORDMED evaluation
 * 
 * This represents a complete user management system with proper
 * validation, security, and database operations.
 */

import { Log } from 'logging-middleware';

// ============================================================================
// USER INTERFACES
// ============================================================================

/**
 * Base user interface with common properties
 */
export interface IUser {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

/**
 * User creation interface (without auto-generated fields)
 */
export interface ICreateUser {
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  password: string;
  role?: UserRole;
}

/**
 * User update interface (all fields optional)
 */
export interface IUpdateUser {
  email?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
  role?: UserRole;
}

/**
 * User authentication interface
 */
export interface IUserAuth {
  email: string;
  password: string;
}

/**
 * User roles for access control
 */
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  MODERATOR = 'moderator'
}

/**
 * User search and filter options
 */
export interface IUserFilters {
  search?: string;
  role?: UserRole;
  isActive?: boolean;
  limit?: number;
  offset?: number;
}

// ============================================================================
// USER VALIDATION
// ============================================================================

/**
 * Validates user creation data
 */
export function validateCreateUser(userData: ICreateUser): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Email validation
  if (!userData.email || !isValidEmail(userData.email)) {
    errors.push('Valid email is required');
  }

  // Username validation
  if (!userData.username || userData.username.length < 3) {
    errors.push('Username must be at least 3 characters long');
  }

  // Name validation
  if (!userData.firstName || userData.firstName.trim().length === 0) {
    errors.push('First name is required');
  }

  if (!userData.lastName || userData.lastName.trim().length === 0) {
    errors.push('Last name is required');
  }

  // Password validation
  if (!userData.password || userData.password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validates user update data
 */
export function validateUpdateUser(userData: IUpdateUser): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Email validation (if provided)
  if (userData.email && !isValidEmail(userData.email)) {
    errors.push('Valid email is required');
  }

  // Username validation (if provided)
  if (userData.username && userData.username.length < 3) {
    errors.push('Username must be at least 3 characters long');
  }

  // Name validation (if provided)
  if (userData.firstName && userData.firstName.trim().length === 0) {
    errors.push('First name cannot be empty');
  }

  if (userData.lastName && userData.lastName.trim().length === 0) {
    errors.push('Last name cannot be empty');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Email validation helper
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// ============================================================================
// USER UTILITIES
// ============================================================================

/**
 * Generates a display name from user data
 */
export function generateDisplayName(user: IUser): string {
  return `${user.firstName} ${user.lastName}`.trim();
}

/**
 * Checks if user has admin privileges
 */
export function isAdmin(user: IUser): boolean {
  return user.role === UserRole.ADMIN;
}

/**
 * Checks if user has moderator or higher privileges
 */
export function isModerator(user: IUser): boolean {
  return user.role === UserRole.MODERATOR || user.role === UserRole.ADMIN;
}

/**
 * Sanitizes user data for public responses (removes sensitive information)
 */
export function sanitizeUser(user: IUser): Omit<IUser, 'password'> {
  const { password, ...sanitizedUser } = user as any;
  return sanitizedUser;
}

// ============================================================================
// USER EVENTS AND LOGGING
// ============================================================================

/**
 * Logs user-related events for audit trail
 */
export class UserEventLogger {
  /**
   * Logs user creation
   */
  static async logUserCreated(userId: string, email: string, role: UserRole): Promise<void> {
    await Log("backend", "info", "service", `User created: ${email} with role ${role}`);
  }

  /**
   * Logs user authentication
   */
  static async logUserLogin(userId: string, email: string, success: boolean): Promise<void> {
    const level = success ? "info" : "warn";
    const message = success 
      ? `User login successful: ${email}`
      : `Failed login attempt for email: ${email}`;
    
    await Log("backend", level, "auth", message);
  }

  /**
   * Logs user updates
   */
  static async logUserUpdated(userId: string, email: string, changes: string[]): Promise<void> {
    await Log("backend", "info", "service", `User updated: ${email} - Changes: ${changes.join(', ')}`);
  }

  /**
   * Logs user deletion
   */
  static async logUserDeleted(userId: string, email: string): Promise<void> {
    await Log("backend", "warn", "service", `User deleted: ${email} (ID: ${userId})`);
  }

  /**
   * Logs role changes
   */
  static async logRoleChange(userId: string, email: string, oldRole: UserRole, newRole: UserRole): Promise<void> {
    await Log("backend", "info", "auth", `User role changed: ${email} from ${oldRole} to ${newRole}`);
  }
}

// ============================================================================
// MOCK DATABASE OPERATIONS
// ============================================================================

/**
 * Mock user repository for demonstration purposes
 * In a real application, this would connect to an actual database
 */
export class MockUserRepository {
  private users: Map<string, IUser> = new Map();
  private nextId = 1;

  /**
   * Creates a new user
   */
  async create(userData: ICreateUser): Promise<IUser> {
    const id = (this.nextId++).toString();
    const now = new Date();
    
    const user: IUser = {
      id,
      email: userData.email.toLowerCase(),
      username: userData.username.toLowerCase(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      isActive: true,
      role: userData.role || UserRole.USER,
      createdAt: now,
      updatedAt: now
    };

    this.users.set(id, user);
    
    // Log the user creation
    await UserEventLogger.logUserCreated(id, user.email, user.role);
    
    return user;
  }

  /**
   * Finds a user by ID
   */
  async findById(id: string): Promise<IUser | null> {
    return this.users.get(id) || null;
  }

  /**
   * Finds a user by email
   */
  async findByEmail(email: string): Promise<IUser | null> {
    const normalizedEmail = email.toLowerCase();
    for (const user of this.users.values()) {
      if (user.email === normalizedEmail) {
        return user;
      }
    }
    return null;
  }

  /**
   * Finds a user by username
   */
  async findByUsername(username: string): Promise<IUser | null> {
    const normalizedUsername = username.toLowerCase();
    for (const user of this.users.values()) {
      if (user.username === normalizedUsername) {
        return user;
      }
    }
    return null;
  }

  /**
   * Updates a user
   */
  async update(id: string, updateData: IUpdateUser): Promise<IUser | null> {
    const user = this.users.get(id);
    if (!user) return null;

    const changes: string[] = [];
    const updatedUser = { ...user, updatedAt: new Date() };

    if (updateData.email && updateData.email !== user.email) {
      updatedUser.email = updateData.email.toLowerCase();
      changes.push('email');
    }

    if (updateData.username && updateData.username !== user.username) {
      updatedUser.username = updateData.username.toLowerCase();
      changes.push('username');
    }

    if (updateData.firstName && updateData.firstName !== user.firstName) {
      updatedUser.firstName = updateData.firstName;
      changes.push('firstName');
    }

    if (updateData.lastName && updateData.lastName !== user.lastName) {
      updatedUser.lastName = updateData.lastName;
      changes.push('lastName');
    }

    if (updateData.isActive !== undefined && updateData.isActive !== user.isActive) {
      updatedUser.isActive = updateData.isActive;
      changes.push('isActive');
    }

    if (updateData.role && updateData.role !== user.role) {
      const oldRole = user.role;
      updatedUser.role = updateData.role;
      changes.push('role');
      
      // Log role change separately
      await UserEventLogger.logRoleChange(id, user.email, oldRole, updateData.role);
    }

    this.users.set(id, updatedUser);

    // Log the update
    if (changes.length > 0) {
      await UserEventLogger.logUserUpdated(id, user.email, changes);
    }

    return updatedUser;
  }

  /**
   * Deletes a user
   */
  async delete(id: string): Promise<boolean> {
    const user = this.users.get(id);
    if (!user) return false;

    this.users.delete(id);
    
    // Log the deletion
    await UserEventLogger.logUserDeleted(id, user.email);
    
    return true;
  }

  /**
   * Lists users with filtering and pagination
   */
  async list(filters: IUserFilters = {}): Promise<{ users: IUser[]; total: number }> {
    let filteredUsers = Array.from(this.users.values());

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredUsers = filteredUsers.filter(user => 
        user.email.includes(searchLower) ||
        user.username.includes(searchLower) ||
        user.firstName.toLowerCase().includes(searchLower) ||
        user.lastName.toLowerCase().includes(searchLower)
      );
    }

    // Apply role filter
    if (filters.role) {
      filteredUsers = filteredUsers.filter(user => user.role === filters.role);
    }

    // Apply active filter
    if (filters.isActive !== undefined) {
      filteredUsers = filteredUsers.filter(user => user.isActive === filters.isActive);
    }

    const total = filteredUsers.length;

    // Apply pagination
    if (filters.offset || filters.limit) {
      const offset = filters.offset || 0;
      const limit = filters.limit || 10;
      filteredUsers = filteredUsers.slice(offset, offset + limit);
    }

    return { users: filteredUsers, total };
  }

  /**
   * Counts total users
   */
  async count(): Promise<number> {
    return this.users.size;
  }
}

// Export the mock repository as the default user repository
export const userRepository = new MockUserRepository();
