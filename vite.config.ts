import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const imageFolders = ['src/assets', 'src/images'];
          if (fs.existsSync(distDir)) {
            for (const folder of imageFolders) {
              const source = path.resolve(__dirname, folder);
              const destination = path.resolve(distDir, folder);
              if (fs.existsSync(source)) {
                fs.cpSync(source, destination, {recursive: true, force: true});
              }
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          about: path.resolve(__dirname, 'about.html'),
          product: path.resolve(__dirname, 'product.html'),
          features: path.resolve(__dirname, 'features.html'),
          pricing: path.resolve(__dirname, 'pricing.html'),
          contact: path.resolve(__dirname, 'contact.html'),
          booking: path.resolve(__dirname, 'booking.html'),
        },
        output: {
          manualChunks(id) {
            if (id.includes('/node_modules/motion/')) return 'motion';
            if (id.includes('/node_modules/lucide-react/')) return 'icons';
            if (
              id.includes('/node_modules/react/') ||
              id.includes('/node_modules/react-dom/')
            ) {
              return 'react';
            }
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
