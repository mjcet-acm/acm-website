import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: 'jsdom',
    globalSetup: ['./vitest.global-setup.ts'],
    setupFiles: ['./vitest.setup.ts'],
    include: ['tests/int/**/*.int.spec.ts'],
    // The files share one database, and the seed test empties whole collections in it.
    fileParallelism: false,
    // A first run against an empty database pushes the whole schema before any test starts.
    hookTimeout: 120_000,
    testTimeout: 60_000,
  },
})
