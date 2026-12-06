import { loadPreferences } from './preferences';
import type { VerifiedPayment } from './payments';

export const SOUND_PATTERNS = {
  tap: [[900, 0, 0.035]],
  send: [[520, 0, 0.07], [780, 0.045, 0.08]],
  receive: [[660, 0, 0.09], [880, 0.07, 0.12]],
  callStart: [[440, 0, 0.1], [660, 0.08, 0.14]],
  callEnd: [[660, 0, 0.08], [440, 0.07, 0.12]],
  payment: [[660, 0, 0.12], [830, 0.09, 0.12], [990, 0.18, 0.18]],
  upgrade: [[520, 0, 0.1], [780, 0.08, 0.12], [1040, 0.17, 0.18]],
  publish: [[587, 0, 0.12], [740, 0.08, 0.12], [880, 0.16, 0.2]],
  success: [[660, 0, 0.1], [880, 0.08, 0.15]],
  error: [[330, 0, 0.1], [280, 0.085, 0.12]],
  notification: [[740, 0, 0.16]],
} as const;
export type SoundEffect = keyof typeof SOUND_PATTERNS;
const VOLUME = 0.035;
let context: AudioContext | undefined;
let lastTap = -Infinity;
const active = new Set<GainNode>();

/** Audio is optional: unsupported/blocked browsers must never interrupt app actions. */
export function unlockSoundEffects() {
  if (!loadPreferences().notifySound) return;
  try {
    const Constructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Constructor) return;
    context ??= new Constructor();
    if (context.state === 'suspended') void context.resume().catch(() => {});
  } catch { /* Audio unavailable. */ }
}

export function silenceSoundEffects() {
  if (!context) return;
  for (const gain of active) {
    gain.gain.cancelScheduledValues(context.currentTime);
    gain.gain.setValueAtTime(0, context.currentTime);
  }
}

export function playSoundEffect(effect: SoundEffect) {
  if (!loadPreferences().notifySound) return;
  unlockSoundEffects();
  if (!context || context.state !== 'running') return;
  if (effect === 'tap' && context.currentTime - lastTap < 0.075) return;
  if (effect === 'tap') lastTap = context.currentTime;
  try {
    const now = context.currentTime;
    for (const [frequency, delay, duration] of SOUND_PATTERNS[effect]) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, now + delay);
      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(VOLUME, now + delay + Math.min(0.008, duration / 4));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      active.add(gain);
      oscillator.onended = () => { active.delete(gain); oscillator.disconnect(); gain.disconnect(); };
      oscillator.start(now + delay);
      oscillator.stop(now + delay + duration + 0.01);
    }
  } catch { /* Never turn an audio failure into an app failure. */ }
}

export function verifiedPaymentSound(payment: VerifiedPayment): SoundEffect | null {
  if (!payment.paid) return null;
  if (payment.kind === 'publish') return payment.published && payment.storeId ? 'publish' : null;
  if (payment.kind === 'plan' && payment.plan) return 'upgrade';
  return 'payment';
}