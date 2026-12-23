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

<!-- BEGIN_BRAIN_DATA_ADDENDUM -->

---

## Antigravity Brain Data & AI Session Telemetry (`COCOMO II.2000 AI-Tools Calibrated Addendum`)

> Measured from `/home/userland/.gemini/antigravity-cli/brain` across **6** attributed AI session(s) and enriched via `gh` for `Mr-Kumar-Abhishek/wasm-rng-graph`.

| Metric | Value |
| :--- | ---: |
| **GitHub Repository (`gh`)** | [`Mr-Kumar-Abhishek/wasm-rng-graph`](https://github.com/Mr-Kumar-Abhishek/wasm-rng-graph) (Public, `47 KB` on GitHub) |
| **Primary Language (`gh`)** | `Rust` |
| **Attributed AI Sessions** | **6** |
| **Deduplicated Brain Data** | **0.17 MB** (`170.9 KB`) |
| **Raw Brain On-Disk Footprint** | 0.48 MB (`494.0 KB`) |
| **Estimated AI Tokens (`chars / 4`)** | **10,000** tokens |
| **Recorded Tool Calls** | 0 |
| **Brain Density (`KB / Code SLOC`)** | `0.12 KB/SLOC` (`7.2 tokens/SLOC`) |
| **Brain-to-GitHub Repo Size Ratio** | `3.64x` |
| **COCOMO II.2000 AI-Tools Calibrated Cost** | **$9,281** (`7,88,849 INR`, `0.82 PM`) |
| **Brain-Weighted Pro LLM Allocation (0.20% share)** | **$1** (`59 INR`) |

### Brain Data Category Breakdown (Deduplicated)

| Brain Category | Size (KB) | Size (MB) | Share |
| :--- | ---: | ---: | ---: |
| Transcripts (`transcript_full.jsonl`) | 123.9 KB | 0.12 MB | 72.5% |
| Steps, Tasks & Messages | 41.3 KB | 0.04 MB | 24.2% |
| Scratch Scripts (`scratch/`) | 4.8 KB | 0.00 MB | 2.8% |
| Artifacts & Media (`.md`, `.png`, `.jpg`) | 0.9 KB | 0.00 MB | 0.5% |

<!-- END_BRAIN_DATA_ADDENDUM -->
