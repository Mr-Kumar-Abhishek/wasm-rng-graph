import init, { WasmRngGraph } from "./pkg/rng_wasm.js";

const ALGO_NAMES = ["Xorshift64*", "SplitMix64", "PCG32", "LCG64"];
const DIST_NAMES = ["Uniform", "Gaussian", "Random Walk"];

function randomSeed64() {
  if (globalThis.crypto && typeof globalThis.crypto.getRandomValues === "function") {
    const buf = new BigUint64Array(1);
    globalThis.crypto.getRandomValues(buf);
    return buf[0] || 1n;
  }
  return BigInt(Date.now() || 1);
}

async function main() {
  await init();
  const engine = new WasmRngGraph(randomSeed64());

  const canvas = document.getElementById("rng-canvas");
  const ctx = canvas.getContext("2d");

  const statusBadge = document.getElementById("status-badge");
  const btnPause = document.getElementById("btn-pause");
  const btnReseed = document.getElementById("btn-reseed");
  const btnClear = document.getElementById("btn-clear");
  const btnCsv = document.getElementById("btn-csv");

  const statLatest = document.getElementById("stat-latest");
  const statMean = document.getElementById("stat-mean");
  const statStdDev = document.getElementById("stat-stddev");
  const statCount = document.getElementById("stat-count");
  const statMinMax = document.getElementById("stat-minmax");
  const graphMeta = document.getElementById("graph-meta");
  const scrubReadout = document.getElementById("scrub-readout");

  const selectAlgo = document.getElementById("select-algo");
  const selectDist = document.getElementById("select-dist");
  const sliderRate = document.getElementById("slider-rate");
  const sliderCap = document.getElementById("slider-cap");
  const rateLabel = document.getElementById("rate-label");
  const capLabel = document.getElementById("cap-label");
  const inputMin = document.getElementById("input-min");
  const inputMax = document.getElementById("input-max");

  let viewWidth = 600;
  let viewHeight = 300;
  let frozenNowMs = null;
  let scrubNormX = null;

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewWidth = Math.max(200, Math.floor(rect.width));
    viewHeight = Math.max(180, Math.floor(rect.height));
    canvas.width = Math.floor(viewWidth * dpr);
    canvas.height = Math.floor(viewHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const ro = new ResizeObserver(resizeCanvas);
  ro.observe(canvas.parentElement);
  resizeCanvas();

  function updateMeta() {
    const algo = ALGO_NAMES[Number(selectAlgo.value)] || ALGO_NAMES[0];
    const dist = DIST_NAMES[Number(selectDist.value)] || DIST_NAMES[0];
    const hz = Math.round(engine.rate_hz());
    graphMeta.textContent = `${algo} · ${dist} · ${hz} Hz`;
  }

  function updatePauseUI(paused) {
    statusBadge.textContent = paused ? "PAUSED" : "LIVE";
    statusBadge.classList.toggle("live", !paused);
    statusBadge.classList.toggle("paused", paused);
    btnPause.textContent = paused ? "Resume" : "Pause";
  }

  btnPause.addEventListener("click", () => {
    const paused = engine.toggle_pause();
    frozenNowMs = paused ? performance.now() : null;
    updatePauseUI(paused);
  });

  btnReseed.addEventListener("click", () => {
    engine.reseed(randomSeed64());
  });

  btnClear.addEventListener("click", () => {
    engine.clear();
    scrubNormX = null;
    scrubReadout.hidden = true;
  });

  btnCsv.addEventListener("click", () => {
    const csv = engine.export_csv();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wasm-rng-graph.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  selectAlgo.addEventListener("change", () => {
    engine.set_algorithm(Number(selectAlgo.value));
    updateMeta();
  });

  selectDist.addEventListener("change", () => {
    engine.set_distribution(Number(selectDist.value));
    updateMeta();
  });

  sliderRate.addEventListener("input", () => {
    const hz = Number(sliderRate.value);
    engine.set_rate_hz(hz);
    rateLabel.textContent = `${hz} Hz`;
    updateMeta();
  });

  sliderCap.addEventListener("input", () => {
    const cap = Number(sliderCap.value);
    engine.set_capacity(cap);
    capLabel.textContent = `${cap}`;
  });

  function applyRange() {
    const lo = Number(inputMin.value);
    const hi = Number(inputMax.value);
    if (Number.isFinite(lo) && Number.isFinite(hi)) {
      engine.set_range(lo, hi);
    }
  }
  inputMin.addEventListener("change", applyRange);
  inputMax.addEventListener("change", applyRange);

  function setScrubFromEvent(ev) {
    const rect = canvas.getBoundingClientRect();
    const relX = (ev.clientX - rect.left) / Math.max(1, rect.width);
    scrubNormX = Math.max(0, Math.min(1, relX));
  }

  canvas.addEventListener("pointerdown", (ev) => {
    canvas.setPointerCapture(ev.pointerId);
    setScrubFromEvent(ev);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (ev.buttons > 0 || ev.pointerType === "touch") {
      setScrubFromEvent(ev);
    }
  });
  canvas.addEventListener("pointerup", () => {
    scrubNormX = null;
    scrubReadout.hidden = true;
  });
  canvas.addEventListener("pointercancel", () => {
    scrubNormX = null;
    scrubReadout.hidden = true;
  });

  function draw(nowMs) {
    const paused = engine.is_paused();
    const refNow = paused && frozenNowMs !== null ? frozenNowMs : nowMs;
    if (!paused) {
      engine.tick(nowMs);
    }

    const values = engine.values();
    const timestamps = engine.timestamps();
    const count = values.length;

    statLatest.textContent = count > 0 ? engine.latest().toFixed(2) : "--";
    statMean.textContent = count > 0 ? engine.mean().toFixed(2) : "--";
    statStdDev.textContent = count > 0 ? engine.std_dev().toFixed(2) : "--";
    statCount.textContent = `${engine.total_generated()}`;
    statMinMax.textContent =
      count > 0
        ? `Min: ${engine.window_min().toFixed(2)} · Max: ${engine.window_max().toFixed(2)}`
        : "Min: -- · Max: --";

    const padL = 48;
    const padR = 14;
    const padT = 14;
    const padB = 26;
    const plotW = Math.max(40, viewWidth - padL - padR);
    const plotH = Math.max(40, viewHeight - padT - padB);

    ctx.clearRect(0, 0, viewWidth, viewHeight);

    const minY = engine.range_min();
    const maxY = engine.range_max();
    const spanY = Math.max(1e-6, maxY - minY);

    const cap = engine.capacity();
    const hz = Math.max(1, engine.rate_hz());
    const windowSpanMs = Math.max(1500, (cap / hz) * 1000);
    const windowStartMs = refNow - windowSpanMs;

    // Horizontal grid lines + Y labels
    ctx.lineWidth = 1;
    ctx.font = "11px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const yTicks = 4;
    for (let i = 0; i <= yTicks; i++) {
      const frac = i / yTicks;
      const y = padT + plotH * (1 - frac);
      const val = minY + spanY * frac;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.fillText(val.toFixed(0), padL - 6, y);
    }

    // Flowing vertical time grid lines anchored to wall-clock grid
    const stepMs = windowSpanMs >= 16000 ? 4000 : windowSpanMs >= 8000 ? 2000 : 1000;
    const firstGridMs = Math.ceil(windowStartMs / stepMs) * stepMs;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let t = firstGridMs; t <= refNow; t += stepMs) {
      const x = padL + ((t - windowStartMs) / windowSpanMs) * plotW;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();

      const ageSec = Math.round((refNow - t) / 1000);
      ctx.fillStyle = "#64748b";
      ctx.fillText(ageSec === 0 ? "now" : `-${ageSec}s`, x, padT + plotH + 6);
    }

    if (count > 0) {
      // Mean reference line
      const meanVal = engine.mean();
      const meanY = padT + (1 - (meanVal - minY) / spanY) * plotH;
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(168, 85, 247, 0.65)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(padL, meanY);
      ctx.lineTo(padL + plotW, meanY);
      ctx.stroke();
      ctx.restore();

      const pts = [];
      for (let i = 0; i < count; i++) {
        const normX = (timestamps[i] - windowStartMs) / windowSpanMs;
        if (normX < -0.05) continue;
        const x = padL + Math.max(0, Math.min(1, normX)) * plotW;
        const y = padT + (1 - (values[i] - minY) / spanY) * plotH;
        pts.push({ x, y, val: values[i], t: timestamps[i] });
      }

      if (pts.length > 0) {
        // Area fill
        const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
        grad.addColorStop(0, "rgba(56, 189, 248, 0.32)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0.01)");
        ctx.beginPath();
        ctx.moveTo(pts[0].x, padT + plotH);
        for (const p of pts) {
          ctx.lineTo(p.x, p.y);
        }
        ctx.lineTo(pts[pts.length - 1].x, padT + plotH);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Waveform line
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.lineJoin = "round";
        ctx.stroke();

        // Live tip dot
        const last = pts[pts.length - 1];
        ctx.beginPath();
        ctx.arc(last.x, last.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = paused ? "#f59e0b" : "#38bdf8";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(last.x, last.y, 8, 0, Math.PI * 2);
        ctx.strokeStyle = paused ? "rgba(245, 158, 11, 0.35)" : "rgba(56, 189, 248, 0.35)";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Scrub crosshair
        if (scrubNormX !== null) {
          const targetX = padL + scrubNormX * plotW;
          let nearest = pts[0];
          let bestDist = Math.abs(pts[0].x - targetX);
          for (let i = 1; i < pts.length; i++) {
            const d = Math.abs(pts[i].x - targetX);
            if (d < bestDist) {
              bestDist = d;
              nearest = pts[i];
            }
          }
          ctx.strokeStyle = "rgba(226, 232, 240, 0.55)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nearest.x, padT);
          ctx.lineTo(nearest.x, padT + plotH);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(nearest.x, nearest.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();

          const ageSec = ((refNow - nearest.t) / 1000).toFixed(2);
          scrubReadout.hidden = false;
          scrubReadout.textContent = `val: ${nearest.val.toFixed(2)} (${ageSec}s ago)`;
        }
      }
    }

    requestAnimationFrame(draw);
  }

  updateMeta();
  updatePauseUI(false);
  requestAnimationFrame(draw);
}

main();
