import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

// Only the installed iOS build has the UIKit-backed plugin. A Safari
// Home Screen app is still the web platform and doesn't take this path.
export const isNativeKelvin = (runtime = Capacitor) => Boolean(runtime?.isNativePlatform?.() && runtime?.getPlatform?.() === 'ios');

const patterns = Object.freeze({
  tap: ['impact', { style: ImpactStyle.Light }],
  key: ['impact', { style: ImpactStyle.Light }],
  complete: ['impact', { style: ImpactStyle.Medium }],
  correct: ['notification', { type: NotificationType.Success }],
  retry: ['notification', { type: NotificationType.Warning }],
});

export function makeNativeFeedback(runtime = Capacitor, haptics = Haptics) {
  const available = () => isNativeKelvin(runtime) && runtime.isPluginAvailable?.('Haptics') === true;
  return {
    available,
    play(kind) {
      if (!Object.hasOwn(patterns, kind) || !available()) return false;
      const [action, options] = patterns[kind];
      try {
        // Dispatch immediately from the gesture; do not wait for native
        // haptics before starting the matching Web Audio sound.
        Promise.resolve(haptics[action]({ ...options })).catch(() => {});
        return true;
      } catch {
        return false;
      }
    },
  };
}

export const nativeFeedback = makeNativeFeedback();
