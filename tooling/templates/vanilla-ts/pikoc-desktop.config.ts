import { defineConfig } from 'pikoc-desktop'

// The standard layout needs no more: apps/frontend (Vite), apps/backend (Pikoc), and the contract
// in packages/contracts/app.cddl (generated into both by `pikoc-desktop generate`).
export default defineConfig({
  app: { id: '{{appId}}', name: '{{appName}}', version: '0.1.0' },
  // The host's native services the backend may use (Host in pikoc-desktop/communicator): window,
  // dialogs, notifications. Anything not listed fails with NOT_ALLOWED.
  capabilities: ['window'],
})
