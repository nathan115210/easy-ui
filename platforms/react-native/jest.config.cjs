/** @type {import('jest').Config} */
module.exports = {
  preset: '@react-native/jest-preset',
  testMatch: ['<rootDir>/src/**/*.test.tsx'],
  // React Native and workspace packages ship ESM; transform them. The optional
  // `.pnpm/<dir>/node_modules/` prefix matches pnpm's virtual store layout.
  transformIgnorePatterns: [
    'node_modules/(?!(\\.pnpm/[^/]+/node_modules/)?((jest-)?react-native|@react-native(-community)?|@nathan115210)/)',
  ],
  moduleNameMapper: {
    '^@nathan115210/tokens/native$': '<rootDir>/../../shared/tokens/dist/native/index.js',
  },
};
