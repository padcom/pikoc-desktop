# Pikoc Desktop

Native desktop applications with a [Pikoc](https://github.com/aplaline/pikoc) backend and a
TypeScript + Vite UI, hosted by Chromium (CEF). The shipped app has no Node.js runtime: a C++ CEF
host runs the window, a compiled Pikoc process runs the application logic, and the two talk through
small, matching `Communicator` libraries over CBOR.

> **Status (2026-11-07): it works on linux-arm64.** Phases F0–F5 are done there (PLAN.md):
> - the CEF host with the sandbox on;
> - typed CBOR RPC, events and subscriptions between a Vite frontend and a compiled Pikoc backend;
> - the `pikoc-desktop` CLI with a live dev loop;
> - native services behind capabilities;
> - single instance, orderly close, crash and hang recovery.
>
> F6/F7 so far: portable bundles and archives (`pikoc-desktop build`/`package`). Still open: the AppImage, the other five targets, and published packages and runtimes. Start with the [tutorial](docs/tutorial.md).

## Layout

| Path | What |
|---|---|
| `packages/protocol` | Wire protocol constants (TS) |
| `packages/communicator-ts` | TypeScript Communicator |
| `packages/communicator-pikoc` | Pikoc Communicator (Pikoc library) |
| `packages/schema-tooling` | Contract → types and validators |
| `runtime/cef-host` | `pikoc-desktop-host`, the C++ CEF Views host |
| `runtime/ipc` | Native framing / transports (C++) |
| `tooling/cli` | The `pikoc-desktop` CLI |
| `tooling/vite-plugin`, `tooling/templates` | Vite integration, `create` templates |
| `apps/`, `tests/` | Example apps; integration and end-to-end tests |
| `probes/` | Pikoc capability probes (Workstream 0) |
| `docs/` | [Tutorial](docs/tutorial.md), [architecture](docs/architecture.md), [protocol](docs/protocol.md), [security model](docs/security-model.md), [troubleshooting](docs/troubleshooting.md), [versioning](docs/versioning.md), [ADRs](docs/adr/README.md), [toolchain](docs/toolchain.md), [Linux](docs/platform-linux.md), [Pikoc capabilities](docs/pikoc-capabilities.md) |

## Development

Prerequisites (versions in [`toolchain.json`](toolchain.json)): Node.js from `.nvmrc`, pnpm,
CMake ≥ 3.28, a C++20 compiler, and Pikoc ≥ 0.4.3 (a
[pikoc](https://github.com/aplaline/pikoc) release; see [docs/toolchain.md](docs/toolchain.md)).

```sh
nvm install                # Node from .nvmrc
npm install -g pnpm@12.26.0
pnpm install
pnpm check                 # lint, build, typecheck, test, native build + ctest, Pikoc tests
```

Individual steps: `pnpm lint`, `pnpm build`, `pnpm typecheck`, `pnpm test`, `pnpm native`,
`pnpm pikoc:test`.

The CEF host (Linux for now, see [docs/platform-linux.md](docs/platform-linux.md)):

```sh
pnpm cef              # fetch + verify the pinned CEF, build the host, stage the runtime, run the ctests
build/cef/runtime/cef-host/pikoc-desktop-host --help
```

`pnpm cef` runs 16 ctests. Some need a display (Xvfb works) and `pikoc` on the `PATH`, and are skipped without them:
- the host's self-tests (assets, CSP, bridge, navigation, sandbox);
- single instance, orderly close, hang and crash-loop recovery, a missing sandbox;
- hello-world end to end;
- the CLI's dev loop and its bundle.

## Releasing

See [docs/releasing.md](docs/releasing.md).

## Related projects

These are independent projects: Pikoc Desktop doesn't depend on them.

- [pikoc-mavlink](https://github.com/aplaline/pikoc-mavlink): MAVLink 1 and 2 for Pikoc.
- [pikoc-serialport](https://github.com/aplaline/pikoc-serialport): serial ports for Pikoc.
- The Drone Configurator, a MAVLink configuration dashboard built with Pikoc Desktop on both of them. It's the reference application (`../drone-configurator` next to this checkout).

## License

MIT for Pikoc Desktop's own code (see [LICENSE](LICENSE)); third-party components keep their
licenses.
