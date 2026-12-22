import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    port: 3000,
    open: false,
    host: true
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        watches: resolve(__dirname, 'watches.html'),
        explore: resolve(__dirname, 'explore.html'),
        buy: resolve(__dirname, 'buy.html'),
        about: resolve(__dirname, 'about.html'),
        news: resolve(__dirname, 'news.html'),
        contact: resolve(__dirname, 'contact.html')
      },
      output: {
        manualChunks: {
          'vendor-three': ['three']
        }
      }
    }
  }
});
