module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  modulePathIgnorePatterns: ['[\\\\/]\\.next[\\\\/]'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },
};
