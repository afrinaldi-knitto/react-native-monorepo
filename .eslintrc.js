module.exports = {
  root: true,
  extends: '@react-native',
  plugins: ['unused-imports'],
  rules: {
    '@typescript-eslint/no-unused-vars': 'off',
    'no-unused-vars': 'off',
    'unused-imports/no-unused-imports': 'warn',
    'no-void': 'off',
    'react-native/no-inline-styles': 'off',
    'no-extend-native': 'off',
    'react-hooks/exhaustive-deps': 'warn',
  },
  overrides: [
    {
      files: ['*.ts', '*.tsx'],
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
      rules: {
        '@typescript-eslint/no-deprecated': 'warn',
      },
    },
    {
      files: ['*.js'],
      rules: {
        '@typescript-eslint/no-deprecated': 'off',
      },
    },
  ],
};
