# COCOMO 2000 Report: WASM RNG Graph

## Scope
- `crates/rng-core` (Rust core + 18 TDD tests): ~0.43 KSLOC
- `crates/rng-wasm` (WASM bindings): ~0.10 KSLOC
- `web/` (HTML/CSS/JS Canvas UI): ~0.35 KSLOC
- **Total Estimated Size**: ~0.88 KSLOC (Organic / Semi-Detached Post-Architecture)

## Effort & Schedule (COCOMO II Basic Formula)
- Formula: `Effort = A * (Size)^E`, `Schedule = C * (Effort)^F`
- With `A = 2.94`, `E = 1.0997`, `Size = 0.88 KSLOC`:
  - **Nominal Effort**: `2.94 * (0.88)^1.0997 ≈ 2.55 Person-Months`
  - **Nominal Duration**: `3.67 * (2.55)^0.318 ≈ 4.94 Months` (traditional team baseline; accelerated via AI-assisted single-session engineering)
