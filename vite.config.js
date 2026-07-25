import { defineConfig } from 'vite';

export function basePlugin() {
  return {
    name: 'relative-base-path-fix',
    enforce: 'post',
    apply: 'build'
  };
}

export default defineConfig({
  base: './',
  server: {
    port: 3000,
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
});
