# Releasing Pikoc Desktop

A release publishes two things that are versioned separately ([versioning.md](versioning.md)):

- **the runtime** per target: `pikoc-desktop-host` with CEF, as `pikoc-desktop-runtime-<version>-<target>.tar.gz` (+ `.sha256`), attached to a GitHub release;
- **the packages**, one version for all: `@pikoc-desktop/protocol`, `@pikoc-desktop/communicator`, `@pikoc-desktop/communicator-pikoc`, `@pikoc-desktop/schema-tooling`, `@pikoc-desktop/vite-plugin` and the `pikoc-desktop` CLI, published to npm.

Nothing here is automated yet: there's no release workflow. The steps are manual, and each can be checked.

## Before

1. `main` is green in CI: JS, native, CEF host and Pikoc jobs.
2. Locally, on each target being released: `pnpm check`, then `pnpm cef`. The latter builds the host, stages the runtime and runs the 19 host ctests, including `hello-world.self-test`, `cli.dev-loop` and `cli.bundle`.
3. The Pikoc version the framework needs is released: `toolchain.json`'s `pikoc.minimum` (0.5.1), and it's what `runtime.json` records.
4. For 1.0 only: the six-target smoke matrix (PLAN.md, F7). Until then, releases are 0.x and linux-arm64 is the target that's checked.

## Versions

- **Runtime:** `project(pikoc_desktop_runtime VERSION x.y.z)` in `CMakeLists.txt`. Bump it when the host or CEF changes.
- **Packages:** every `package.json` under `packages/` and `tooling/` gets the same version, and so does `packages/communicator-pikoc/project.json`. The template refers to them through `{{dep:…}}` and `{{version:…}}` placeholders, so a created app picks up the new versions.
- **Protocol:** stays 1 unless a change breaks old peers (see versioning.md).

## The runtime

On each target machine:

```sh
pnpm cef                        # build the host, then stage and test the runtime
ls build/runtime/               # pikoc-desktop-runtime-<version>-<target>.tar.gz and .sha256
```

`scripts/stage-runtime.mjs` strips the shared libraries, hashes every file into `runtime.json`, and writes the archive and its checksum. The licenses (CEF, Chromium credits, Pikoc Desktop) are inside, under `licenses/`.

Create the GitHub release `runtime-v<version>` and attach each target's archive and `.sha256`. The CLI downloads a runtime by URL: an app sets `runtime` to it, or `$PIKOC_DESKTOP_RUNTIME` does. It checks the `.sha256` and then every file against `runtime.json`, and caches what it downloaded.

## The packages

Every package is `"private": true` today, so nothing is published by accident, and `pnpm publish`
skips private packages. The first release removes that flag on purpose: a reviewed change of its own.

```sh
pnpm build
pnpm -r publish --access public --dry-run   # check what each package contains
pnpm -r publish --access public
```

Publish in dependency order, which `pnpm -r` follows: protocol, schema-tooling, communicator, communicator-pikoc, vite-plugin, then the CLI. Each package carries `LICENSE`; a test keeps the copies identical to the repository's.

## After

- In a clean directory, with nothing linked:
  ```sh
  npx pikoc-desktop@<version> create demo
  cd demo
  pnpm install
  pnpm test
  pnpm exec pikoc-desktop build
  ```
  Run the bundle's launcher with a bare `PATH`, as `cli.bundle` does. It must start without Node, pnpm or Pikoc.
- Update the tutorial's version numbers and the Drone Configurator's dependencies.

## Not yet

- No release workflow builds the runtimes on native runners for the six targets (F6).
- The AppImage needs `appimagetool`. `pikoc-desktop package` makes the AppDir.
- Signing and notarization for macOS and Windows are deferred (F7).
