# Design Document (GDD): WASM RNG Graph

## 1. Overview
`wasm-rng-graph` is a real-time client-side random number visualization tool running deterministic PRNG algorithms compiled from Rust to WebAssembly.

## 2. Core Mechanics
- **Continuous Time Stream**: `RngGraphCore::tick(now_ms)` accumulates elapsed milliseconds (clamped at 250 ms to avoid tab-resume spikes) and emits samples at `1–60 Hz`.
- **Rolling Window**: A `VecDeque<Sample>` retains the most recent `30–600` samples in `O(1)` amortized time.
- **Algorithms**: `Xorshift64*`, `SplitMix64`, `PCG32`, `LCG64`.
- **Distributions**: `Uniform`, `Gaussian` (Box-Muller), and `RandomWalk`.

## 3. Mobile-First UX
- Responsive CSS grid (`2x2` telemetry on phones, `4x1` + side controls on desktop).
- `touch-action: none` on the canvas enables smooth finger scrubbing without scrolling the page.
