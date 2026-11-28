import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    env: { ECAMP_NO_MAIN: '1' },
    testTimeout: 20_000,
  },
})
