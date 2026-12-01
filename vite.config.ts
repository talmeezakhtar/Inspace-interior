import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { createServer, defineConfig, type Plugin } from 'vite';

/** Pre-render the plain catalogue (src/pages/Plain.tsx) to dist/catalogue/index.html. */
function plainCatalogue(): Plugin {
  let outDir = 'dist';
  return {
    name: 'plain-catalogue',
    apply: 'build',
    configResolved(c) {
      outDir = resolve(c.root, c.build.outDir);
    },
    async closeBundle() {
      const server = await createServer({ configFile: false, plugins: [react()], server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
      try {
        const { renderToString } = await import('react-dom/server');
        const { createElement } = await import('react');
        const { default: Plain } = await server.ssrLoadModule('/src/pages/Plain.tsx');
        const body = renderToString(createElement(Plain));
        const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Catalogue · Inspace Plywood &amp; Hardware, Haldwani</title><meta name="description" content="Plywood, veneers, laminates, flooring, windows, kitchens and hardware at Inspace, Haldwani."><style>body{margin:0;background:#efeae2;color:#141210;font:16px/1.6 system-ui,sans-serif}.plain{max-width:880px;margin:0 auto;padding:32px 16px 80px}h1,h2,h3{font-family:Georgia,serif;font-style:italic;font-weight:400;line-height:1.1}h1{font-size:44px}h2{margin-top:48px;font-size:32px;border-top:1px solid #0002;padding-top:24px}h3{margin:0;font-size:22px}ul{list-style:none;padding:0;display:grid;gap:20px}li p{margin:4px 0}a{color:#3b2a20}</style></head><body>${body}</body></html>`;
        mkdirSync(resolve(outDir, 'catalogue'), { recursive: true });
        writeFileSync(resolve(outDir, 'catalogue/index.html'), html);
      } finally {
        await server.close();
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), plainCatalogue()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/three/')) return 'three';
          if (id.includes('node_modules')) return 'vendor';
        },
      },
    },
  },
});
