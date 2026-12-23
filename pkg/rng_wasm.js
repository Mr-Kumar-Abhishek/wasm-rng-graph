/* @ts-self-types="./rng_wasm.d.ts" */

export class WasmRngGraph {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmRngGraphFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmrnggraph_free(ptr, 0);
    }
    /**
     * @returns {number}
     */
    capacity() {
        const ret = wasm.wasmrnggraph_capacity(this.__wbg_ptr);
        return ret >>> 0;
    }
    clear() {
        wasm.wasmrnggraph_clear(this.__wbg_ptr);
    }
    /**
     * @returns {string}
     */
    export_csv() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmrnggraph_export_csv(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @returns {boolean}
     */
    is_paused() {
        const ret = wasm.wasmrnggraph_is_paused(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * @returns {number}
     */
    latest() {
        const ret = wasm.wasmrnggraph_latest(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {number}
     */
    mean() {
        const ret = wasm.wasmrnggraph_mean(this.__wbg_ptr);
        return ret;
    }
    /**
     * @param {bigint} seed
     */
    constructor(seed) {
        const ret = wasm.wasmrnggraph_new(seed);
        this.__wbg_ptr = ret;
        WasmRngGraphFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * @returns {number}
     */
    range_max() {
        const ret = wasm.wasmrnggraph_range_max(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {number}
     */
    range_min() {
        const ret = wasm.wasmrnggraph_range_min(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {number}
     */
    rate_hz() {
        const ret = wasm.wasmrnggraph_rate_hz(this.__wbg_ptr);
        return ret;
    }
    /**
     * @param {bigint} seed
     */
    reseed(seed) {
        wasm.wasmrnggraph_reseed(this.__wbg_ptr, seed);
    }
    /**
     * @returns {number}
     */
    sample_count() {
        const ret = wasm.wasmrnggraph_sample_count(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @param {number} id
     */
    set_algorithm(id) {
        wasm.wasmrnggraph_set_algorithm(this.__wbg_ptr, id);
    }
    /**
     * @param {number} cap
     */
    set_capacity(cap) {
        wasm.wasmrnggraph_set_capacity(this.__wbg_ptr, cap);
    }
    /**
     * @param {number} id
     */
    set_distribution(id) {
        wasm.wasmrnggraph_set_distribution(this.__wbg_ptr, id);
    }
    /**
     * @param {number} min
     * @param {number} max
     */
    set_range(min, max) {
        wasm.wasmrnggraph_set_range(this.__wbg_ptr, min, max);
    }
    /**
     * @param {number} hz
     */
    set_rate_hz(hz) {
        wasm.wasmrnggraph_set_rate_hz(this.__wbg_ptr, hz);
    }
    /**
     * @returns {number}
     */
    std_dev() {
        const ret = wasm.wasmrnggraph_std_dev(this.__wbg_ptr);
        return ret;
    }
    /**
     * @param {number} now_ms
     * @returns {number}
     */
    tick(now_ms) {
        const ret = wasm.wasmrnggraph_tick(this.__wbg_ptr, now_ms);
        return ret >>> 0;
    }
    /**
     * @returns {Float64Array}
     */
    timestamps() {
        const ret = wasm.wasmrnggraph_timestamps(this.__wbg_ptr);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
    /**
     * @returns {boolean}
     */
    toggle_pause() {
        const ret = wasm.wasmrnggraph_toggle_pause(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * @returns {bigint}
     */
    total_generated() {
        const ret = wasm.wasmrnggraph_total_generated(this.__wbg_ptr);
        return BigInt.asUintN(64, ret);
    }
    /**
     * @returns {Float64Array}
     */
    values() {
        const ret = wasm.wasmrnggraph_values(this.__wbg_ptr);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
    /**
     * @returns {number}
     */
    window_max() {
        const ret = wasm.wasmrnggraph_window_max(this.__wbg_ptr);
        return ret;
    }
    /**
     * @returns {number}
     */
    window_min() {
        const ret = wasm.wasmrnggraph_window_min(this.__wbg_ptr);
        return ret;
    }
}
if (Symbol.dispose) WasmRngGraph.prototype[Symbol.dispose] = WasmRngGraph.prototype.free;
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./rng_wasm_bg.js": import0,
    };
}

const WasmRngGraphFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmrnggraph_free(ptr, 1));

function getArrayF64FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat64ArrayMemory0().subarray(ptr / 8, ptr / 8 + len);
}

let cachedFloat64ArrayMemory0 = null;
function getFloat64ArrayMemory0() {
    if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
        cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
    }
    return cachedFloat64ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedFloat64ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('rng_wasm_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
