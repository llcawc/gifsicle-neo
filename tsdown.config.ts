import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['./src/index.ts', './src/install.ts'],

  format: {
    esm: {
      fixedExtension: false,
      target: ['esnext'],
    },
  },
  dts: {
    tsgo: true,
  },
  exports: false,
})
