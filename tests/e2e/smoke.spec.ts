/**
 * POP! e2e smoke test — Build Gates GATE-02 / GATE-03 / GATE-04 / GATE-05
 *
 * Runs against: vite preview http://localhost:4173
 * Viewport: Pixel 5 (393×851, deviceScaleFactor=2.75) — from playwright.config.ts
 *
 * Gate coverage:
 *   GATE-02 — HTTP 200 on page.goto('/')
 *   GATE-03 — 60s session, console.error count = 0 (console.warn allowed per D-P3-SD-01 BGM fallback)
 *   GATE-04 — RAF delta P50 ≥ 58fps (≤17.24ms), P99 ≥ 55fps (≤18.18ms)
 *             CI records measurement validity and FPS as advisories. Verify the targets on real devices.
 *   GATE-05 — dist/assets/*.js total size < 614_400 bytes (600 KB)
 *
 * Decision D-P4-02 uses page-level requestAnimationFrame timestamps for frame timing.
 */

import { test, expect } from '@playwright/test';
import { appendFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import {
  P50_MIN_FPS,
  P99_MIN_FPS,
  summarizeFrames,
  type FrameSample,
  type RenderEnv,
} from './helpers/frame-stats.js';

type FrameSamplingWindow = Window & { _collectFrameSamples?: () => FrameSample[] };

function formatMetric(value: number | null): string {
  return value?.toFixed(1) ?? 'n/a';
}

// ---------------------------------------------------------------------------
// GATE-05: Bundle size assertion (runs independently of browser session)
// ---------------------------------------------------------------------------

test('GATE-05: dist/assets/*.js total < 600 KB', async () => {
  const assetsDir = join(process.cwd(), 'dist', 'assets');
  const files = await readdir(assetsDir);
  const jsFiles = files.filter((f) => f.endsWith('.js'));

  let totalBytes = 0;
  for (const file of jsFiles) {
    const s = await stat(join(assetsDir, file));
    totalBytes += s.size;
  }

  const totalKB = totalBytes / 1024;
  console.log(`Bundle total: ${totalKB.toFixed(1)} KB (${jsFiles.length} JS chunks)`);
  // Log individual chunks
  for (const file of jsFiles) {
    const s = await stat(join(assetsDir, file));
    console.log(`  ${file}: ${(s.size / 1024).toFixed(1)} KB`);
  }

  expect(totalBytes).toBeLessThan(614_400); // 600 KB in bytes
});

// ---------------------------------------------------------------------------
// GATE-02 / GATE-03 / GATE-04: 60-second browser session
// ---------------------------------------------------------------------------

test('GATE-02/03/04: 60s mobile session — HTTP 200 + 0 console.error + FPS', async ({ page }, testInfo) => {
  const testStart = performance.now();

  function logPhase(name: string, startedAt: number, expectedMs?: number) {
    const now = performance.now();
    const duration = Math.round(now - startedAt);
    const elapsed = Math.round(now - testStart);
    const overrun = expectedMs === undefined ? '' : ` overrun=${Math.max(0, duration - expectedMs)}ms`;
    console.log(`[phase] ${name} ${duration}ms t=${elapsed}${overrun}`);
  }

  // Collect console errors (warn is allowed — D-P3-SD-01 BGM silent fallback)
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
    // DIAGNOSTIC: print all browser messages
    console.log(`[browser ${msg.type()}] ${msg.text()}`);
  });

  // Page errors (uncaught exceptions)
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
    console.log(`[pageerror] ${err.message}`);
  });

  // GATE-02: HTTP 200
  let phaseStart = performance.now();
  const response = await page.goto('/');
  logPhase('goto', phaseStart);
  expect(response?.status()).toBe(200);

  // DIAGNOSTIC: snapshot page state before canvas wait
  phaseStart = performance.now();
  await page.waitForTimeout(2000);
  logPhase('diag-wait', phaseStart);
  phaseStart = performance.now();
  const diag = await page.evaluate(() => ({
    gameHTML: document.getElementById('game')?.innerHTML?.substring(0, 300) ?? 'NO_GAME_ELEMENT',
    bodyChildren: document.body.children.length,
  }));
  logPhase('diag-eval', phaseStart);
  console.log('[diag] #game innerHTML:', diag.gameHTML);
  console.log('[diag] body children:', diag.bodyChildren);

  // Wait for Pixi canvas to mount (app canvas injected into #game)
  phaseStart = performance.now();
  await page.waitForSelector('#game canvas', { timeout: 10_000 });
  logPhase('canvas-wait', phaseStart);

  // Scene-entry assertion — title hang regression 감지.
  // bootstrap → gameLoop.start() → game:start emit → __GAME__.isStarted() true.
  // 없으면 60초 무한 탭 세션이 silent title hang에서도 모든 GATE 통과해버림.
  phaseStart = performance.now();
  await page.waitForFunction(
    () => (window as unknown as { __GAME__?: { isStarted: () => boolean } }).__GAME__?.isStarted() === true,
    null,
    { timeout: 15_000 }
  );
  logPhase('started-wait', phaseStart);

  // ---------------------------------------------------------------------------
  // GATE-04: RAF frame timing — inject measurement script
  // Capture every RAF interval and track visibility across the interval.
  // ---------------------------------------------------------------------------

  const SESSION_MS = 60_000;
  const TAP_INTERVAL_MS = 5_000; // tap every 5s to trigger input:fire

  phaseStart = performance.now();
  await page.evaluate(() => {
    const samples: FrameSample[] = [];
    let lastTs: number | null = null;
    let visibilityChanged = false;
    let wasHidden = document.visibilityState !== 'visible';
    let frameId: number;

    function onVisibilityChange() {
      visibilityChanged = true;
    }

    function frame(ts: number) {
      const isHidden = document.visibilityState !== 'visible';
      if (lastTs !== null) {
        samples.push({ deltaMs: ts - lastTs, interrupted: wasHidden || isHidden || visibilityChanged });
      }
      lastTs = ts;
      wasHidden = isHidden;
      visibilityChanged = false;
      frameId = requestAnimationFrame(frame);
    }

    document.addEventListener('visibilitychange', onVisibilityChange);
    frameId = requestAnimationFrame(frame);
    (window as FrameSamplingWindow)._collectFrameSamples = () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      delete (window as FrameSamplingWindow)._collectFrameSamples;
      return samples;
    };
  });
  logPhase('raf-inject', phaseStart);

  // Simulate taps to exercise game systems (input:fire → balloon spawn → VFX)
  const viewport = page.viewportSize();
  const tapX = (viewport?.width ?? 390) / 2;
  const tapY = (viewport?.height ?? 844) / 2;

  // Run session — tap every 5 seconds for 60 seconds
  const sessionPhaseStart = performance.now();
  const startTime = Date.now();
  let tapCount = 0;
  while (Date.now() - startTime < SESSION_MS) {
    const elapsed = Date.now() - startTime;
    const remaining = SESSION_MS - elapsed;
    const waitMs = Math.min(TAP_INTERVAL_MS, remaining);

    await page.waitForTimeout(waitMs);

    if (Date.now() - startTime < SESSION_MS) {
      // Double-tap to simulate double-tap input:fire
      phaseStart = performance.now();
      await page.touchscreen.tap(tapX, tapY);
      await page.waitForTimeout(150);
      await page.touchscreen.tap(tapX, tapY);
      logPhase(`tap#${++tapCount}`, phaseStart);
    }
  }
  logPhase('session-loop', sessionPhaseStart, SESSION_MS);

  phaseStart = performance.now();
  const samples = await page.evaluate(() => (window as FrameSamplingWindow)._collectFrameSamples?.() ?? []);
  logPhase('collect-eval', phaseStart);

  // Probe WebGL on a disposable canvas after collecting the session samples.
  phaseStart = performance.now();
  const env = await page.evaluate((): RenderEnv => {
    const gameCanvas = document.querySelector<HTMLCanvasElement>('#game canvas');
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') ?? probe.getContext('webgl');
    let renderer: string | null = null;
    let vendor: string | null = null;

    if (gl) {
      try {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        const rendererValue = gl.getParameter(debugInfo?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
        const vendorValue = gl.getParameter(debugInfo?.UNMASKED_VENDOR_WEBGL ?? gl.VENDOR);
        renderer = typeof rendererValue === 'string' ? rendererValue : null;
        vendor = typeof vendorValue === 'string' ? vendorValue : null;
      } finally {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    }

    return {
      renderer,
      vendor,
      hardwareConcurrency: navigator.hardwareConcurrency ?? null,
      devicePixelRatio,
      canvasWidth: gameCanvas?.width ?? null,
      canvasHeight: gameCanvas?.height ?? null,
      userAgent: navigator.userAgent,
    };
  });
  logPhase('env-eval', phaseStart);

  phaseStart = performance.now();
  const result = { ...summarizeFrames(samples, env), env };
  const reasons = result.reasons.join(', ') || 'none';
  const countDetails = `rawCount=${result.rawCount}, excluded.nonPositive=${result.excluded.nonPositive}, ` +
    `excluded.interrupted=${result.excluded.interrupted}, legacyFilterCount=${result.legacyFilterCount}, ` +
    `includedCount=${result.includedCount}, over500Count=${result.over500Count}`;
  const fpsDetails = `P50=${formatMetric(result.fps.p50)} fps, P99=${formatMetric(result.fps.p99)} fps`;
  const renderer = env.renderer ?? 'unknown';

  console.log(
    `GATE-04 ${result.status} (reasons: ${reasons}) | ${countDetails} | ` +
    `rawDeltaMs min=${formatMetric(result.rawDeltaMs.min)}, p50=${formatMetric(result.rawDeltaMs.p50)}, ` +
    `max=${formatMetric(result.rawDeltaMs.max)} | ${fpsDetails} | ` +
    `renderer=${renderer}, vendor=${env.vendor ?? 'unknown'}, ` +
    `canvas=${env.canvasWidth ?? 'n/a'}x${env.canvasHeight ?? 'n/a'}, ` +
    `DPR=${env.devicePixelRatio}, hardwareConcurrency=${env.hardwareConcurrency ?? 'n/a'}`,
  );
  console.log(`GATE-04 RESULT ${JSON.stringify(result)}`);
  await testInfo.attach('gate-04-fps.json', {
    body: JSON.stringify({ ...result, samples }),
    contentType: 'application/json',
  });
  testInfo.annotations.push({ type: 'GATE-04', description: `${result.status} (reasons: ${reasons})` });

  const stepSummaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (stepSummaryPath) {
    try {
      await appendFile(stepSummaryPath, [
        '',
        '### GATE-04 FPS advisory',
        '',
        `- Status: **${result.status}**`,
        `- Reasons: ${reasons}`,
        `- Samples: ${countDetails}`,
        `- Renderer: ${renderer}`,
        `- FPS: ${fpsDetails}`,
        '',
      ].join('\n'));
    } catch (error) {
      console.warn('GATE-04 step summary write failed:', error);
    }
  }

  // GATE-04 warns on unavailable measurements or missed FPS targets. GATE-02/03 assert functional behavior.
  if (result.advisory === null) {
    console.warn(`GATE-04 ADVISORY: ${result.status} (reasons: ${reasons})`);
  } else {
    if (!result.advisory.p50Pass) {
      console.warn(`GATE-04 ADVISORY: P50=${formatMetric(result.fps.p50)} fps, target ≥${P50_MIN_FPS} fps`);
    }
    if (!result.advisory.p99Pass) {
      console.warn(`GATE-04 ADVISORY: P99=${formatMetric(result.fps.p99)} fps, target ≥${P99_MIN_FPS} fps`);
    }
  }
  logPhase('summary', phaseStart);

  console.log(`  console.error count: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.log(`  Errors:`);
    for (const e of consoleErrors) console.log(`    - ${e}`);
  }

  // GATE-03: 0 console.error
  expect(
    consoleErrors,
    `GATE-03 FAIL: ${consoleErrors.length} console.error(s) detected`
  ).toHaveLength(0);

  // Page-level uncaught exceptions (also GATE-03)
  expect(
    pageErrors,
    `GATE-03 FAIL: ${pageErrors.length} uncaught page error(s)`
  ).toHaveLength(0);
});
