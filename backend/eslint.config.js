import tseslint from 'typescript-eslint';
export default [
  { ignores: ['src/generated/prisma/**'] },
  ...tseslint.configs.recommended,
];
