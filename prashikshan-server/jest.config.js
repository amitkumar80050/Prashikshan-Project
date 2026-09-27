module.exports = {
  testEnvironment: 'node',
  rootDir: '.',
  testMatch: ['**/tests/**/*.test.js'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  collectCoverageFrom: [
    'src/modules/**/*.service.js',
    'src/modules/**/*.controller.js',
    'src/models/**/*.js',
    '!src/models/plugins/**',
  ],
  coverageDirectory: '<rootDir>/coverage',
  coverageReporters: ['text', 'html', 'lcov'],
  coverageThreshold: {
    global: { branches: 50, functions: 55, lines: 60, statements: 60 },
  },
  testTimeout: 20000,
  verbose: true,
};