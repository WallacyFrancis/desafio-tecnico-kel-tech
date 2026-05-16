import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({
  dir: './',
});

const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: '@happy-dom/jest-environment',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testMatch: ['**/__tests__/**/*.(test|spec).[jt]s?(x)'],
  testPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/.next/',
    '<rootDir>/.next-local/',
    '<rootDir>/__tests__/support/',
  ],
  collectCoverageFrom: [
    'app/api/**/route.ts',
    'src/components/**/*.{ts,tsx}',
    'src/hooks/**/*.ts',
    'src/ui/FileDropZone/**/*.tsx',
    'src/ui/StatusChip/**/*.tsx',
    'src/lib/validation/**/*.ts',
    '!src/**/*.d.ts',
    '!src/generated/**',
    '!src/mocks/**',
  ],
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 65,
      lines: 70,
      statements: 70,
    },
  },
};

export default createJestConfig(config);
