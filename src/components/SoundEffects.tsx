import { useEffect, useRef } from 'react';
import { useSonner } from 'sonner';
import { useToast } from '@/hooks/use-toast';
import { loadPreferences } from '@/lib/preferences';
import { playSoundEffect, silenceSoundEffects, unlockSoundEffects } from '@/lib/soundEffects';

/** One app-wide listener covers mouse, touch, keyboard, and both notification systems. */
export function SoundEffects() {
  const { toasts } = useSonner();
  const { toasts: alerts } = useToast();
  const seen = useRef(new Map<string, string>());
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const control = target.closest('button, [role="button"], [role="menuitem"], [role="switch"], a[href]');
      if (control && !control.matches(':disabled, [aria-disabled="true"]')) playSoundEffect('tap');
    };
    const preferencesChanged = () => { if (!loadPreferences().notifySound) silenceSoundEffects(); };
    document.addEventListener('pointerdown', unlockSoundEffects, { passive: true });
    document.addEventListener('keydown', unlockSoundEffects);
    document.addEventListener('click', click);
    window.addEventListener('zyra-preferences-changed', preferencesChanged);
    window.addEventListener('storage', preferencesChanged);
    return () => {
      document.removeEventListener('pointerdown', unlockSoundEffects);
      document.removeEventListener('keydown', unlockSoundEffects);
      document.removeEventListener('click', click);
      window.removeEventListener('zyra-preferences-changed', preferencesChanged);
      window.removeEventListener('storage', preferencesChanged);
    };
  }, []);
  useEffect(() => {
    for (const toast of toasts) {
      const key = `sonner:${toast.id}`;
      const type = toast.type || 'normal';
      if (seen.current.get(key) === type) continue;
      seen.current.set(key, type);
      if (type === 'loading' || toast.delete) continue;
      playSoundEffect(type === 'error' ? 'error' : type === 'success' ? 'success' : 'notification');
    }
    for (const alert of alerts) {
      const key = `alert:${alert.id}`;
      if (seen.current.has(key) || !alert.open) continue;
      seen.current.set(key, 'alert');
      playSoundEffect(alert.variant === 'destructive' ? 'error' : 'notification');
    }
    // Keep only currently tracked IDs; dismissed notifications cannot grow memory indefinitely.
    const current = new Set([...toasts.map(t => `sonner:${t.id}`), ...alerts.map(t => `alert:${t.id}`)]);
    for (const key of seen.current.keys()) if (!current.has(key)) seen.current.delete(key);
  }, [toasts, alerts]);
  return null;
}