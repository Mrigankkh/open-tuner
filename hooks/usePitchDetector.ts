/**
 * Cross-platform real-time pitch detection.
 *
 * Web:    getUserMedia → AudioContext → AnalyserNode → pitchy (via requestAnimationFrame)
 * Native: expo-av continuous LinearPCM recordings (~100 ms each) → WAV parse → pitchy
 *
 * pitchy's PitchDetector.forFloat32Array expects a power-of-two buffer length.
 * We use 2048 samples on web and derive the buffer size from the WAV data on native.
 *
 * Noise gate + freeze:
 *   RMS is computed from every buffer. If RMS drops below RMS_THRESHOLD the needle is
 *   frozen at its last valid position (frozen: true on the returned result) rather than
 *   snapping back to centre. The lastValidRef is cleared when the user stops listening,
 *   so a fresh session never shows stale data.
 */

// expo-file-system v19 moved the legacy URI-based API to a sub-path
import * as FileSystem from 'expo-file-system/legacy';
import { Audio } from 'expo-av';
import { PitchDetector } from 'pitchy';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

export interface PitchResult {
  frequency: number;
  clarity: number;
  rms: number;
  /** True when signal dropped below threshold — result reflects last valid reading. */
  frozen: boolean;
}

// ─── Tunable constants ───────────────────────────────────────────────────────

export const RMS_THRESHOLD = 0.01;
const CLARITY_THRESHOLD = 0.85;
const NATIVE_SEGMENT_MS = 100;
const SAMPLE_RATE = 44100;
const WEB_FFT_SIZE = 2048;

// ─── Shared utility ──────────────────────────────────────────────────────────

function computeRms(buf: Float32Array): number {
  let sumSq = 0;
  for (let i = 0; i < buf.length; i++) sumSq += buf[i] * buf[i];
  return Math.sqrt(sumSq / buf.length);
}

// ─── Web implementation ──────────────────────────────────────────────────────

function useWebPitchDetector(active: boolean): PitchResult | null {
  const [result, setResult] = useState<PitchResult | null>(null);
  const rafRef = useRef<number>(0);
  const contextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastValidRef = useRef<PitchResult | null>(null);

  useEffect(() => {
    if (!active) {
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      contextRef.current?.close();
      streamRef.current = null;
      contextRef.current = null;
      lastValidRef.current = null;
      setResult(null);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;

        const ctx = new AudioContext();
        contextRef.current = ctx;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = WEB_FFT_SIZE;
        ctx.createMediaStreamSource(stream).connect(analyser);

        const detector = PitchDetector.forFloat32Array(WEB_FFT_SIZE);
        const buffer = new Float32Array(WEB_FFT_SIZE);

        const tick = () => {
          if (cancelled) return;

          analyser.getFloatTimeDomainData(buffer);
          const rms = computeRms(buffer);

          if (rms >= RMS_THRESHOLD) {
            const [pitch, clarity] = detector.findPitch(buffer, ctx.sampleRate);
            if (clarity >= CLARITY_THRESHOLD && pitch > 50 && pitch < 2000) {
              const fresh: PitchResult = { frequency: pitch, clarity, rms, frozen: false };
              lastValidRef.current = fresh;
              setResult(fresh);
            } else {
              // Loud but unpitched (pick transient, noise) — freeze rather than clear
              setResult(
                lastValidRef.current
                  ? { ...lastValidRef.current, rms, frozen: true }
                  : null,
              );
            }
          } else {
            // Below noise gate — freeze
            setResult(
              lastValidRef.current
                ? { ...lastValidRef.current, rms, frozen: true }
                : null,
            );
          }

          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } catch {
        // Permission denied or API unavailable
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      contextRef.current?.close();
    };
  }, [active]);

  return result;
}

// ─── Native implementation ───────────────────────────────────────────────────

/** Decode base64 → Uint8Array using atob (available in JavaScriptCore / Hermes) */
function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/**
 * Parse a 16-bit mono PCM WAV file and return a Float32Array of normalised samples.
 * We look for the 'data' chunk instead of assuming a fixed 44-byte header so that
 * expo-av's metadata chunks don't trip us up.
 */
function parsePcmWav(bytes: Uint8Array): Float32Array | null {
  // Validate RIFF header
  if (
    bytes[0] !== 0x52 || // R
    bytes[1] !== 0x49 || // I
    bytes[2] !== 0x46 || // F
    bytes[3] !== 0x46 // F
  )
    return null;

  // Find 'data' chunk by scanning the chunk list
  let offset = 12; // skip RIFF header (4) + fileSize (4) + WAVE (4)
  let dataOffset = -1;
  let dataSize = 0;

  while (offset + 8 <= bytes.length) {
    const id =
      String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]);
    const size =
      bytes[offset + 4] |
      (bytes[offset + 5] << 8) |
      (bytes[offset + 6] << 16) |
      (bytes[offset + 7] << 24);
    if (id === 'data') {
      dataOffset = offset + 8;
      dataSize = size;
      break;
    }
    offset += 8 + size;
  }

  if (dataOffset < 0 || dataSize === 0) return null;

  const numSamples = Math.floor(dataSize / 2);
  const samples = new Float32Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    const lo = bytes[dataOffset + i * 2];
    const hi = bytes[dataOffset + i * 2 + 1];
    let s16 = (hi << 8) | lo;
    if (s16 >= 0x8000) s16 -= 0x10000;
    samples[i] = s16 / 32768;
  }
  return samples;
}

