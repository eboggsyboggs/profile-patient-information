module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  collectCoverage: true,
  coverageReporters: ['text', 'cobertura'],
  coverageDirectory: '../test-coverage/cdn',
  reporters: [
    'default',
    [
      'jest-junit',
      {
        outputDirectory: '../test-coverage/cdn',
      },
    ],
  ],
};
