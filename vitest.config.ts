import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // jsdom is needed by the hooks and the DOM-dependent utils (TabManager, usePopper);
    // the pure functions run in it just as well
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    // The Testing Library cleanup after every test: the DOM must not leak between the tests
    setupFiles: ['./vitest.setup.ts'],
  },
});
