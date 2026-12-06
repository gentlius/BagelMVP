import { describe, expect, it } from 'vitest';
import { summarizeFrames, type FrameSample, type RenderEnv } from '../e2e/helpers/frame-stats.js';

const GPU_ENV: RenderEnv = {
  renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)',
  vendor: 'Google Inc. (NVIDIA)',
  hardwareConcurrency: 8,
  devicePixelRatio: 2.75,
  canvasWidth: 1081,
  canvasHeight: 1999,
  userAgent: 'Chromium',
};

function visibleSamples(count: number, deltaMs = 16.67): FrameSample[] {
  return Array.from({ length: count }, () => ({ deltaMs, interrupted: false }));
}

describe('summarizeFrames', () => {
  it('includes long visible intervals and flags SwiftShader', () => {
    const env = { ...GPU_ENV, renderer: 'ANGLE (Google, Vulkan, SwiftShader Device)' };
    const result = summarizeFrames(visibleSamples(120, 500), env);

    expect(result).toMatchObject({
      rawCount: 120,
      legacyFilterCount: 0,
      includedCount: 120,
      over500Count: 120,
      rawDeltaMs: { min: 500, p50: 500, max: 500 },
      includedDeltaMs: { p50: 500, p99: 500 },
      fps: { p50: 2, p99: 2 },
      softwareRenderer: true,
      status: 'UNMEASURABLE',
      reasons: ['software-renderer'],
      advisory: null,
    });
  });

  it('excludes interrupted intervals and still counts them for the legacy filter', () => {
    const result = summarizeFrames([
      { deltaMs: 8, interrupted: true },
      { deltaMs: 16, interrupted: false },
      { deltaMs: 500, interrupted: true },
    ], GPU_ENV);

    expect(result).toMatchObject({
      rawCount: 3,
      excluded: { nonPositive: 0, interrupted: 2 },
      legacyFilterCount: 2,
      includedCount: 1,
      over500Count: 0,
      rawDeltaMs: { min: 8, p50: 16, max: 500 },
      includedDeltaMs: { p50: 16, p99: 16 },
    });
  });

  it('counts non-positive and non-finite intervals before visibility exclusions', () => {
    const result = summarizeFrames([
      { deltaMs: 0, interrupted: true },
      { deltaMs: -1, interrupted: false },
      { deltaMs: NaN, interrupted: false },
      { deltaMs: Infinity, interrupted: false },
      { deltaMs: 10, interrupted: false },
    ], GPU_ENV);

    expect(result).toMatchObject({
      rawCount: 5,
      excluded: { nonPositive: 4, interrupted: 0 },
      legacyFilterCount: 1,
      includedCount: 1,
      rawDeltaMs: { min: 10, p50: 10, max: 10 },
    });
  });

  it('measures 60 FPS with enough hardware-rendered intervals', () => {
    const result = summarizeFrames(visibleSamples(3600), GPU_ENV);

    expect(result).toMatchObject({
      status: 'MEASURED',
      reasons: [],
      softwareRenderer: false,
      advisory: { p50Pass: true, p99Pass: true },
    });
    expect(result.fps.p50).toBeCloseTo(60, 1);
    expect(result.fps.p99).toBeCloseTo(60, 1);
  });

  it('uses ascending frame times for percentiles and reports a missed threshold', () => {
    const result = summarizeFrames([
      ...visibleSamples(1, 500),
      ...visibleSamples(49, 16),
      ...visibleSamples(50, 17),
    ], GPU_ENV);

    expect(result.includedDeltaMs).toEqual({ p50: 17, p99: 500 });
    expect(result.advisory).toEqual({ p50Pass: true, p99Pass: false });
  });

  it('requires at least 100 eligible intervals', () => {
    const result = summarizeFrames(visibleSamples(50), GPU_ENV);

    expect(result).toMatchObject({
      status: 'UNMEASURABLE',
      reasons: ['insufficient-samples'],
      advisory: null,
    });
  });

  it('flags an unknown renderer even with enough intervals', () => {
    const result = summarizeFrames(visibleSamples(100), { ...GPU_ENV, renderer: null });

    expect(result).toMatchObject({
      status: 'UNMEASURABLE',
      reasons: ['renderer-unknown'],
      advisory: null,
    });
  });

  it('uses JSON-stable nulls for missing metrics', () => {
    const result = summarizeFrames([], GPU_ENV);

    expect(result).toMatchObject({
      rawCount: 0,
      includedCount: 0,
      rawDeltaMs: { min: null, p50: null, max: null },
      includedDeltaMs: { p50: null, p99: null },
      fps: { p50: null, p99: null },
      reasons: ['insufficient-samples'],
    });
    expect(JSON.parse(JSON.stringify(result))).toEqual(result);
  });
});
