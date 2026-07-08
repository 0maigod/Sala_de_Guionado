import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'url';

export default defineConfig({
  test: {
    environment: 'node',
    env: {
      DATABASE_URL: 'postgresql://sala_user:sala_password@localhost:5432/sala_db'
    },
    include: ['src/tests/**/*.test.ts'],
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
    fileParallelism: false
  },
});
