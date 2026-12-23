/* tslint:disable */
/* eslint-disable */

export class WasmRngGraph {
    free(): void;
    [Symbol.dispose](): void;
    capacity(): number;
    clear(): void;
    export_csv(): string;
    is_paused(): boolean;
    latest(): number;
    mean(): number;
    constructor(seed: bigint);
    range_max(): number;
    range_min(): number;
    rate_hz(): number;
    reseed(seed: bigint): void;
    sample_count(): number;
    set_algorithm(id: number): void;
    set_capacity(cap: number): void;
    set_distribution(id: number): void;
    set_range(min: number, max: number): void;
    set_rate_hz(hz: number): void;
    std_dev(): number;
    tick(now_ms: number): number;
    timestamps(): Float64Array;
    toggle_pause(): boolean;
    total_generated(): bigint;
    values(): Float64Array;
    window_max(): number;
    window_min(): number;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_wasmrnggraph_free: (a: number, b: number) => void;
    readonly wasmrnggraph_capacity: (a: number) => number;
    readonly wasmrnggraph_clear: (a: number) => void;
    readonly wasmrnggraph_export_csv: (a: number) => [number, number];
    readonly wasmrnggraph_is_paused: (a: number) => number;
    readonly wasmrnggraph_latest: (a: number) => number;
    readonly wasmrnggraph_mean: (a: number) => number;
    readonly wasmrnggraph_new: (a: bigint) => number;
    readonly wasmrnggraph_range_max: (a: number) => number;
    readonly wasmrnggraph_range_min: (a: number) => number;
    readonly wasmrnggraph_rate_hz: (a: number) => number;
    readonly wasmrnggraph_reseed: (a: number, b: bigint) => void;
    readonly wasmrnggraph_sample_count: (a: number) => number;
    readonly wasmrnggraph_set_algorithm: (a: number, b: number) => void;
    readonly wasmrnggraph_set_capacity: (a: number, b: number) => void;
    readonly wasmrnggraph_set_distribution: (a: number, b: number) => void;
    readonly wasmrnggraph_set_range: (a: number, b: number, c: number) => void;
    readonly wasmrnggraph_set_rate_hz: (a: number, b: number) => void;
    readonly wasmrnggraph_std_dev: (a: number) => number;
    readonly wasmrnggraph_tick: (a: number, b: number) => number;
    readonly wasmrnggraph_timestamps: (a: number) => [number, number];
    readonly wasmrnggraph_toggle_pause: (a: number) => number;
    readonly wasmrnggraph_total_generated: (a: number) => bigint;
    readonly wasmrnggraph_values: (a: number) => [number, number];
    readonly wasmrnggraph_window_max: (a: number) => number;
    readonly wasmrnggraph_window_min: (a: number) => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
