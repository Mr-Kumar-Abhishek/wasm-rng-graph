# Software Development Life Cycle (SDLC): WASM RNG Graph

1. **Requirements & Architecture**: Define zero-dependency Rust core (`rng-core`), WASM boundary (`rng-wasm`), and mobile-first HTML5 Canvas frontend (`web/`).
2. **Test-Driven Development**: Write 18 unit tests covering PRNG determinism, zero-seed safety, distribution bounds, ring-buffer eviction, rolling stats, pause/resume, and CSV export.
3. **Implementation & Styling**: Build `WasmRngGraph` and responsive `requestAnimationFrame` time-series renderer.
4. **Verification**: Run `cargo fmt`, `cargo clippy -D warnings`, `cargo test`, `wasm-pack build`, and headless Chromium desktop/mobile checks.
5. **CI/CD**: Automated checks on every push (`ci.yml`) and `gh-pages` deployment (`pages.yml`).