function useNativePitchDetector(active: boolean): PitchResult | null {
  const [result, setResult] = useState<PitchResult | null>(null);
  const runningRef = useRef(false);
  const recordingRef = useRef<Audio.Recording | null>(null);
  // Cache detectors by buffer size so we don't re-allocate every iteration
  const detectorCache = useRef<Map<number, PitchDetector<Float32Array>>>(new Map());
  const lastValidRef = useRef<PitchResult | null>(null);

  const runLoop = useCallback(async () => {
    while (runningRef.current) {
      let uri: string | null = null;
      try {
        const rec = new Audio.Recording();
        recordingRef.current = rec;

        await rec.prepareToRecordAsync({
          android: {
            extension: '.wav',
            outputFormat: Audio.AndroidOutputFormat.DEFAULT,
            audioEncoder: Audio.AndroidAudioEncoder.DEFAULT,
            sampleRate: SAMPLE_RATE,
            numberOfChannels: 1,
            bitRate: 128000,
          },
          ios: {
            extension: '.wav',
            outputFormat: Audio.IOSOutputFormat.LINEARPCM,
            audioQuality: Audio.IOSAudioQuality.HIGH,
            sampleRate: SAMPLE_RATE,
            numberOfChannels: 1,
            bitRate: 128000,
            linearPCMBitDepth: 16,
            linearPCMIsBigEndian: false,
            linearPCMIsFloat: false,
          },
          web: {},
        });

        await rec.startAsync();
        await new Promise<void>((r) => setTimeout(r, NATIVE_SEGMENT_MS));
        await rec.stopAndUnloadAsync();

        uri = rec.getURI();
        recordingRef.current = null;

        if (!uri || !runningRef.current) {
          if (uri) await FileSystem.deleteAsync(uri, { idempotent: true });
          continue;
        }

        const b64 = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        await FileSystem.deleteAsync(uri, { idempotent: true });
        uri = null;

        const bytes = base64ToBytes(b64);
        const samples = parsePcmWav(bytes);
        if (!samples) continue;

        // RMS is computed on the full buffer before windowing for accuracy
        const rms = computeRms(samples);

        if (rms < RMS_THRESHOLD) {
          // Below noise gate — freeze
          setResult(
            lastValidRef.current
              ? { ...lastValidRef.current, rms, frozen: true }
              : null,
          );
          continue;
        }

        // pitchy needs a power-of-two window — take the largest that fits
        const windowSize = Math.pow(2, Math.floor(Math.log2(samples.length)));
        const windowed = samples.subarray(0, windowSize);
        if (!detectorCache.current.has(windowSize)) {
          detectorCache.current.set(windowSize, PitchDetector.forFloat32Array(windowSize));
        }
        const detector = detectorCache.current.get(windowSize)!;
        const [pitch, clarity] = detector.findPitch(windowed, SAMPLE_RATE);

        if (clarity >= CLARITY_THRESHOLD && pitch > 50 && pitch < 2000) {
          const fresh: PitchResult = { frequency: pitch, clarity, rms, frozen: false };
          lastValidRef.current = fresh;
          setResult(fresh);
        } else {
          // Loud but unpitched (pick transient) — freeze
          setResult(
            lastValidRef.current
              ? { ...lastValidRef.current, rms, frozen: true }
              : null,
          );
        }
      } catch {
        if (uri) await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {});
        if (recordingRef.current) {
          try {
            await recordingRef.current.stopAndUnloadAsync();
          } catch {}
          recordingRef.current = null;
        }
        // Brief pause before retrying to avoid spin-locking on repeated failures
        await new Promise<void>((r) => setTimeout(r, 200));
      }
    }
  }, []);

  useEffect(() => {
    if (!active) {
      runningRef.current = false;
      recordingRef.current?.stopAndUnloadAsync().catch(() => {});
      lastValidRef.current = null;
      setResult(null);
      return;
    }

    (async () => {
      try {
        const { status } = await Audio.requestPermissionsAsync();
        if (status !== 'granted') return;
        await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
        runningRef.current = true;
        await runLoop();
      } catch {}
    })();

    return () => {
      runningRef.current = false;
      recordingRef.current?.stopAndUnloadAsync().catch(() => {});
    };
  }, [active, runLoop]);

  return result;
}

// ─── Unified hook ────────────────────────────────────────────────────────────

export function usePitchDetector(active: boolean): PitchResult | null {
  const webResult = useWebPitchDetector(Platform.OS === 'web' ? active : false);
  const nativeResult = useNativePitchDetector(Platform.OS !== 'web' ? active : false);
  return Platform.OS === 'web' ? webResult : nativeResult;
}
