use rng_core::{DistributionKind, PrngKind, RngGraphCore};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub struct WasmRngGraph {
    inner: RngGraphCore,
}

#[wasm_bindgen]
impl WasmRngGraph {
    #[wasm_bindgen(constructor)]
    pub fn new(seed: u64) -> Self {
        Self {
            inner: RngGraphCore::new(seed),
        }
    }

    pub fn tick(&mut self, now_ms: f64) -> usize {
        self.inner.tick(now_ms)
    }

    pub fn values(&self) -> Vec<f64> {
        self.inner.values()
    }

    pub fn timestamps(&self) -> Vec<f64> {
        self.inner.timestamps()
    }

    pub fn latest(&self) -> f64 {
        self.inner.stats().latest
    }

    pub fn mean(&self) -> f64 {
        self.inner.stats().mean
    }

    pub fn std_dev(&self) -> f64 {
        self.inner.stats().std_dev
    }

    pub fn window_min(&self) -> f64 {
        self.inner.stats().min
    }

    pub fn window_max(&self) -> f64 {
        self.inner.stats().max
    }

    pub fn total_generated(&self) -> u64 {
        self.inner.stats().total_generated
    }

    pub fn sample_count(&self) -> usize {
        self.inner.stats().count
    }

    pub fn is_paused(&self) -> bool {
        self.inner.is_paused()
    }

    pub fn range_min(&self) -> f64 {
        self.inner.range_min()
    }

    pub fn range_max(&self) -> f64 {
        self.inner.range_max()
    }

    pub fn rate_hz(&self) -> f64 {
        self.inner.rate_hz()
    }

    pub fn capacity(&self) -> usize {
        self.inner.capacity()
    }

    pub fn set_algorithm(&mut self, id: u8) {
        self.inner.set_algorithm(PrngKind::from_u8(id));
    }

    pub fn set_distribution(&mut self, id: u8) {
        self.inner.set_distribution(DistributionKind::from_u8(id));
    }

    pub fn set_range(&mut self, min: f64, max: f64) {
        self.inner.set_range(min, max);
    }

    pub fn set_rate_hz(&mut self, hz: f64) {
        self.inner.set_rate_hz(hz);
    }

    pub fn set_capacity(&mut self, cap: usize) {
        self.inner.set_capacity(cap);
    }

    pub fn toggle_pause(&mut self) -> bool {
        self.inner.toggle_pause()
    }

    pub fn reseed(&mut self, seed: u64) {
        self.inner.reseed(seed);
    }

    pub fn clear(&mut self) {
        self.inner.clear();
    }

    pub fn export_csv(&self) -> String {
        self.inner.export_csv()
    }
}
