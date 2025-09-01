/**
 * Test setup file for the AFFORDMED evaluation backend
 * 
 * This file configures Jest and provides common test utilities
 * for all test suites.
 */

// ============================================================================
// JEST CONFIGURATION
// ============================================================================

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';
process.env.JWT_EXPIRES_IN = '1h';
process.env.AFFORDMED_AUTH_TOKEN = 'test-token';

// ============================================================================
// MOCK CONFIGURATION
// ============================================================================

// Mock the logging middleware to avoid actual API calls during tests
jest.mock('logging-middleware', () => ({
  Log: jest.fn().mockResolvedValue({ logID: 'test', message: 'Test log' }),
  LogSync: jest.fn(),
  setAuthToken: jest.fn(),
  initializeLogger: jest.fn(),
  updateLoggerConfig: jest.fn()
}));

// Mock bcrypt to avoid actual hashing during tests
jest.mock('bcryptjs', () => ({
  genSalt: jest.fn().mockResolvedValue('test-salt'),
  hash: jest.fn().mockResolvedValue('hashed-password'),
  compare: jest.fn().mockResolvedValue(true)
}));

// Mock jsonwebtoken to avoid actual token generation during tests
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn().mockReturnValue('test-jwt-token'),
  verify: jest.fn().mockReturnValue({
    userId: 'test-user-id',
    email: 'test@example.com',
    role: 'user',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600
  })
}));

// ============================================================================
// TEST UTILITIES
// ============================================================================

/**
 * Generates a mock user object for testing
 */
export function createMockUser(overrides: Partial<any> = {}) {
  return {
    id: '1',
    email: 'test@example.com',
    username: 'testuser',
    firstName: 'Test',
    lastName: 'User',
    password: 'hashedPassword123',
    isActive: true,
    role: 'user',
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z'),
    lastLoginAt: new Date('2024-01-01T00:00:00Z'),
    ...overrides
  };
}

/**
 * Generates a mock JWT payload for testing
 */
export function createMockJWTPayload(overrides: Partial<any> = {}) {
  return {
    userId: '1',
    email: 'test@example.com',
    role: 'user',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
    ...overrides
  };
}

/**
 * Generates a mock request object for testing
 */
export function createMockRequest(overrides: Partial<any> = {}) {
  return {
    method: 'GET',
    url: '/test',
    originalUrl: '/test',
    path: '/test',
    headers: {},
    body: {},
    query: {},
    params: {},
    ip: '127.0.0.1',
    get: jest.fn(),
    ...overrides
  };
}

/**
 * Generates a mock response object for testing
 */
export function createMockResponse() {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.end = jest.fn().mockReturnValue(res);
  return res;
}

/**
 * Generates a mock next function for testing
 */
export function createMockNext() {
  return jest.fn();
}

/**
 * Waits for a specified number of milliseconds
 */
export function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Generates a random string for testing
 */
export function generateRandomString(length: number = 10): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Generates a random email for testing
 */
export function generateRandomEmail(): string {
  const username = generateRandomString(8);
  const domain = generateRandomString(6);
  return `${username}@${domain}.com`;
}

/**
 * Generates a random user object for testing
 */
export function generateRandomUser(overrides: Partial<any> = {}) {
  return createMockUser({
    id: generateRandomString(8),
    email: generateRandomEmail(),
    username: generateRandomString(8),
    firstName: generateRandomString(6),
    lastName: generateRandomString(6),
    ...overrides
  });
}

// ============================================================================
// TEST HELPERS
// ============================================================================

/**
 * Clears all mocks between tests
 */
export function clearAllMocks() {
  jest.clearAllMocks();
  jest.resetAllMocks();
}

/**
 * Sets up common test environment
 */
export function setupTestEnvironment() {
  clearAllMocks();
  
  // Reset console methods to avoid noise in tests
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'info').mockImplementation(() => {});
}

/**
 * Restores console methods after tests
 */
export function restoreConsole() {
  jest.restoreAllMocks();
}

// ============================================================================
// ASSERTION HELPERS
// ============================================================================

/**
 * Asserts that a function throws an error with specific properties
 */
export async function expectThrowsAsync(
  method: Function,
  errorMessage?: string,
  errorType?: any
) {
  let error: any;
  
  try {
    await method();
  } catch (err) {
    error = err;
  }
  
  expect(error).toBeDefined();
  
  if (errorMessage) {
    expect(error.message).toContain(errorMessage);
  }
  
  if (errorType) {
    expect(error).toBeInstanceOf(errorType);
  }
}

/**
 * Asserts that a function does not throw an error
 */
export async function expectDoesNotThrowAsync(method: Function) {
  await expect(method()).resolves.not.toThrow();
}

// ============================================================================
// DATABASE MOCKING
// ============================================================================

/**
 * Mocks user repository methods
 */
export function mockUserRepository(methods: Partial<any> = {}) {
  const defaultMethods = {
    create: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findByUsername: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    list: jest.fn(),
    count: jest.fn()
  };

  return {
    ...defaultMethods,
    ...methods
  };
}

// ============================================================================
// AUTHENTICATION MOCKING
// ============================================================================

/**
 * Creates a mock authenticated request
 */
export function createAuthenticatedRequest(
  user: any = createMockUser(),
  overrides: Partial<any> = {}
) {
  return createMockRequest({
    headers: {
      authorization: 'Bearer test-token'
    },
    user: createMockJWTPayload({
      userId: user.id,
      email: user.email,
      role: user.role
    }),
    ...overrides
  });
}

/**
 * Creates a mock admin request
 */
export function createAdminRequest(overrides: Partial<any> = {}) {
  return createAuthenticatedRequest(
    createMockUser({ role: 'admin' }),
    overrides
  );
}

/**
 * Creates a mock moderator request
 */
export function createModeratorRequest(overrides: Partial<any> = {}) {
  return createAuthenticatedRequest(
    createMockUser({ role: 'moderator' }),
    overrides
  );
}

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

/**
 * Validates that a response has the correct structure
 */
export function expectValidResponseStructure(response: any) {
  expect(response).toHaveProperty('success');
  expect(typeof response.success).toBe('boolean');
  
  if (response.success) {
    expect(response).toHaveProperty('message');
    expect(response).toHaveProperty('data');
  } else {
    expect(response).toHaveProperty('error');
  }
}

/**
 * Validates that an error response has the correct structure
 */
export function expectValidErrorResponse(response: any, statusCode: number = 400) {
  expectValidResponseStructure(response);
  expect(response.success).toBe(false);
  expect(response).toHaveProperty('error');
  expect(response).toHaveProperty('timestamp');
  expect(response).toHaveProperty('path');
  expect(response).toHaveProperty('method');
}

// ============================================================================
// EXPORT ALL UTILITIES
// ============================================================================

export {
  createMockUser,
  createMockJWTPayload,
  createMockRequest,
  createMockResponse,
  createMockNext,
  wait,
  generateRandomString,
  generateRandomEmail,
  generateRandomUser,
  clearAllMocks,
  setupTestEnvironment,
  restoreConsole,
  expectThrowsAsync,
  expectDoesNotThrowAsync,
  mockUserRepository,
  createAuthenticatedRequest,
  createAdminRequest,
  createModeratorRequest,
  expectValidResponseStructure,
  expectValidErrorResponse
};
