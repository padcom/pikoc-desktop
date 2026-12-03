// The tools the app needs: the pikoc compiler (on the PATH) and the pikoc-desktop-host executable.
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { ResolvedConfig } from './config'
import { capture } from './processes'

/** The oldest pikoc the framework works with (pikoc #82: stdout reaches a pipe at once). */
export const MINIMUM_PIKOC = '0.4.3'

/**
 * Compares two `x.y.z` versions.
 *
 * @param a one version
 * @param b the other
 * @returns negative, zero or positive, as `a` is older, the same or newer
 */
export function compareVersions(a: string, b: string): number {
  const parts = (v: string) => v.split('.').map(n => Number.parseInt(n, 10) || 0)
  const [x, y] = [parts(a), parts(b)]
  const differs = [0, 1, 2].find(i => (x[i] ?? 0) !== (y[i] ?? 0))

  return differs === undefined ? 0 : (x[differs] ?? 0) - (y[differs] ?? 0)
}

export interface Pikoc {
  version: string
  /** Set when the version is older than MINIMUM_PIKOC (a local build may still have the fixes). */
  warning: string | null
}

function warningFor(version: string): string | null {
  return compareVersions(version, MINIMUM_PIKOC) < 0
    ? `pikoc ${version} is older than ${MINIMUM_PIKOC}; use a pikoc build with the fixes`
    : null
}

/**
 * The version in `pikoc --version`'s output: the Pikoc compiler says `pikoc x.y.z` (Debian's `pikoc`
 * is nano).
 *
 * @param output what it printed
 * @returns the version, if it's the Pikoc compiler
 */
export function pikocVersionIn(output: string): string | undefined {
  return /^pikoc (?<version>\d+\.\d+\.\d+)/mu.exec(output)?.groups?.version
}

/**
 * Finds pikoc on the PATH.
 *
 * @returns its version (and a warning if it's old), or null if there's none
 */
export async function findPikoc(): Promise<Pikoc | null> {
  const { code, output } = await capture('pikoc', ['--version'], process.cwd())
  const version = code === 0 ? pikocVersionIn(output) : undefined

  return version === undefined ? null : { version, warning: warningFor(version) }
}

const HOST_FILES: Partial<Record<NodeJS.Platform, string[]>> = {
  darwin: ['pikoc-desktop-host.app/Contents/MacOS/pikoc-desktop-host'],
  // Visual Studio's generator puts it in the configuration's directory.
  win32: ['Release/pikoc-desktop-host.exe', 'pikoc-desktop-host.exe'],
}

/**
 * Where the framework's own build puts the host (when the CLI runs from the framework's sources).
 *
 * @param platform the operating system
 * @returns the places it can be
 */
export function frameworkHosts(platform: NodeJS.Platform = process.platform): string[] {
  const dir = new URL(/* @vite-ignore */ '../../../build/cef/runtime/cef-host/', import.meta.url)

  return (HOST_FILES[platform] ?? ['pikoc-desktop-host']).map(file => fileURLToPath(new URL(file, dir)))
}

/**
 * The host executable: the config's `host`, $PIKOC_DESKTOP_HOST, or the framework's build.
 *
 * @param config the app
 * @param env the environment
 * @returns its path, or null if none exists
 */
export function findHost(config: ResolvedConfig, env: NodeJS.ProcessEnv = process.env): string | null {
  const candidates = [config.host, env.PIKOC_DESKTOP_HOST, ...frameworkHosts()]

  return candidates.find((p): p is string => p !== undefined && p !== '' && existsSync(p)) ?? null
}
