import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'url';

export default defineConfig({
  test: {
    environment: 'node',
    env: {
      DATABASE_URL: 'postgresql://test_user:test_password@localhost:5433/test_db'
    },
    include: ['src/tests/**/*.test.ts'],
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
    fileParallelism: false,
    pool: 'forks',
    testTimeout: 15000,
    hookTimeout: 15000,
    teardownTimeout: 5000
  },
});
