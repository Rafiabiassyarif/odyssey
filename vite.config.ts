import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const configDir = path.dirname(fileURLToPath(import.meta.url));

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
          const distDir = path.resolve(configDir, 'dist');
          const srcAssets = path.resolve(configDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const modelSrc = path.resolve(configDir, 'model');
          const modelDist = path.resolve(distDir, 'model');
          if (fs.existsSync(distDir) && fs.existsSync(modelSrc)) {
            fs.cpSync(modelSrc, modelDist, {recursive: true, force: true});
          }
          const ortSrc = path.resolve(configDir, 'node_modules/onnxruntime-web/dist');
          const ortDist = path.resolve(distDir, '_ort_wasm');
          if (fs.existsSync(distDir) && fs.existsSync(ortSrc)) {
            fs.mkdirSync(ortDist, {recursive: true});
            for (const entry of fs.readdirSync(ortSrc)) {
              if (
                entry.startsWith('ort-wasm-') &&
                (entry.endsWith('.wasm') || entry.endsWith('.mjs'))
              ) {
                fs.copyFileSync(path.join(ortSrc, entry), path.join(ortDist, entry));
              }
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(configDir, '.'),
      },
    },
    optimizeDeps: {
      exclude: ['onnxruntime-web'],
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
