import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // Process entry points contain wiring only.
      exclude: ['src/server.ts', 'src/seed.ts'],
      reporter: ['text', 'html'],
    },
  },
});
