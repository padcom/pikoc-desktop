# Pikoc capability probes (Workstream 0)

Executable evidence for `../docs/pikoc-capabilities.md`. Audited on **pikoc 0.4.0**
(`padcom/ppl` @ `b5a9a05`). They now need a compiler with the pikoc #82 fix (stdout flush):
0.4.2 or later (CI uses `toolchain.json`'s pin, 0.5.1).

```sh
pikoc test                                            # language, process, net, ffi probes
pikoc bench                                           # byte-copy cost
pikoc build --release src/stdio_echo.pi -o bin/stdio_echo
node harness/stdio-harness.mjs                       # framed binary stdio, parent side
```

| File | Covers |
|---|---|
| `src/basics.test.pi` | bytes, 64-bit ints, UTF-8, classes, callbacks, errors, async/timers/abort |
| `src/bytes.bench.pi` | `Uint8Array` copy/slice throughput |
| `src/stdio_echo.pi` + `harness/stdio-harness.mjs` | length-prefixed binary frames over stdin/stdout |
| `src/process.test.pi` | Pikoc as parent: spawn, pipes, exit codes, kill, NotFound, Pikoc↔Pikoc frames |
| `src/net.test.pi` | TCP echo / refused, UDP datagrams |
| `src/ffi.test.pi` | `extern "C"`, `c:` header import, termios on a pty |

`results/` holds the recorded harness output.
