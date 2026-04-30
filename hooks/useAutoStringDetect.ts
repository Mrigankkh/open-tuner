import { useEffect, useRef, useState } from 'react';
import { Tuning } from '../constants/tunings';
import { noteToFrequency } from '../utils/noteUtils';
import { PitchResult } from './usePitchDetector';

export const AUTO_DETECT_DEBOUNCE_MS = 250;

/**
 * Watches the live pitch result and returns the array index (0 = string 6, 5 = string 1)
 * of whichever string's target frequency is closest to the detected pitch.
 *
 * Uses octave-folded distance so that a harmonic returned by the pitch detector
 * (e.g. pitchy returning E3 when the player plucks E2) still matches the correct
 * string. A secondary sort on actual (non-folded) distance breaks ties between
 * strings that share the same note name (e.g. E2 vs E4 in standard tuning).
 *
 * A 250 ms debounce prevents the indicator from flickering when the detected pitch
 * drifts briefly between two strings during a pick attack or string bend.
 * Frozen frames are ignored so the last-detected string stays highlighted during decay.
 */
export function useAutoStringDetect(
  pitchResult: PitchResult | null,
  tuning: Tuning,
): number {
  const [detectedIndex, setDetectedIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // -1 sentinel so the first detection always schedules the debounce
  const pendingRef = useRef(-1);

  useEffect(() => {
    // Only auto-detect on live (non-frozen) frames
    if (!pitchResult || pitchResult.frozen) return;

    const { frequency } = pitchResult;

    let closest = 0;
    let minFolded = Infinity;
    let minActual = Infinity;
    for (let i = 0; i < tuning.strings.length; i++) {
      const { note, octave } = tuning.strings[i];
      const logDiff = Math.log2(frequency / noteToFrequency(note, octave));
      // Octave-folded: distance to the nearest octave of this string's note.
      // This correctly handles pitchy returning an octave harmonic (e.g. E3 for E2).
      const foldedDist = Math.abs(logDiff - Math.round(logDiff));
      const actualDist = Math.abs(logDiff);
      // Prefer smallest folded distance; break ties by actual (non-folded) distance
      // so that among octave-equivalent strings the closer one wins.
      const EPSILON = 1e-6;
      if (
        foldedDist < minFolded - EPSILON ||
        (foldedDist < minFolded + EPSILON && actualDist < minActual)
      ) {
        minFolded = foldedDist;
        minActual = actualDist;
        closest = i;
      }
    }

    // If the closest string hasn't changed, leave the existing debounce alone
    if (closest === pendingRef.current) return;
    pendingRef.current = closest;

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setDetectedIndex(closest);
      timerRef.current = null;
    }, AUTO_DETECT_DEBOUNCE_MS);
  }, [pitchResult, tuning]);

  // Clean up any pending timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return detectedIndex;
}
