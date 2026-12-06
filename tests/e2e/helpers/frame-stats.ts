/** Minimum number of eligible frame intervals for a measurement. */
export const MIN_SAMPLES = 100;
/** Advisory FPS threshold for the median frame interval. */
export const P50_MIN_FPS = 58;
/** Advisory FPS threshold for the 99th-percentile frame interval. */
export const P99_MIN_FPS = 55;
/** Upper bound used by the previous filter, retained for comparison. */
export const LEGACY_MAX_DELTA_MS = 500;

/** One RAF interval and whether page visibility interrupted it. */
export interface FrameSample {
  deltaMs: number;
  interrupted: boolean;
}

/** Browser and rendering details captured after the RAF session. */
export interface RenderEnv {
  renderer: string | null;
  vendor: string | null;
  hardwareConcurrency: number | null;
  devicePixelRatio: number;
  canvasWidth: number | null;
  canvasHeight: number | null;
  userAgent: string;
}

function deltaToFps(deltaMs: number | null): number | null {
  if (deltaMs === null) return null;
  const fps = 1000 / deltaMs;
  return Number.isFinite(fps) ? fps : null;
}

/** Summarizes RAF intervals and determines whether they support an FPS advisory. */
export function summarizeFrames(samples: FrameSample[], env: RenderEnv) {
  const excluded = { nonPositive: 0, interrupted: 0 };
  const rawDeltas: number[] = [];
  const includedDeltas: number[] = [];
  let legacyFilterCount = 0;
  let over500Count = 0;

  for (const { deltaMs, interrupted } of samples) {
    if (deltaMs <= 0 || !Number.isFinite(deltaMs)) {
      excluded.nonPositive++;
      continue;
    }

    rawDeltas.push(deltaMs);
    if (deltaMs < LEGACY_MAX_DELTA_MS) legacyFilterCount++;

    if (interrupted) {
      excluded.interrupted++;
      continue;
    }

    includedDeltas.push(deltaMs);
    if (deltaMs >= LEGACY_MAX_DELTA_MS) over500Count++;
  }

  rawDeltas.sort((a, b) => a - b);
  includedDeltas.sort((a, b) => a - b);
  const includedCount = includedDeltas.length;
  const rawDeltaMs = {
    min: rawDeltas[0] ?? null,
    p50: rawDeltas[Math.floor(rawDeltas.length * 0.50)] ?? null,
    max: rawDeltas[rawDeltas.length - 1] ?? null,
  };
  const includedDeltaMs = {
    p50: includedDeltas[Math.floor(includedCount * 0.50)] ?? null,
    p99: includedDeltas[Math.floor(includedCount * 0.99)] ?? null,
  };
  const fps = {
    p50: deltaToFps(includedDeltaMs.p50),
    p99: deltaToFps(includedDeltaMs.p99),
  };

  const softwareRenderer = env.renderer !== null &&
    /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(env.renderer);
  const reasons: string[] = [];
  if (includedCount < MIN_SAMPLES) reasons.push('insufficient-samples');
  if (softwareRenderer) reasons.push('software-renderer');
  if (env.renderer === null) reasons.push('renderer-unknown');

  const status = reasons.length === 0 ? 'MEASURED' : 'UNMEASURABLE';
  const advisory = status === 'MEASURED' ? {
    p50Pass: fps.p50 !== null && fps.p50 >= P50_MIN_FPS,
    p99Pass: fps.p99 !== null && fps.p99 >= P99_MIN_FPS,
  } : null;

  return {
    rawCount: samples.length,
    excluded,
    includedCount,
    legacyFilterCount,
    over500Count,
    rawDeltaMs,
    includedDeltaMs,
    fps,
    softwareRenderer,
    status,
    reasons,
    advisory,
  };
}
