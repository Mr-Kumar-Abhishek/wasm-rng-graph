# WASM RNG Graph

Real-time flowing Random Number Generator (RNG) time-series visualizer built with **Rust + WebAssembly (`wasm-bindgen`)** and a mobile-first HTML5 Canvas oscilloscope UI.

Live Demo: https://mr-kumar-abhishek.github.io/wasm-rng-graph/

## Features
- **Continuous Time-Flowing Graph**: Smooth `requestAnimationFrame` horizontal time-scroll driven by a Rust ring buffer and time accumulator (`1–60 Hz`).
- **4 PRNG Engines**: `Xorshift64*`, `SplitMix64`, `PCG32 (XSH-RR)`, and `LCG64 (MMIX)`.
- **3 Distributions**: `Uniform`, `Gaussian (Box-Muller)`, and bounded `Random Walk`.
- **Live Rolling Telemetry**: Latest value, Mean, Std Dev, Window Min/Max, and total generated count.
- **Mobile-Friendly & Interactive**: Responsive layout, `44px+` touch targets, HiDPI canvas scaling, touch/pointer scrubbing crosshair, and CSV export.

## Project Structure
- `crates/rng-core` — Pure Rust PRNGs, distributions, ring buffer, rolling statistics, and 18 TDD unit tests.
- `crates/rng-wasm` — `wasm-bindgen` bindings exposing `WasmRngGraph`.
- `web/` — Responsive HTML/CSS/Canvas frontend.
- `docs/` — [GDD](docs/GDD.md), [SDLC](docs/SDLC.md), [Agile Sprints](docs/AGILE-SPRINTS.md), and [COCOMO 2000 Report](docs/COCOMO-2000-REPORT.md).

## Local Development & Verification
```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
wasm-pack build crates/rng-wasm --release --target web --out-dir ../../web/pkg
python3 -m http.server 8080 --directory web
```
