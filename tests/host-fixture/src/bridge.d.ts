/** The native bridge the host injects into trusted main frames: protocol envelopes as ArrayBuffers. */
interface PikocDesktopBridge {
  readonly hostVersion: string
  send(message: ArrayBuffer): void
  onmessage: ((message: ArrayBuffer, liveContexts: number) => void) | null
}

interface Window {
  pikocDesktop?: PikocDesktopBridge
  inlineScriptRan?: boolean
}
