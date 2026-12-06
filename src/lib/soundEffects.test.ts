import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_PREFERENCES, loadPreferences, savePreferences } from './preferences';
import type { VerifiedPayment } from './payments';

const audio = vi.hoisted(() => ({ oscillators: [] as { frequency: { setValueAtTime: ReturnType<typeof vi.fn> }; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[], gains: [] as { gain: { cancelScheduledValues: ReturnType<typeof vi.fn>; setValueAtTime: ReturnType<typeof vi.fn>; linearRampToValueAtTime: ReturnType<typeof vi.fn>; exponentialRampToValueAtTime: ReturnType<typeof vi.fn> } }[] }));
class TestAudioContext {
  currentTime = 1;
  state = 'running';
  destination = {};
  createOscillator() {
    const node = { frequency: { setValueAtTime: vi.fn() }, start: vi.fn(), stop: vi.fn(), connect: vi.fn(), disconnect: vi.fn() };
    audio.oscillators.push(node);
    return node;
  }
  createGain() {
    const node = { gain: { setValueAtTime: vi.fn(), cancelScheduledValues: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn(), disconnect: vi.fn() };
    audio.gains.push(node);
    return node;
  }
}
beforeEach(() => {
  vi.resetModules();
  audio.oscillators.length = 0;
  audio.gains.length = 0;
  localStorage.clear();
  vi.stubGlobal('AudioContext', TestAudioContext);
});

describe('sound preferences', () => {
  it('turning sounds off prevents all action sounds', async () => {
    const { playSoundEffect, SOUND_PATTERNS } = await import('./soundEffects');
    savePreferences({ ...DEFAULT_PREFERENCES, notifySound: false });
    for (const effect of Object.keys(SOUND_PATTERNS) as (keyof typeof SOUND_PATTERNS)[]) playSoundEffect(effect);
    expect(audio.oscillators).toHaveLength(0);
  });
  it('saves the toggle and applies changes immediately', async () => {
    const { playSoundEffect } = await import('./soundEffects');
    savePreferences({ ...DEFAULT_PREFERENCES, notifySound: true });
    expect(loadPreferences().notifySound).toBe(true);
    playSoundEffect('send');
    expect(audio.oscillators).toHaveLength(2);
    savePreferences({ ...loadPreferences(), notifySound: false });
    playSoundEffect('receive');
    expect(loadPreferences().notifySound).toBe(false);
    expect(audio.oscillators).toHaveLength(2);
  });
  it('uses distinct short patterns with soft volume for every requested action', async () => {
    const { playSoundEffect, SOUND_PATTERNS } = await import('./soundEffects');
    savePreferences({ ...DEFAULT_PREFERENCES, notifySound: true });
    const patterns = Object.values(SOUND_PATTERNS);
    expect(new Set(patterns.map(p => JSON.stringify(p))).size).toBe(patterns.length);
    for (const effect of Object.keys(SOUND_PATTERNS) as (keyof typeof SOUND_PATTERNS)[]) playSoundEffect(effect);
    expect(audio.oscillators.length).toBeGreaterThan(0);
    for (const pattern of patterns) for (const [, delay, duration] of pattern) expect(delay + duration).toBeLessThan(0.4);
    for (const gain of audio.gains) expect(gain.gain.linearRampToValueAtTime.mock.calls[0][0]).toBeLessThanOrEqual(0.04);
  });
  it('silences already scheduled sounds when switched off', async () => {
    const { playSoundEffect, silenceSoundEffects } = await import('./soundEffects');
    savePreferences({ ...DEFAULT_PREFERENCES, notifySound: true });
    playSoundEffect('payment');
    silenceSoundEffects();
    expect(audio.gains).toHaveLength(3);
    for (const gain of audio.gains) expect(gain.gain.setValueAtTime).toHaveBeenLastCalledWith(0, 1);
  });
  it('does not fail app actions when audio is unsupported', async () => {
    vi.stubGlobal('AudioContext', undefined);
    const { playSoundEffect } = await import('./soundEffects');
    savePreferences({ ...DEFAULT_PREFERENCES, notifySound: true });
    expect(() => playSoundEffect('tap')).not.toThrow();
  });
});

describe('verified outcome sounds', () => {
  const base: VerifiedPayment = { paid: true, status: 'complete', kind: 'domain', plan: null, domain: 'example.com', amountTotal: 100 };
  it('never celebrates a failed or incomplete payment', async () => {
    const { verifiedPaymentSound } = await import('./soundEffects');
    expect(verifiedPaymentSound({ ...base, paid: false })).toBeNull();
  });
  it('uses the payment sound after confirmed payment', async () => {
    const { verifiedPaymentSound } = await import('./soundEffects');
    expect(verifiedPaymentSound(base)).toBe('payment');
  });
  it('uses the upgrade sound only after a paid plan is verified', async () => {
    const { verifiedPaymentSound } = await import('./soundEffects');
    expect(verifiedPaymentSound({ ...base, kind: 'plan', plan: 'pro' })).toBe('upgrade');
  });
  it('uses the publishing sound only after verified activation', async () => {
    const { verifiedPaymentSound } = await import('./soundEffects');
    expect(verifiedPaymentSound({ ...base, kind: 'publish', published: false })).toBeNull();
    expect(verifiedPaymentSound({ ...base, kind: 'publish', published: true, storeId: 'store-1' })).toBe('publish');
  });
});