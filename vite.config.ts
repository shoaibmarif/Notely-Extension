import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

/** Rewrites the Chrome manifest for Firefox, so public/manifest.json stays the single source. */
function firefoxManifest(outDir: string): Plugin {
  return {
    name: 'notely-firefox-manifest',
    apply: 'build',
    closeBundle() {
      const { minimum_chrome_version: _min, side_panel, ...manifest } = JSON.parse(
        readFileSync(resolve(__dirname, 'public/manifest.json'), 'utf8'),
      )
      writeFileSync(resolve(__dirname, outDir, 'manifest.json'), JSON.stringify({
        ...manifest,
        name: 'Notely - Rich Text Notes & Web Clipper', // addons.mozilla.org allows 45 characters
        description: manifest.description.replace('for Chrome: side panel', 'for Firefox: sidebar'),
        // Firefox runs MV3 backgrounds as event pages, not service workers.
        background: { scripts: [manifest.background.service_worker], type: 'module' },
        permissions: manifest.permissions.filter((p: string) => p !== 'sidePanel'),
        sidebar_action: {
          default_panel: side_panel.default_path,
          default_title: manifest.short_name,
          default_icon: manifest.icons,
          open_at_install: false,
        },
        commands: {
          ...manifest.commands,
          'open-sidepanel': { ...manifest.commands['open-sidepanel'], description: 'Open Notely sidebar' },
        },
        browser_specific_settings: {
          gecko: {
            id: 'notely@shoaibmarif', // permanent once published
            strict_min_version: '140.0', // first version with built-in data consent
            data_collection_permissions: { required: ['none'] },
          },
        },
      }, null, 2) + '\n')
    },
  }
}

// `vite build` → Chrome (dist/), `vite build --mode firefox` → Firefox (dist-firefox/)
export default defineConfig(({ mode }) => {
  const firefox = mode === 'firefox'
  const outDir = firefox ? 'dist-firefox' : 'dist'
  return {
    plugins: [react(), firefox && firefoxManifest(outDir)],
    build: {
      outDir,
      emptyOutDir: true,
      cssCodeSplit: true,
      rollupOptions: {
        input: {
          popup: resolve(__dirname, 'popup.html'),
          options: resolve(__dirname, 'options.html'),
          sidepanel: resolve(__dirname, 'sidepanel.html'),
          // Service worker (ES module). Shares keys/types/defaults with the UI instead of duplicating them.
          background: resolve(__dirname, 'src/background.ts'),
        },
        output: {
          entryFileNames: (chunk) => chunk.name === 'background' ? 'background.js' : 'assets/[name]-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: (assetInfo) => {
            if (assetInfo.name?.endsWith('.css')) return 'assets/[name]-[hash][extname]'
            return 'assets/[name][extname]'
          },
        },
      },
    },
  }
})
