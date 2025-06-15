export default {
  parser: '@typescript-eslint/parser',
  extends: [
      'eslint:recommended',
      'plugin:@typescript-eslint/recommended',
  ],
  rules: {
      '@typescript-eslint/no-unused-vars': [
          'warn',
          { 
              vars: 'all', 
              varsIgnorePattern: '^_', // Ignore variables starting with _
              args: 'after-used', 
              argsIgnorePattern: '^_' // Ignore function arguments starting with _
          }
      ],
  },
};