import './style.css'
import { type NativeBridge, bridgeTransport } from '@pikoc-desktop/communicator'
import { createApp } from 'vue'
import App from './App.vue'
import { mockBackend } from './mock-backend'

declare global {
  interface Window {
    pikocDesktop?: NativeBridge
  }
}

// In Pikoc Desktop the native bridge; in a plain browser (`pnpm ui`) the mock backend.
const bridge = window.pikocDesktop
createApp(App, { transport: bridge ? bridgeTransport(bridge) : mockBackend(), mock: !bridge }).mount('#app')
