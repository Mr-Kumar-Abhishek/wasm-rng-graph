use std::collections::VecDeque;
use std::f64::consts::TAU;

const DEFAULT_FALLBACK_SEED: u64 = 0x9E37_79B9_7F4A_7C15;
const MIN_CAPACITY: usize = 30;
const MAX_CAPACITY: usize = 600;
const DEFAULT_CAPACITY: usize = 240;
const MIN_RATE_HZ: f64 = 1.0;
const MAX_RATE_HZ: f64 = 60.0;
const DEFAULT_RATE_HZ: f64 = 20.0;
const MAX_TICK_DT_MS: f64 = 250.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum PrngKind {
    Xorshift64Star = 0,
    SplitMix64 = 1,
    Pcg32 = 2,
    Lcg64 = 3,
}

impl PrngKind {
    pub fn from_u8(id: u8) -> Self {
        match id {
            1 => Self::SplitMix64,
            2 => Self::Pcg32,
            3 => Self::Lcg64,
            _ => Self::Xorshift64Star,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum DistributionKind {
    Uniform = 0,
    Gaussian = 1,
    RandomWalk = 2,
}

impl DistributionKind {
    pub fn from_u8(id: u8) -> Self {
        match id {
            1 => Self::Gaussian,
            2 => Self::RandomWalk,
            _ => Self::Uniform,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Sample {
    pub t_ms: f64,
    pub value: f64,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Stats {
    pub count: usize,
    pub total_generated: u64,
    pub latest: f64,
    pub min: f64,
    pub max: f64,
    pub mean: f64,
    pub std_dev: f64,
}

impl Default for Stats {
    fn default() -> Self {
        Self {
            count: 0,
            total_generated: 0,
            latest: 0.0,
            min: 0.0,
            max: 0.0,
            mean: 0.0,
            std_dev: 0.0,
        }
    }
}

#[derive(Debug, Clone)]
pub struct PrngState {
    kind: PrngKind,
    state: u64,
    inc: u64,
}

impl PrngState {
    pub fn new(kind: PrngKind, seed: u64) -> Self {
        let safe_seed = if seed == 0 {
            DEFAULT_FALLBACK_SEED
        } else {
            seed
        };
        let mut s = Self {
            kind,
            state: safe_seed,
            inc: (safe_seed.wrapping_mul(2)) | 1,
        };
        if kind == PrngKind::Pcg32 {
            s.state = 0;
            let _ = s.next_u64();
            s.state = s.state.wrapping_add(safe_seed);
            let _ = s.next_u64();
        }
        s
    }

    pub fn next_u64(&mut self) -> u64 {
        match self.kind {
            PrngKind::Xorshift64Star => {
                let mut x = self.state;
                if x == 0 {
                    x = DEFAULT_FALLBACK_SEED;
                }
                x ^= x >> 12;
                x ^= x << 25;
                x ^= x >> 27;
                self.state = x;
                x.wrapping_mul(0x2545_F491_4F6C_DD1D)
            }
            PrngKind::SplitMix64 => {
                self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
                let mut z = self.state;
                z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
                z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
                z ^ (z >> 31)
            }
            PrngKind::Pcg32 => {
                let hi = self.next_pcg32_word() as u64;
                let lo = self.next_pcg32_word() as u64;
                (hi << 32) | lo
            }
            PrngKind::Lcg64 => {
                self.state = self
                    .state
                    .wrapping_mul(6_364_136_223_846_793_005)
                    .wrapping_add(1_442_695_040_888_963_407);
                self.state
            }
        }
    }

    fn next_pcg32_word(&mut self) -> u32 {
        let old = self.state;
        self.state = old
            .wrapping_mul(6_364_136_223_846_793_005)
            .wrapping_add(self.inc | 1);
        let xorshifted = (((old >> 18) ^ old) >> 27) as u32;
        let rot = (old >> 59) as u32;
        xorshifted.rotate_right(rot)
    }

    /// Returns a uniform float in `[0.0, 1.0)`.
    pub fn next_f64(&mut self) -> f64 {
        let bits = self.next_u64() >> 11; // 53 bits of precision
        (bits as f64) * (1.0 / ((1u64 << 53) as f64))
    }
}

#[derive(Debug, Clone)]
pub struct RngGraphCore {
    prng: PrngState,
    seed: u64,
    algorithm: PrngKind,
    distribution: DistributionKind,
    range_min: f64,
    range_max: f64,
    rate_hz: f64,
    capacity: usize,
    paused: bool,
    samples: VecDeque<Sample>,
    total_generated: u64,
    last_tick_ms: Option<f64>,
    accum_ms: f64,
    walk_value: f64,
}

impl RngGraphCore {
    pub fn new(seed: u64) -> Self {
        let range_min = 0.0;
        let range_max = 100.0;
        let algorithm = PrngKind::Xorshift64Star;
        Self {
            prng: PrngState::new(algorithm, seed),
            seed,
            algorithm,
            distribution: DistributionKind::Uniform,
            range_min,
            range_max,
            rate_hz: DEFAULT_RATE_HZ,
            capacity: DEFAULT_CAPACITY,
            paused: false,
            samples: VecDeque::with_capacity(DEFAULT_CAPACITY),
            total_generated: 0,
            last_tick_ms: None,
            accum_ms: 0.0,
            walk_value: (range_min + range_max) * 0.5,
        }
    }

    pub fn set_algorithm(&mut self, algorithm: PrngKind) {
        self.algorithm = algorithm;
        let next_seed = self.seed ^ self.total_generated.wrapping_mul(0x9E37_79B9);
        self.prng = PrngState::new(algorithm, next_seed);
    }

    pub fn algorithm(&self) -> PrngKind {
        self.algorithm
    }

    pub fn set_distribution(&mut self, distribution: DistributionKind) {
        self.distribution = distribution;
        if distribution == DistributionKind::RandomWalk {
            self.walk_value = self
                .samples
                .back()
                .map(|s| s.value)
                .unwrap_or((self.range_min + self.range_max) * 0.5)
                .clamp(self.range_min, self.range_max);
        }
    }

    pub fn distribution(&self) -> DistributionKind {
        self.distribution
    }

    pub fn set_range(&mut self, min: f64, max: f64) {
        if !min.is_finite() || !max.is_finite() {
            return;
        }
        let (lo, mut hi) = if min <= max { (min, max) } else { (max, min) };
        if (hi - lo).abs() < 1e-6 {
            hi = lo + 1e-6;
        }
        self.range_min = lo;
        self.range_max = hi;
        self.walk_value = self.walk_value.clamp(self.range_min, self.range_max);
    }

    pub fn range_min(&self) -> f64 {
        self.range_min
    }

    pub fn range_max(&self) -> f64 {
        self.range_max
    }

    pub fn set_rate_hz(&mut self, hz: f64) {
        if hz.is_finite() {
            self.rate_hz = hz.clamp(MIN_RATE_HZ, MAX_RATE_HZ);
        }
    }

    pub fn rate_hz(&self) -> f64 {
        self.rate_hz
    }

    pub fn set_capacity(&mut self, capacity: usize) {
        let clamped = capacity.clamp(MIN_CAPACITY, MAX_CAPACITY);
        self.capacity = clamped;
        while self.samples.len() > self.capacity {
            self.samples.pop_front();
        }
    }

    pub fn capacity(&self) -> usize {
        self.capacity
    }

    pub fn set_paused(&mut self, paused: bool) {
        self.paused = paused;
        if paused {
            self.accum_ms = 0.0;
        }
    }

    pub fn toggle_pause(&mut self) -> bool {
        self.set_paused(!self.paused);
        self.paused
    }

    pub fn is_paused(&self) -> bool {
        self.paused
    }

    pub fn reseed(&mut self, seed: u64) {
        self.seed = seed;
        self.prng = PrngState::new(self.algorithm, seed);
    }

    pub fn clear(&mut self) {
        self.samples.clear();
        self.total_generated = 0;
        self.accum_ms = 0.0;
        self.last_tick_ms = None;
        self.walk_value = (self.range_min + self.range_max) * 0.5;
    }

    fn next_distribution_value(&mut self) -> f64 {
        let span = self.range_max - self.range_min;
        match self.distribution {
            DistributionKind::Uniform => {
                let u = self.prng.next_f64();
                self.range_min + u * span
            }
            DistributionKind::Gaussian => {
                let u1 = self.prng.next_f64().max(1e-12);
                let u2 = self.prng.next_f64();
                let z0 = (-2.0 * u1.ln()).sqrt() * (TAU * u2).cos();
                let mean = (self.range_min + self.range_max) * 0.5;
                let sigma = span / 6.0;
                (mean + z0 * sigma).clamp(self.range_min, self.range_max)
            }
            DistributionKind::RandomWalk => {
                let u = self.prng.next_f64();
                let step = (u * 2.0 - 1.0) * span * 0.08;
                self.walk_value = (self.walk_value + step).clamp(self.range_min, self.range_max);
                self.walk_value
            }
        }
    }

    pub fn push_sample(&mut self, t_ms: f64) -> Sample {
        let value = self.next_distribution_value();
        let sample = Sample { t_ms, value };
        if self.samples.len() >= self.capacity {
            self.samples.pop_front();
        }
        self.samples.push_back(sample);
        self.total_generated += 1;
        sample
    }

    pub fn tick(&mut self, now_ms: f64) -> usize {
        if !now_ms.is_finite() {
            return 0;
        }
        if self.paused {
            self.last_tick_ms = Some(now_ms);
            return 0;
        }

        let Some(prev_ms) = self.last_tick_ms else {
            self.last_tick_ms = Some(now_ms);
            self.push_sample(now_ms);
            return 1;
        };

        let dt = (now_ms - prev_ms).clamp(0.0, MAX_TICK_DT_MS);
        self.last_tick_ms = Some(now_ms);
        self.accum_ms += dt;

        let period_ms = 1000.0 / self.rate_hz;
        let count = (self.accum_ms / period_ms).floor() as usize;
        if count == 0 {
            return 0;
        }

        self.accum_ms -= (count as f64) * period_ms;
        for i in 0..count {
            let offset = (count - 1 - i) as f64 * period_ms;
            let sample_t = now_ms - offset;
            self.push_sample(sample_t);
        }
        count
    }

    pub fn samples(&self) -> &VecDeque<Sample> {
        &self.samples
    }

    pub fn values(&self) -> Vec<f64> {
        self.samples.iter().map(|s| s.value).collect()
    }

    pub fn timestamps(&self) -> Vec<f64> {
        self.samples.iter().map(|s| s.t_ms).collect()
    }

    pub fn stats(&self) -> Stats {
        let count = self.samples.len();
        if count == 0 {
            return Stats {
                total_generated: self.total_generated,
                ..Stats::default()
            };
        }

        let mut min = f64::INFINITY;
        let mut max = f64::NEG_INFINITY;
        let mut sum = 0.0;
        for s in &self.samples {
            if s.value < min {
                min = s.value;
            }
            if s.value > max {
                max = s.value;
            }
            sum += s.value;
        }
        let mean = sum / (count as f64);
        let var = self
            .samples
            .iter()
            .map(|s| {
                let d = s.value - mean;
                d * d
            })
            .sum::<f64>()
            / (count as f64);

        Stats {
            count,
            total_generated: self.total_generated,
            latest: self.samples.back().map(|s| s.value).unwrap_or(0.0),
            min,
            max,
            mean,
            std_dev: var.sqrt(),
        }
    }

    pub fn export_csv(&self) -> String {
        let mut out = String::from("index,timestamp_ms,value\n");
        for (idx, s) in self.samples.iter().enumerate() {
            out.push_str(&format!("{idx},{:.3},{:.6}\n", s.t_ms, s.value));
        }
        out
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn xorshift64_deterministic_and_non_zero() {
        let mut a = PrngState::new(PrngKind::Xorshift64Star, 42);
        let mut b = PrngState::new(PrngKind::Xorshift64Star, 42);
        let seq_a: Vec<u64> = (0..10).map(|_| a.next_u64()).collect();
        let seq_b: Vec<u64> = (0..10).map(|_| b.next_u64()).collect();
        assert_eq!(seq_a, seq_b);
        assert!(seq_a.iter().any(|&v| v != 0));
    }

    #[test]
    fn splitmix64_deterministic_and_distinct() {
        let mut a = PrngState::new(PrngKind::SplitMix64, 123);
        let mut b = PrngState::new(PrngKind::SplitMix64, 123);
        let mut c = PrngState::new(PrngKind::SplitMix64, 124);
        assert_eq!(a.next_u64(), b.next_u64());
        assert_ne!(a.next_u64(), c.next_u64());
    }

    #[test]
    fn pcg32_deterministic_and_in_unit_interval() {
        let mut a = PrngState::new(PrngKind::Pcg32, 999);
        let mut b = PrngState::new(PrngKind::Pcg32, 999);
        for _ in 0..100 {
            let va = a.next_f64();
            let vb = b.next_f64();
            assert_eq!(va, vb);
            assert!((0.0..1.0).contains(&va));
        }
    }

    #[test]
    fn lcg64_deterministic_and_in_unit_interval() {
        let mut a = PrngState::new(PrngKind::Lcg64, 777);
        let mut b = PrngState::new(PrngKind::Lcg64, 777);
        for _ in 0..100 {
            let va = a.next_f64();
            let vb = b.next_f64();
            assert_eq!(va, vb);
            assert!((0.0..1.0).contains(&va));
        }
    }

    #[test]
    fn zero_seed_sanitized_no_lockup() {
        for kind in [
            PrngKind::Xorshift64Star,
            PrngKind::SplitMix64,
            PrngKind::Pcg32,
            PrngKind::Lcg64,
        ] {
            let mut rng = PrngState::new(kind, 0);
            let first = rng.next_u64();
            let second = rng.next_u64();
            assert_ne!(first, 0);
            assert_ne!(first, second);
        }
    }

    #[test]
    fn uniform_respects_range_bounds() {
        let mut core = RngGraphCore::new(11);
        core.set_range(-25.0, 75.0);
        core.set_distribution(DistributionKind::Uniform);
        for i in 0..300 {
            let s = core.push_sample(i as f64 * 10.0);
            assert!((-25.0..=75.0).contains(&s.value));
        }
    }

    #[test]
    fn gaussian_respects_clamped_bounds_and_centers_near_mid() {
        let mut core = RngGraphCore::new(22);
        core.set_range(0.0, 100.0);
        core.set_distribution(DistributionKind::Gaussian);
        core.set_capacity(500);
        for i in 0..500 {
            let s = core.push_sample(i as f64 * 10.0);
            assert!((0.0..=100.0).contains(&s.value));
        }
        let stats = core.stats();
        assert!((stats.mean - 50.0).abs() < 6.0);
    }

    #[test]
    fn random_walk_stays_bounded_and_moves_smoothly() {
        let mut core = RngGraphCore::new(33);
        core.set_range(10.0, 20.0);
        core.set_distribution(DistributionKind::RandomWalk);
        let first = core.push_sample(0.0).value;
        let second = core.push_sample(50.0).value;
        assert!((10.0..=20.0).contains(&first));
        assert!((10.0..=20.0).contains(&second));
        assert!((second - first).abs() <= 10.0 * 0.08 + 1e-9);
    }

    #[test]
    fn ring_buffer_evicts_oldest_at_capacity() {
        let mut core = RngGraphCore::new(44);
        core.set_capacity(30);
        for i in 0..45 {
            core.push_sample(i as f64);
        }
        let ts = core.timestamps();
        assert_eq!(ts.len(), 30);
        assert_eq!(ts.first().copied(), Some(15.0));
        assert_eq!(ts.last().copied(), Some(44.0));
        assert_eq!(core.stats().total_generated, 45);
    }

    #[test]
    fn capacity_resize_truncates_oldest_samples() {
        let mut core = RngGraphCore::new(55);
        core.set_capacity(60);
        for i in 0..60 {
            core.push_sample(i as f64);
        }
        core.set_capacity(30);
        let ts = core.timestamps();
        assert_eq!(ts.len(), 30);
        assert_eq!(ts.first().copied(), Some(30.0));
    }

    #[test]
    fn rolling_stats_empty_defaults() {
        let core = RngGraphCore::new(66);
        let stats = core.stats();
        assert_eq!(stats.count, 0);
        assert_eq!(stats.total_generated, 0);
        assert_eq!(stats.mean, 0.0);
        assert_eq!(stats.std_dev, 0.0);
    }

    #[test]
    fn rolling_stats_exact_mean_min_max_stddev() {
        let mut core = RngGraphCore::new(77);
        core.samples.push_back(Sample {
            t_ms: 0.0,
            value: 10.0,
        });
        core.samples.push_back(Sample {
            t_ms: 1.0,
            value: 20.0,
        });
        core.samples.push_back(Sample {
            t_ms: 2.0,
            value: 30.0,
        });
        core.total_generated = 3;
        let stats = core.stats();
        assert_eq!(stats.count, 3);
        assert_eq!(stats.latest, 30.0);
        assert_eq!(stats.min, 10.0);
        assert_eq!(stats.max, 30.0);
        assert!((stats.mean - 20.0).abs() < 1e-9);
        let expected_std = (200.0_f64 / 3.0).sqrt();
        assert!((stats.std_dev - expected_std).abs() < 1e-9);
    }

    #[test]
    fn tick_emits_samples_at_configured_rate() {
        let mut core = RngGraphCore::new(88);
        core.set_rate_hz(20.0); // 50ms period
        assert_eq!(core.tick(1000.0), 1);
        assert_eq!(core.tick(1020.0), 0);
        assert_eq!(core.tick(1120.0), 2);
        assert_eq!(core.samples().len(), 3);
    }

    #[test]
    fn tick_clamps_large_dt_spike() {
        let mut core = RngGraphCore::new(99);
        core.set_rate_hz(20.0); // 50ms period
        assert_eq!(core.tick(0.0), 1);
        // 10_000ms gap should clamp to MAX_TICK_DT_MS (250ms) -> 5 samples
        let emitted = core.tick(10_000.0);
        assert_eq!(emitted, 5);
    }

    #[test]
    fn pause_freezes_generation_and_resume_continues() {
        let mut core = RngGraphCore::new(101);
        core.set_rate_hz(20.0);
        assert_eq!(core.tick(0.0), 1);
        assert!(core.toggle_pause());
        assert_eq!(core.tick(100.0), 0);
        assert_eq!(core.samples().len(), 1);
        assert!(!core.toggle_pause());
        assert_eq!(core.tick(200.0), 2);
    }

    #[test]
    fn clear_resets_buffer_and_keeps_config() {
        let mut core = RngGraphCore::new(202);
        core.set_algorithm(PrngKind::Pcg32);
        core.set_range(5.0, 15.0);
        core.push_sample(100.0);
        core.clear();
        assert_eq!(core.samples().len(), 0);
        assert_eq!(core.stats().total_generated, 0);
        assert_eq!(core.algorithm(), PrngKind::Pcg32);
        assert_eq!(core.range_min(), 5.0);
        assert_eq!(core.range_max(), 15.0);
    }

    #[test]
    fn set_range_swaps_inverted_bounds() {
        let mut core = RngGraphCore::new(303);
        core.set_range(100.0, 10.0);
        assert_eq!(core.range_min(), 10.0);
        assert_eq!(core.range_max(), 100.0);
    }

    #[test]
    fn export_csv_formats_header_and_rows() {
        let mut core = RngGraphCore::new(404);
        core.push_sample(123.5);
        let csv = core.export_csv();
        let lines: Vec<&str> = csv.lines().collect();
        assert_eq!(lines[0], "index,timestamp_ms,value");
        assert!(lines[1].starts_with("0,123.500,"));
    }
}
