# Agile Sprints: WASM RNG Graph

- **Sprint 1 — Core Engine & TDD**: Implement `PrngState`, `DistributionKind`, `RngGraphCore`, rolling `Stats`, and 18 unit tests in `crates/rng-core`.
- **Sprint 2 — WASM Bridge**: Expose `WasmRngGraph` via `wasm-bindgen` in `crates/rng-wasm` and verify `wasm-pack` output.
- **Sprint 3 — Mobile Canvas UI**: Build responsive layout, HiDPI canvas renderer, flowing time grid, touch scrub crosshair, and CSV export.
- **Sprint 4 — CI/CD & Pages**: Configure `ci.yml`, `pages.yml` (`gh-pages` branch), and verify live deployment in headless Chromium.
