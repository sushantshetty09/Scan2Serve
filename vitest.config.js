import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    testTimeout: 20000,
    hookTimeout: 30000,
    // Rules tests share one emulator; run files one at a time.
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      include: ['src/lib/**', 'src/firebase/services.js'],
      reporter: ['text', 'html'],
      thresholds: { lines: 80, functions: 80, statements: 80, branches: 75 }
    }
  }
})
