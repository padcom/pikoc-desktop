/// <reference types="vite/client" />
import type { NativeBridge } from '@pikoc-desktop/communicator'

declare global {
  interface Window {
    pikocDesktop?: NativeBridge
  }
}
