export default {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: '<rootDir>/tsconfig.test.json',
        diagnostics: { ignoreCodes: [1343] },
        astTransformers: {
          before: [
            {
              path: 'ts-jest-mock-import-meta',
              options: { metaObjectReplacement: { env: { VITE_API_URL: 'http://localhost:3001' } } },
            },
          ],
        },
      },
    ],
  },
  moduleNameMapper: {
    '\\.css$': '<rootDir>/src/testing/styleMock.cjs',
    '\\.svg$': '<rootDir>/src/testing/fileMock.cjs',
  },
  setupFilesAfterEnv: ['<rootDir>/src/testing/setupTests.ts'],
}
